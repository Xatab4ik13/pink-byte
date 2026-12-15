import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { getSql } from "./db.server";
import type { Staff } from "./auth.server";

const FILE_ENTITIES = ["lead", "tender", "cold", "deal", "project", "client", "template"] as const;
export type FileEntity = (typeof FILE_ENTITIES)[number];


/** Папка с документами CRM на сервере, вне каталога сайта, чтобы обновление кода её не трогало. */
const filesRoot = () => path.resolve(process.env["CRM_FILES_DIR"] ?? "/var/lib/pinkbyte/files");

function resolveInRoot(relative: string) {
  const root = filesRoot();
  const full = path.resolve(root, relative);
  if (!full.startsWith(root + path.sep)) throw new Error("bad file path");
  return full;
}

export async function saveFile(
  staff: Staff, input: { entity: FileEntity; entityId: string; category: string | null; file: File },
): Promise<{ id: string } | null> {
  const extension = /\.([a-z0-9]{1,8})$/i.exec(input.file.name)?.[1]?.toLowerCase();
  const relative = `${input.entity}/${input.entityId}/${randomUUID()}${extension ? `.${extension}` : ""}`;
  const full = resolveInRoot(relative);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, Buffer.from(await input.file.arrayBuffer()));
  try {
    const sql = await getSql();
    const saved = await sql`
      insert into crm_files (entity, entity_id, name, path, size, uploaded_by, uploaded_name, category)
      values (${input.entity}, ${input.entityId}, ${input.file.name.slice(0, 200)}, ${relative}, ${input.file.size},
        ${staff.id}, ${staff.name}, ${input.category}) returning id`;
    return { id: saved[0]?.["id"] as string };
  } catch (error) {
    await unlink(full).catch(() => {});
    console.error("crm file save failed", error);
    return null;
  }
}

export async function loadFile(id: string): Promise<{ name: string; body: Buffer } | null> {
  const sql = await getSql();
  const found = await sql`select name, path from crm_files where id = ${id}`;
  const record = found[0];
  if (!record) return null;
  try {
    return { name: record["name"] as string, body: await readFile(resolveInRoot(record["path"] as string)) };
  } catch {
    return null;
  }
}

export async function deleteFile(id: string): Promise<boolean> {
  const sql = await getSql();
  const removed = await sql`delete from crm_files where id = ${id} returning path`;
  const record = removed[0];
  if (!record) return false;
  await unlink(resolveInRoot(record["path"] as string)).catch(() => {});
  return true;
}
