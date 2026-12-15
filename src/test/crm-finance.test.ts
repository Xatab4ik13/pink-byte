import { describe, expect, it } from "vitest";
import type { DealPaymentRow, DealRow, ProjectRow } from "@/components/admin/crm-model";
import { cashflowByMonth, expectedIncome, periodTotals, type ExpenseRow } from "@/components/admin/finance-model";
import { documentClientId } from "@/components/admin/documents-model";

const payment = (over: Partial<DealPaymentRow>): DealPaymentRow => ({
  id: "p1", created_at: "2026-10-01T10:00:00Z", deal_id: "d1", project_id: null,
  name: "Предоплата", kind: "deposit", amount: 50000, paid: false, paid_at: null,
  due: "2026-12-20", due_on_delivery: false, position: 0, ...over,
});
const expense = (over: Partial<ExpenseRow>): ExpenseRow => ({
  id: "e1", created_at: "2026-10-01T10:00:00Z", spent_on: "2026-10-05", name: "Хостинг",
  category: "services", amount: 10000, note: null, created_name: null, ...over,
});
const deal = (over: Partial<DealRow>): DealRow => ({
  id: "d1", created_at: "2026-10-01T10:00:00Z", title: "Сайт", company: null, contact: null,
  amount: 100000, stage: "awaiting_balance", refuse_reason: null, owner_id: null, owner_name: null,
  source: "lead", source_id: "l1", notes: null, next_step: null, next_step_at: null, service: null, client_id: "c1", ...over,
});
const project = (over: Partial<ProjectRow> = {}): ProjectRow => ({
  id: "pr1", created_at: "2026-10-01T10:00:00Z", name: "Сайт", deal_id: "d1",
  stage: "start", deadline: "2027-01-15", amount: 100000, ...over,
});

describe("движение денег", () => {
  it("считает месяц по полученным оплатам и расходам, неоплаченное не входит", () => {
    const rows = cashflowByMonth(
      [payment({ paid: true, paid_at: "2026-10-10T12:00:00Z" }), payment({ id: "p2", amount: 70000 })],
      [expense({})],
    );
    expect(rows).toEqual([{ month: "2026-10", income: 50000, expense: 10000, net: 40000, balance: 40000 }]);
  });

  it("заполняет пустые месяцы и копит остаток", () => {
    const rows = cashflowByMonth(
      [payment({ paid: true, paid_at: "2026-10-10T12:00:00Z" })],
      [expense({ spent_on: "2026-12-03", amount: 60000 })],
    );
    expect(rows.map(row => [row.month, row.net, row.balance])).toEqual([
      ["2026-10", 50000, 50000], ["2026-11", 0, 50000], ["2026-12", -60000, -10000],
    ]);
  });

  it("итоги за месяц, год и всё время", () => {
    const rows = cashflowByMonth(
      [payment({ paid: true, paid_at: "2025-12-10T12:00:00Z" }), payment({ id: "p2", paid: true, paid_at: "2026-12-10T12:00:00Z", amount: 30000 })],
      [expense({ spent_on: "2026-11-03" })],
    );
    const today = new Date(2026, 11, 15);
    expect(periodTotals(rows, "month", today)).toEqual({ income: 30000, expense: 0, net: 30000 });
    expect(periodTotals(rows, "year", today)).toEqual({ income: 30000, expense: 10000, net: 20000 });
    expect(periodTotals(rows, "all", today)).toEqual({ income: 80000, expense: 10000, net: 70000 });
  });

  it("ожидаемые оплаты: остаток при сдаче ждём к сроку проекта, отказные сделки не считаем", () => {
    const list = expectedIncome(
      [
        payment({ id: "bal", name: "Остаток", kind: "balance", due: null, due_on_delivery: true }),
        payment({ id: "paid", paid: true }),
        payment({ id: "lost", deal_id: "d2" }),
      ],
      [deal({}), deal({ id: "d2", stage: "refused" })],
      [project()],
    );
    expect(list).toEqual([{ id: "bal", title: "Сайт", name: "Остаток", amount: 50000, date: "2027-01-15", onDelivery: true }]);
  });
});

describe("документы клиента", () => {
  it("находит клиента напрямую, через сделку и через проект", () => {
    expect(documentClientId({ entity: "client", entity_id: "c9" }, [], [])).toBe("c9");
    expect(documentClientId({ entity: "deal", entity_id: "d1" }, [deal({})], [])).toBe("c1");
    expect(documentClientId({ entity: "project", entity_id: "pr1" }, [deal({})], [project()])).toBe("c1");
    expect(documentClientId({ entity: "project", entity_id: "x" }, [deal({})], [project()])).toBeNull();
  });
});
