import { z } from "zod";

/** Описание одного запроса CRM к базе: браузер собирает его, сервер проверяет и выполняет. */
export type CrmAction = "select" | "insert" | "update" | "delete";
export type CrmRole = "admin" | "manager";
export type CrmFilter = { column: string; op: "eq" | "in" | "is"; value?: unknown };
export type CrmOrder = { column: string; ascending: boolean; nullsFirst?: boolean | undefined };
export type CrmQuery = {
  table: string;
  action: CrmAction;
  /** Какие колонки вернуть: список через запятую, «*» или null, если строки не нужны. */
  columns: string | null;
  values?: Record<string, unknown> | Record<string, unknown>[] | undefined;
  filters: CrmFilter[];
  order: CrmOrder[];
  limit?: number | undefined;
  offset?: number | undefined;
};

export const MAX_ROWS = 1000;

const identifier = z.string().regex(/^[a-z_][a-z0-9_]*$/).max(63);
const row = z.record(identifier, z.unknown());

export const crmQuerySchema = z.object({
  table: identifier,
  action: z.enum(["select", "insert", "update", "delete"]),
  columns: z.string().max(2000).nullable(),
  values: z.union([row, z.array(row).min(1).max(MAX_ROWS)]).optional(),
  filters: z.array(z.object({ column: identifier, op: z.enum(["eq", "in", "is"]), value: z.unknown() })).max(20),
  order: z.array(z.object({ column: identifier, ascending: z.boolean(), nullsFirst: z.boolean().optional() })).max(5),
  limit: z.number().int().min(0).max(100000).optional(),
  offset: z.number().int().min(0).max(1000000).optional(),
});

type Level = "staff" | "admin" | "none";
const RECORDS: Record<CrmAction, Level> = { select: "staff", insert: "staff", update: "staff", delete: "admin" };

/** Кто что может: менеджер читает и правит записи, удаляет только главный админ. */
const ACCESS: Record<string, Record<CrmAction, Level>> = {
  crm_leads: RECORDS,
  crm_tenders: RECORDS,
  crm_cold_companies: RECORDS,
  crm_clients: RECORDS,
  crm_deals: RECORDS,
  crm_projects: RECORDS,
  crm_project_stages: RECORDS,
  crm_deal_payments: RECORDS,
  crm_expenses: RECORDS,
  // История только пополняется, файлы меняются через загрузку и удаление файла.
  crm_activities: { select: "staff", insert: "staff", update: "none", delete: "none" },
  crm_files: { select: "staff", insert: "none", update: "none", delete: "none" },
};

export function canRunQuery(role: CrmRole, table: string, action: CrmAction): boolean {
  const level = ACCESS[table]?.[action] ?? "none";
  if (level === "none") return false;
  return level === "staff" || role === "admin";
}

/** Список колонок из строки запроса; null, если в нём что-то кроме имён. */
export function parseColumns(list: string): string[] | "*" | null {
  if (list.trim() === "*") return "*";
  const names = list.split(",").map((name) => name.trim());
  return names.every((name) => identifier.safeParse(name).success) ? names : null;
}

/** Изменение и удаление без условия затронули бы всю таблицу, поэтому запрещены. */
export function queryProblem(query: CrmQuery): string | null {
  if ((query.action === "update" || query.action === "delete") && query.filters.length === 0) return "Нужно условие.";
  if ((query.action === "insert" || query.action === "update") && !query.values) return "Нет данных.";
  if (query.action === "update" && Array.isArray(query.values)) return "Нет данных.";
  for (const filter of query.filters) {
    if (filter.op === "in" && !Array.isArray(filter.value)) return "Неверное условие.";
    if (filter.op === "is" && filter.value !== null) return "Неверное условие.";
    if (filter.op === "eq" && !["string", "number", "boolean"].includes(typeof filter.value)) return "Неверное условие.";
  }
  return null;
}
