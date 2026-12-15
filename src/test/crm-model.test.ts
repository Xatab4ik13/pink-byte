import { describe, expect, it } from "vitest";
import {
  channelStats, daysLeft, formatDate, isPastDate, money, overdueContacts,
  paidTotal, parseAdminSection, unownedLeads, waitingTotal,
  type DealRow, type LeadRow, type ColdRow,
} from "@/components/admin/crm-model";

const lead = (over: Partial<LeadRow>): LeadRow => ({
  id: "l1", created_at: "2026-12-01T10:00:00Z", name: "Иван", contact: "ivan@mail.ru",
  company: null, message: null, channel: "direct", status: "new",
  owner_id: null, owner_name: null, deal_id: null, source_kind: "site_form",
  notes: null, next_step: null, next_step_at: null, ...over,
});

const deal = (over: Partial<DealRow>): DealRow => ({
  id: "d1", created_at: "2026-12-01T10:00:00Z", title: "Сайт", company: null, contact: null,
  amount: 100000, stage: "paid", refuse_reason: null, owner_id: null, owner_name: null,
  source: "lead", source_id: "l1", notes: null, next_step: null, next_step_at: null, service: null, ...over,
});

const cold = (over: Partial<ColdRow>): ColdRow => ({
  id: "c1", created_at: "2026-12-01T10:00:00Z", name: "Ромашка", contact: null, region: null,
  notes: null, status: "call_later", next_contact_at: "2026-12-01", owner_id: null, owner_name: null,
  deal_id: null, next_step: null, ...over,
});

describe("форматирование", () => {
  it("показывает сумму в рублях или прочерк", () => {
    expect(money(120000)).toMatch(/^120\s000\s?₽$/u);
    expect(money(null)).toBe("—");
  });

  it("переводит дату в человекочитаемый вид", () => {
    expect(formatDate("2026-11-06")).toBe("6 ноября");
    expect(formatDate(null)).toBe("");
  });
});

describe("сроки", () => {
  it("считает дату в прошлом просроченной", () => {
    expect(isPastDate("2026-12-01", new Date(2026, 11, 5))).toBe(true);
    expect(isPastDate("2026-12-05", new Date(2026, 11, 5))).toBe(false);
    expect(isPastDate(null)).toBe(false);
  });

  it("считает сколько дней до даты", () => {
    expect(daysLeft("2026-12-08", new Date(2026, 11, 5))).toBe(3);
    expect(daysLeft("2026-12-01", new Date(2026, 11, 5))).toBe(-4);
  });
});

describe("дашборд", () => {
  it("относит сделку к каналу заявки, из которой она появилась", () => {
    const leads = [lead({ id: "l1", channel: "direct" }), lead({ id: "l2", channel: "vk" })];
    const deals = [deal({ source_id: "l1", amount: 100000 }), deal({ id: "d2", source_id: "l2", amount: 50000, stage: "negotiations" })];
    const stats = channelStats(leads, deals);
    expect(stats.find(item => item.channel === "direct")).toMatchObject({ leads: 1, deals: 1, money: 100000 });
    expect(stats.find(item => item.channel === "vk")).toMatchObject({ leads: 1, deals: 1, money: 0 });
  });

  it("не берёт в просроченные касания отказ и интерес", () => {
    expect(overdueContacts([cold({})], new Date(2026, 11, 5))).toHaveLength(1);
    expect(overdueContacts([cold({ status: "refused" })], new Date(2026, 11, 5))).toHaveLength(0);
    expect(overdueContacts([cold({ status: "interested" })], new Date(2026, 11, 5))).toHaveLength(0);
    expect(overdueContacts([cold({ next_contact_at: "2026-12-20" })], new Date(2026, 11, 5))).toHaveLength(0);
  });

  it("ищет заявки без хозяина и считает деньги", () => {
    expect(unownedLeads([lead({ owner_id: null }), lead({ id: "l2", owner_id: "u1" })])).toHaveLength(1);
    expect(paidTotal([deal({ stage: "paid", amount: 70000 }), deal({ id: "d2", stage: "negotiations", amount: 90000 })])).toBe(70000);
    expect(waitingTotal([deal({ stage: "awaiting_payment", amount: 30000 }), deal({ id: "d2", stage: "contract", amount: 20000 })])).toBe(50000);
  });
});

describe("разделы CRM", () => {
  it("не знает про старые разделы и падает на дашборд", () => {
    expect(parseAdminSection("agents")).toBe("today");
    expect(parseAdminSection("leads")).toBe("leads");
    expect(parseAdminSection(undefined)).toBe("today");
  });
});

import { cardPatch, dueDealSteps, dueLeadSteps, isStepDue, serviceStats, type CardField } from "@/components/admin/crm-model";

describe("следующий шаг", () => {
  const today = new Date(2026, 11, 15);
  it("напоминает сегодня и после срока, но не заранее", () => {
    expect(isStepDue("2026-12-15", today)).toBe(true);
    expect(isStepDue("2026-12-10", today)).toBe(true);
    expect(isStepDue("2026-12-16", today)).toBe(false);
    expect(isStepDue(null, today)).toBe(false);
  });
  it("не напоминает о закрытых заявках и сделках", () => {
    const step = { notes: null, next_step: "Позвонить", next_step_at: "2026-12-14" };
    expect(dueLeadSteps([lead({ ...step }), lead({ id: "l2", status: "not_client", ...step })], today).map(item => item.id)).toEqual(["l1"]);
    expect(dueDealSteps([deal({ stage: "kp_sent", service: null, ...step }), deal({ id: "d2", stage: "paid", service: null, ...step })], today).map(item => item.id)).toEqual(["d1"]);
  });
});

describe("услуги", () => {
  it("считает сделки по услуге, а деньги только по оплаченным", () => {
    const base = { notes: null, next_step: null, next_step_at: null };
    const stats = serviceStats([
      deal({ ...base, service: "site", stage: "paid", amount: 100000 }),
      deal({ ...base, id: "d2", service: "site", stage: "contract", amount: 50000 }),
      deal({ ...base, id: "d3", service: null, stage: "paid", amount: 30000 }),
    ]);
    expect(stats).toEqual([
      { service: "site", label: "Сайт", deals: 2, money: 100000 },
      { service: null, label: "Не указана", deals: 1, money: 30000 },
    ]);
  });
});

describe("карточка записи", () => {
  const fields: CardField[] = [
    { key: "name", label: "Имя", required: true },
    { key: "amount", label: "Сумма", type: "number" },
    { key: "notes", label: "Заметки", type: "textarea" },
  ];
  const saved = { name: "Иван", amount: "100000", notes: "старое" };
  it("сохраняет только изменённые поля: пустое как null, сумму числом", () => {
    expect(cardPatch(fields, saved, { name: "Иван", amount: "120 000", notes: " " })).toEqual({
      patch: { amount: 120000, notes: null }, labels: ["Сумма", "Заметки"],
    });
  });
  it("не даёт очистить обязательное поле и ввести не число", () => {
    expect(cardPatch(fields, saved, { ...saved, name: "" })).toEqual({ error: "Заполните поле «Имя»." });
    expect(cardPatch(fields, saved, { ...saved, amount: "много" })).toEqual({ error: "В поле «Сумма» должно быть число." });
  });
});
