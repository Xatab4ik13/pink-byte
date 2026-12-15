import postgres, { type Sql } from "postgres";
import { applyMigrations } from "./migrate";

const files = import.meta.glob("./migrations/*.sql", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

let client: Sql | null = null;
let ready: Promise<void> | null = null;

/** Подключение к базе на собственном сервере; при первом обращении доводит структуру до актуальной. */
export async function getSql(): Promise<Sql> {
  const url = process.env["DATABASE_URL"];
  if (!url) throw new Error("DATABASE_URL is not set");
  client ??= postgres(url, { max: 5, idle_timeout: 30, connect_timeout: 10, onnotice: () => {} });
  const sql = client;
  ready ??= applyMigrations(sql, Object.entries(files).map(([path, body]) => ({ name: path.split("/").pop() ?? path, body })))
    .catch((error: unknown) => { ready = null; throw error; });
  await ready;
  return sql;
}
