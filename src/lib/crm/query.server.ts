import type { Sql } from "postgres";
import { getSql } from "./db.server";
import type { Staff } from "./auth.server";
import { MAX_ROWS, canRunQuery, parseColumns, queryProblem, type CrmQuery } from "./query-model";

const columnsByTable = new Map<string, Set<string>>();

async function tableColumns(sql: Sql, table: string): Promise<Set<string>> {
  const known = columnsByTable.get(table);
  if (known) return known;
  const found = await sql`select column_name from information_schema.columns where table_schema = 'public' and table_name = ${table}`;
  const names = new Set(found.map((item) => item["column_name"] as string));
  if (names.size > 0) columnsByTable.set(table, names);
  return names;
}

export type QueryOutcome = { data: unknown[] | null; error: string | null };

/** Выполняет проверенный запрос CRM. Строки отдаются в том же виде, что и раньше: даты строками, суммы числами. */
export async function runCrmQuery(staff: Staff, query: CrmQuery): Promise<QueryOutcome> {
  if (!canRunQuery(staff.role, query.table, query.action)) return { data: null, error: "forbidden" };
  const problem = queryProblem(query);
  if (problem) return { data: null, error: problem };

  const sql = await getSql();
  const known = await tableColumns(sql, query.table);
  const returning = query.columns === null ? null : parseColumns(query.columns);
  if (query.columns !== null && returning === null) return { data: null, error: "Неверный список колонок." };

  const rows = query.values === undefined ? [] : Array.isArray(query.values) ? query.values : [query.values];
  if (query.table === "crm_activities" && query.action === "insert") {
    // Автора истории ставит сервер, чтобы запись нельзя было приписать другому сотруднику.
    for (const item of rows) { item["user_id"] = staff.id; item["user_name"] = staff.name; }
  }
  const written = [...new Set(rows.flatMap((item) => Object.keys(item)))];
  const used = [
    ...(Array.isArray(returning) ? returning : []), ...written,
    ...query.filters.map((filter) => filter.column), ...query.order.map((item) => item.column),
  ];
  if (used.some((name) => !known.has(name))) return { data: null, error: "Неизвестная колонка." };
  if ((query.action === "insert" || query.action === "update") && written.length === 0) return { data: null, error: "Нет данных." };

  const list = (names: string[]) => names.map((name) => sql`${sql(name)}`).reduce((all, part) => sql`${all}, ${part}`);
  const table = sql(query.table);
  const picked = returning === "*" || returning === null ? sql`*` : list(returning);
  const conditions = query.filters.map((filter) => {
    const column = sql(filter.column);
    if (filter.op === "is") return sql`${column} is null`;
    if (filter.op === "in") {
      const values = filter.value as (string | number)[];
      return values.length === 0 ? sql`false` : sql`${column} in ${sql(values)}`;
    }
    return sql`${column} = ${filter.value as string | number | boolean}`;
  });
  const where = conditions.length > 0 ? sql`where ${conditions.reduce((all, part) => sql`${all} and ${part}`)}` : sql``;

  if (query.action === "select") {
    const order = query.order.length === 0 ? sql`` : sql`order by ${query.order.map((item) => {
      const direction = item.ascending ? sql`asc` : sql`desc`;
      const nulls = item.nullsFirst === undefined ? sql`` : item.nullsFirst ? sql`nulls first` : sql`nulls last`;
      return sql`${sql(item.column)} ${direction} ${nulls}`;
    }).reduce((all, part) => sql`${all}, ${part}`)}`;
    const limit = Math.min(query.limit ?? MAX_ROWS, MAX_ROWS);
    const found = await sql`select row_to_json(t) as r from (
      select ${picked} from ${table} ${where} ${order} limit ${limit} offset ${query.offset ?? 0}) t`;
    return { data: found.map((item) => item["r"] as unknown), error: null };
  }

  const payload = JSON.stringify(query.action === "update" ? rows[0] : rows);
  const change = query.action === "insert"
    ? sql`insert into ${table} (${list(written)}) select ${list(written)} from jsonb_populate_recordset(null::${table}, ${payload}::text::jsonb)`
    : query.action === "update"
      ? sql`update ${table} set (${list(written)}) = (select ${list(written)} from jsonb_populate_record(null::${table}, ${payload}::text::jsonb)) ${where}`
      : sql`delete from ${table} ${where}`;
  if (returning === null) {
    await sql`${change}`;
    return { data: null, error: null };
  }
  const changed = await sql`with t as (${change} returning ${picked}) select row_to_json(t) as r from t`;
  return { data: changed.map((item) => item["r"] as unknown), error: null };
}
