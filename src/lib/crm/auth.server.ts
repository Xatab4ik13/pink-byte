import { createHash, randomBytes } from "node:crypto";
import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";
import { getSql } from "./db.server";
import type { CrmRole } from "./query-model";

export type Staff = { id: string; email: string; name: string; role: CrmRole };

const COOKIE = "pb_crm";
const SESSION_DAYS = 30;

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

type StaffRecord = { id: string; email: string; full_name: string; role: CrmRole };
const toStaff = (item: StaffRecord): Staff => ({ id: item.id, email: item.email, name: item.full_name || item.email, role: item.role });

/** Проверяет почту и пароль и открывает сессию: в cookie лежит случайный ключ, в базе только его отпечаток. */
export async function signIn(email: string, password: string): Promise<Staff | null> {
  const sql = await getSql();
  const found = await sql<StaffRecord[]>`
    select id, email, full_name, role from crm_staff
    where email = ${email.trim().toLowerCase()} and password_hash is not null and password_hash = crypt(${password}, password_hash)`;
  const record = found[0];
  if (!record) return null;
  const token = randomBytes(32).toString("base64url");
  await sql`delete from crm_sessions where expires_at < now()`;
  await sql`insert into crm_sessions (token_hash, staff_id, expires_at)
    values (${hashToken(token)}, ${record.id}, now() + make_interval(days => ${SESSION_DAYS}))`;
  setCookie(COOKIE, token, {
    httpOnly: true, secure: process.env["NODE_ENV"] === "production", sameSite: "lax", path: "/", maxAge: SESSION_DAYS * 86400,
  });
  return toStaff(record);
}

export async function signOut() {
  const token = getCookie(COOKIE);
  if (token) {
    const sql = await getSql();
    await sql`delete from crm_sessions where token_hash = ${hashToken(token)}`;
  }
  deleteCookie(COOKIE, { path: "/" });
}

/** Сотрудник текущего запроса или null, если сессии нет или доступ закрыт. */
export async function currentStaff(): Promise<Staff | null> {
  const token = getCookie(COOKIE);
  if (!token) return null;
  const sql = await getSql();
  const found = await sql<StaffRecord[]>`
    select s.id, s.email, s.full_name, s.role from crm_sessions x join crm_staff s on s.id = x.staff_id
    where x.token_hash = ${hashToken(token)} and x.expires_at > now()`;
  return found[0] ? toStaff(found[0]) : null;
}

export async function changePassword(staff: Staff, current: string, next: string): Promise<boolean> {
  const sql = await getSql();
  const changed = await sql`
    update crm_staff set password_hash = crypt(${next}, gen_salt('bf', 10))
    where id = ${staff.id} and password_hash = crypt(${current}, password_hash) returning id`;
  return changed.length > 0;
}

export type StaffMember = { id: string; email: string; name: string; role: CrmRole };

export async function listStaff(): Promise<StaffMember[]> {
  const sql = await getSql();
  const found = await sql<StaffRecord[]>`select id, email, full_name, role from crm_staff order by created_at`;
  return found.map(toStaff);
}

/** Заводит сотрудника с временным паролем; false, если такая почта уже есть. */
export async function addStaff(input: { email: string; name: string; password: string; role: CrmRole }): Promise<boolean> {
  const sql = await getSql();
  const added = await sql`
    insert into crm_staff (email, full_name, role, password_hash)
    values (${input.email}, ${input.name}, ${input.role}, crypt(${input.password}, gen_salt('bf', 10)))
    on conflict (email) do nothing returning id`;
  return added.length > 0;
}

/** Закрывает доступ: сотрудник и все его сессии удаляются, записи CRM с его именем остаются. */
export async function removeStaff(id: string): Promise<boolean> {
  const sql = await getSql();
  const removed = await sql`delete from crm_staff where id = ${id} returning id`;
  return removed.length > 0;
}
