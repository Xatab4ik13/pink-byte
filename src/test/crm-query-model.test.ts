import { describe, expect, it } from "vitest";
import { canRunQuery, crmQuerySchema, parseColumns, queryProblem, type CrmQuery } from "@/lib/crm/query-model";

const base: CrmQuery = { table: "crm_deals", action: "select", columns: "*", filters: [], order: [] };

describe("доступ к данным CRM на своём сервере", () => {
  it("менеджер читает, добавляет и правит записи, но не удаляет их", () => {
    for (const table of ["crm_leads", "crm_deals", "crm_clients", "crm_cold_companies", "crm_expenses"]) {
      expect(canRunQuery("manager", table, "select")).toBe(true);
      expect(canRunQuery("manager", table, "insert")).toBe(true);
      expect(canRunQuery("manager", table, "update")).toBe(true);
      expect(canRunQuery("manager", table, "delete")).toBe(false);
      expect(canRunQuery("admin", table, "delete")).toBe(true);
    }
  });

  it("историю нельзя править и удалять даже главному админу", () => {
    expect(canRunQuery("admin", "crm_activities", "insert")).toBe(true);
    expect(canRunQuery("admin", "crm_activities", "update")).toBe(false);
    expect(canRunQuery("admin", "crm_activities", "delete")).toBe(false);
  });

  it("сотрудники, сессии и заявки сайта недоступны через общий запрос", () => {
    for (const table of ["crm_staff", "crm_sessions", "contact_requests", "brief_submissions", "pg_user"]) {
      for (const action of ["select", "insert", "update", "delete"] as const) {
        expect(canRunQuery("admin", table, action)).toBe(false);
      }
    }
  });

  it("файлы через общий запрос можно только читать", () => {
    expect(canRunQuery("manager", "crm_files", "select")).toBe(true);
    expect(canRunQuery("admin", "crm_files", "insert")).toBe(false);
    expect(canRunQuery("admin", "crm_files", "delete")).toBe(false);
  });

  it("изменение и удаление без условия отклоняются", () => {
    expect(queryProblem({ ...base, action: "delete", columns: null })).not.toBeNull();
    expect(queryProblem({ ...base, action: "update", columns: null, values: { stage: "paid" } })).not.toBeNull();
    expect(queryProblem({ ...base, action: "update", columns: null, values: { stage: "paid" }, filters: [{ column: "id", op: "eq", value: "1" }] })).toBeNull();
  });

  it("имена таблиц и колонок принимаются только как простые идентификаторы", () => {
    expect(parseColumns("id, name")).toEqual(["id", "name"]);
    expect(parseColumns("*")).toBe("*");
    expect(parseColumns("id; drop table crm_deals")).toBeNull();
    expect(crmQuerySchema.safeParse({ ...base, table: "crm_deals; drop" }).success).toBe(false);
    expect(crmQuerySchema.safeParse({ ...base, filters: [{ column: "id = id or 1", op: "eq", value: 1 }] }).success).toBe(false);
    expect(crmQuerySchema.safeParse({ ...base, action: "insert", values: { "name) values (1": "x" } }).success).toBe(false);
  });
});
