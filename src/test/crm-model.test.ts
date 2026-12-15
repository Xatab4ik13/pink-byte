import { describe, expect, it } from "vitest";
import {
  daysLeft, dueDealPayments, formatDate, isCompleteDateInput, isPastDate, money, overdueContacts,
  paidTotal, parseAdminSection, paymentStageAllowed, sourceStats, stageAfterPayment, unownedLeads, waitingTotal,
  type DealPaymentRow, type DealRow, type LeadRow, type ColdRow, type ProjectRow,
} from "@/components/admin/crm-model";

const lead = (over: Partial<LeadRow>): LeadRow => ({
  id: "l1", created_at: "2026-12-01T10:00:00Z", name: "Иван", contact: "ivan@mail.ru",
  company: null, message: null, status: "new",
  owner_id: null, owner_name: null, deal_id: null, source_kind: "site_form",
  notes: null, next_step: null, next_step_at: null, client_id: null, ...over,
});

const deal = (over: Partial<DealRow>): DealRow => ({
  id: "d1", created_at: "2026-12-01T10:00:00Z", title: "Сайт", company: null, contact: null,
  amount: 100000, stage: "paid", refuse_reason: null, owner_id: null, owner_name: null,
  source: "lead", source_id: "l1", notes: null, next_step: null, next_step_at: null, service: null, client_id: null, ...over,
});

const payment = (over: Partial<DealPaymentRow>): DealPaymentRow => ({
  id: "p1", created_at: "2026-12-01T10:00:00Z", deal_id: "d1", project_id: null,
  name: "Предоплата", kind: "deposit", amount: 50000, paid: false, paid_at: null,
  due: "2026-12-15", due_on_delivery: false, position: 0, ...over,
});

const project = (over: Partial<ProjectRow> = {}): ProjectRow => ({
  id: "pr1", created_at: "2026-12-01T10:00:00Z", name: "Сайт", deal_id: "d1",
  stage: "start", deadline: null, amount: 100000, ...over,
});

const cold = (over: Partial<ColdRow>): ColdRow => ({
  id: "c1", created_at: "2026-12-01T10:00:00Z", name: "Ромашка", contact: null, region: null,
  notes: null, status: "call_later", next_contact_at: "2026-12-01", owner_id: null, owner_name: null,
  deal_id: null, next_step: null, client_id: null, phone: null, niche: null, segment: null, address: null,
  site: null, site_url: null, observation: null, question: null, call_result: null, app: null, launch: null,
  launch_type: null, check_reason: null, check_note: null, links: [], list: null, batch: null, ...over,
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
  it("считает сделки и полученные деньги по входу, из которого пришла сделка", () => {
    const deals = [
      deal({ source: "lead", amount: 100000 }),
      deal({ id: "d2", source: "lead", amount: 50000, stage: "negotiations" }),
      deal({ id: "d3", source: "tender", amount: 300000 }),
    ];
    const stats = sourceStats({ lead: 5, tender: 2, cold: 7 }, deals, [
      payment({ paid: true }), payment({ id: "p2", kind: "balance", paid: true }),
      payment({ id: "p3", deal_id: "d3", amount: 300000, paid: true }),
    ]);
    expect(stats.find(item => item.source === "lead")).toMatchObject({ records: 5, deals: 2, money: 100000 });
    expect(stats.find(item => item.source === "tender")).toMatchObject({ records: 2, deals: 1, money: 300000 });
    expect(stats.find(item => item.source === "cold")).toMatchObject({ records: 7, deals: 0, money: 0 });
    expect(stats.find(item => item.source === "manual")).toMatchObject({ records: null, deals: 0 });
  });

  it("не берёт в просроченные касания отказ и интерес", () => {
    expect(overdueContacts([cold({})], new Date(2026, 11, 5))).toHaveLength(1);
    expect(overdueContacts([cold({ status: "refused" })], new Date(2026, 11, 5))).toHaveLength(0);
    expect(overdueContacts([cold({ status: "interested" })], new Date(2026, 11, 5))).toHaveLength(0);
    expect(overdueContacts([cold({ next_contact_at: "2026-12-20" })], new Date(2026, 11, 5))).toHaveLength(0);
  });

  it("ищет заявки без хозяина и считает деньги", () => {
    expect(unownedLeads([lead({ owner_id: null }), lead({ id: "l2", owner_id: "u1" })])).toHaveLength(1);
    expect(paidTotal([payment({ amount: 70000, paid: true }), payment({ id: "p2", amount: 90000 })])).toBe(70000);
    expect(waitingTotal([payment({ amount: 30000 }), payment({ id: "p2", amount: 20000, paid: true })])).toBe(30000);
  });
});

describe("разделы CRM", () => {
  it("не знает про старые разделы и падает на дашборд", () => {
    expect(parseAdminSection("agents")).toBe("today");
    expect(parseAdminSection("leads")).toBe("leads");
    expect(parseAdminSection("clients")).toBe("clients");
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
    ], [
      payment({ paid: true }),
      payment({ id: "p2", kind: "balance", paid: true }),
      payment({ id: "p3", deal_id: "d2", amount: 25000, paid: true }),
      payment({ id: "p4", deal_id: "d3", amount: 30000, paid: true }),
    ]);
    expect(stats).toEqual([
      { service: "site", label: "Сайт", deals: 2, money: 125000 },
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

import { contactParts, findClient, leadBelongsToClient, phoneKey, type ClientRow } from "@/components/admin/crm-model";

const client = (over: Partial<ClientRow>): ClientRow => ({
  id: "k1", created_at: "2026-12-01T10:00:00Z", name: "Вологда", contact_person: null, position: null,
  phone: "+7 (911) 832-11-88", email: "hello@vologda.ru", messenger: null, site: null, legal_name: null, inn: null,
  address: null, niche: null, notes: null, status: "active", owner_id: null, owner_name: null, ...over,
});

describe("клиенты", () => {
  it("сравнивает телефоны независимо от +7, 8 и скобок", () => {
    expect(phoneKey("+7 (911) 832-11-88")).toBe("9118321188");
    expect(phoneKey("8 911 832 11 88")).toBe("9118321188");
    expect(phoneKey("@pinkbyt")).toBe("");
  });

  it("раскладывает контакт на почту, телефон или мессенджер", () => {
    expect(contactParts("Ivan@Mail.ru")).toEqual({ phone: null, email: "ivan@mail.ru", messenger: null });
    expect(contactParts("89118321188")).toEqual({ phone: "89118321188", email: null, messenger: null });
    expect(contactParts("@pinkbyt")).toEqual({ phone: null, email: null, messenger: "@pinkbyt" });
  });

  it("не заводит дубль, если совпал телефон или почта, даже при другом названии", () => {
    const list = [client({})];
    expect(findClient(list, { name: "Ресторан Вологда", phone: "8 911 832 11 88" })?.id).toBe("k1");
    expect(findClient(list, { name: "Другое", email: "HELLO@vologda.ru" })?.id).toBe("k1");
    expect(findClient(list, { name: "Вологда", phone: "+7 (999) 000-00-00" })).toBeNull();
  });

  it("ищет по названию только когда у записи нет телефона и почты", () => {
    expect(findClient([client({})], { name: " вологда " })?.id).toBe("k1");
    expect(findClient([client({})], { name: "Поляна" })).toBeNull();
  });

  it("дописывает к клиенту заявку с сайта с тем же телефоном или почтой", () => {
    expect(leadBelongsToClient(client({}), lead({ contact: "8 (911) 832-11-88" }))).toBe(true);
    expect(leadBelongsToClient(client({}), lead({ contact: "other@mail.ru" }))).toBe(false);
    expect(leadBelongsToClient(client({}), lead({ contact: "other@mail.ru", client_id: "k1" }))).toBe(true);
  });
});

describe("холодная база", () => {
  it("не напоминает о компаниях со статусами «Не подходит» и «Не звонить»", () => {
    const today = new Date(2026, 11, 15);
    expect(overdueContacts([cold({ status: "not_fit" }), cold({ status: "do_not_call" })], today)).toHaveLength(0);
    expect(overdueContacts([cold({ status: "call_later" })], today)).toHaveLength(1);
  });
});

describe("воронка сделок", () => {
  it("КП отправляется раньше, чем согласуется ТЗ", async () => {
    const { DEAL_FUNNEL } = await import("@/components/admin/crm-model");
    expect(DEAL_FUNNEL.indexOf("kp_sent")).toBeLessThan(DEAL_FUNNEL.indexOf("spec"));
    expect(DEAL_FUNNEL).toEqual([
      "negotiations", "kp_sent", "spec", "contract", "awaiting_deposit", "deposit_received", "awaiting_balance", "paid",
    ]);
  });
});

describe("оплата 50 на 50", () => {
  const deposit = payment({ paid: true });
  const balance = payment({ id: "p2", name: "Остаток", kind: "balance", due: null, due_on_delivery: true, position: 1 });

  it("предоплата двигает сделку, полная оплата требует обоих платежей", () => {
    expect(stageAfterPayment("awaiting_deposit", [deposit, balance])).toBe("deposit_received");
    expect(stageAfterPayment("awaiting_balance", [deposit, { ...balance, paid: true }])).toBe("paid");
    expect(stageAfterPayment("paid", [deposit, balance])).toBe("deposit_received");
  });

  it("не даёт вручную отметить получение денег без платежей", () => {
    expect(paymentStageAllowed("deposit_received", [balance])).toBe(false);
    expect(paymentStageAllowed("awaiting_balance", [deposit, balance])).toBe(true);
    expect(paymentStageAllowed("paid", [deposit, balance])).toBe(false);
    expect(paymentStageAllowed("paid", [deposit, { ...balance, paid: true }])).toBe(true);
  });

  it("остаток напоминает только после сдачи проекта, предоплата по сроку", () => {
    const today = new Date(2026, 11, 15);
    const rows = [{ ...deposit, paid: false }, balance];
    expect(dueDealPayments(rows, [deal({ stage: "awaiting_deposit" })], [project()], today).map(item => item.id)).toEqual(["p1"]);
    expect(dueDealPayments(rows, [deal({ stage: "awaiting_balance" })], [project({ stage: "delivered" })], today).map(item => item.id)).toEqual(["p1", "p2"]);
    expect(dueDealPayments(rows, [deal({ stage: "awaiting_balance" })], [project()], today).map(item => item.id)).toEqual(["p1"]);
  });
});

describe('isCompleteDateInput', () => {
  it('skips the partial years a date field reports while the year is typed', () => {
    expect(['0002-05-01', '0020-05-01', '0202-05-01'].map(isCompleteDateInput)).toEqual([false, false, false]);
    expect(isCompleteDateInput('2026-05-01')).toBe(true);
  });
  it('lets a cleared date through', () => {
    expect(isCompleteDateInput('')).toBe(true);
  });
});
