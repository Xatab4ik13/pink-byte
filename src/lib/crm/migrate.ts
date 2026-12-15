import type { Sql } from "postgres";

export type Migration = { name: string; body: string };

/** Применяет ещё не выполненные файлы структуры базы по порядку имён, каждый один раз. */
export async function applyMigrations(sql: Sql, migrations: Migration[]) {
  const ordered = [...migrations].sort((a, b) => a.name.localeCompare(b.name));
  await sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(7419001)`;
    await tx`create table if not exists crm_schema_migrations (name text primary key, applied_at timestamptz not null default now())`;
    const done = new Set((await tx`select name from crm_schema_migrations`).map((item) => item["name"] as string));
    for (const migration of ordered) {
      if (done.has(migration.name)) continue;
      await tx.unsafe(migration.body);
      await tx`insert into crm_schema_migrations (name) values (${migration.name})`;
    }
  });
}
