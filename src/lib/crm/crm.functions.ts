import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { crmQuerySchema } from "./query-model";

const uuid = z.string().uuid();
const password = z.string().min(8).max(128);
const FILE_ENTITIES = ["lead", "tender", "cold", "deal", "project", "client", "template"] as const;
const MAX_FILE_BYTES = 25 * 1024 * 1024;

export const crmLogin = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ email: z.string().min(3).max(255), password: z.string().min(1).max(128) }).parse(input))
  .handler(async ({ data }) => {
    try {
      const { signIn } = await import("./auth.server");
      return { ok: (await signIn(data.email, data.password)) !== null, failed: false };
    } catch (error) {
      console.error("crm login failed", error);
      return { ok: false, failed: true };
    }
  });

export const crmLogout = createServerFn({ method: "POST" }).handler(async () => {
  try {
    const { signOut } = await import("./auth.server");
    await signOut();
  } catch (error) {
    console.error("crm logout failed", error);
  }
  return { ok: true };
});

/** Кто вошёл; failed означает, что сервер не достучался до базы. */
export const crmMe = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { currentStaff } = await import("./auth.server");
    return { staff: await currentStaff(), failed: false };
  } catch (error) {
    console.error("crm session check failed", error);
    return { staff: null, failed: true };
  }
});

export const crmQuery = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => crmQuerySchema.parse(input))
  .handler(async ({ data }) => {
    try {
      const { currentStaff } = await import("./auth.server");
      const staff = await currentStaff();
      if (!staff) return { rows: null, error: "unauthorized" };
      const { runCrmQuery } = await import("./query.server");
      const outcome = await runCrmQuery(staff, data);
      // Строки уходят готовым JSON: так они доходят до браузера в том же виде, в каком их отдала база.
      return { rows: outcome.data === null ? null : JSON.stringify(outcome.data), error: outcome.error };
    } catch (error) {
      console.error("crm query failed", data.table, data.action, error);
      return { rows: null, error: "failed" };
    }
  });

export const crmChangePassword = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ current: z.string().min(1).max(128), next: password }).parse(input))
  .handler(async ({ data }) => {
    try {
      const { currentStaff, changePassword } = await import("./auth.server");
      const staff = await currentStaff();
      if (!staff) return { ok: false };
      return { ok: await changePassword(staff, data.current, data.next) };
    } catch (error) {
      console.error("crm password change failed", error);
      return { ok: false };
    }
  });

export const crmStaffList = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { currentStaff, listStaff } = await import("./auth.server");
    const staff = await currentStaff();
    if (staff?.role !== "admin") return { members: [] };
    return { members: await listStaff() };
  } catch (error) {
    console.error("crm staff list failed", error);
    return { members: [] };
  }
});

export const crmStaffAdd = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({
    name: z.string().trim().min(2).max(80), email: z.string().trim().toLowerCase().email().max(255),
    password, role: z.enum(["admin", "manager"]),
  }).parse(input))
  .handler(async ({ data }) => {
    try {
      const { currentStaff, addStaff } = await import("./auth.server");
      const staff = await currentStaff();
      if (staff?.role !== "admin") return { result: "forbidden" as const };
      return { result: (await addStaff(data)) ? ("added" as const) : ("exists" as const) };
    } catch (error) {
      console.error("crm staff add failed", error);
      return { result: "failed" as const };
    }
  });

export const crmStaffRemove = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ id: uuid }).parse(input))
  .handler(async ({ data }) => {
    try {
      const { currentStaff, removeStaff } = await import("./auth.server");
      const staff = await currentStaff();
      // Себе доступ закрыть нельзя, иначе CRM останется без главного админа.
      if (staff?.role !== "admin" || staff.id === data.id) return { ok: false };
      return { ok: await removeStaff(data.id) };
    } catch (error) {
      console.error("crm staff remove failed", error);
      return { ok: false };
    }
  });

export const crmUploadFile = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => {
    if (!(input instanceof FormData)) throw new Error("Ожидается файл.");
    const file = input.get("file");
    if (!(file instanceof File) || file.size === 0 || file.size > MAX_FILE_BYTES) throw new Error("Файл не подходит.");
    const fields = z.object({
      entity: z.enum(FILE_ENTITIES), entityId: uuid, category: z.string().max(40).nullable(),
    }).parse({ entity: input.get("entity"), entityId: input.get("entityId"), category: input.get("category") || null });
    return { ...fields, file };
  })
  .handler(async ({ data }) => {
    try {
      const { currentStaff } = await import("./auth.server");
      const staff = await currentStaff();
      if (!staff) return { ok: false };
      const { saveFile } = await import("./files.server");
      return { ok: (await saveFile(staff, data)) !== null };
    } catch (error) {
      console.error("crm file upload failed", error);
      return { ok: false };
    }
  });

export const crmDeleteFile = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ id: uuid }).parse(input))
  .handler(async ({ data }) => {
    try {
      const { currentStaff } = await import("./auth.server");
      if (!(await currentStaff())) return { ok: false };
      const { deleteFile } = await import("./files.server");
      return { ok: await deleteFile(data.id) };
    } catch (error) {
      console.error("crm file delete failed", error);
      return { ok: false };
    }
  });
