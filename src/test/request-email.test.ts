import { describe, expect, it } from "vitest";
import { buildRequestEmail, REQUEST_RECIPIENTS } from "../components/pinkbyte/request-email";

const base = {
  source: "Форма на странице контактов",
  name: "Андрей",
  rows: [
    ["Контакт", "+7 900 000-00-00"],
    ["Услуга", ""],
  ] as [string, string][],
};

describe("request email", () => {
  it("goes to both managers", () => {
    expect(REQUEST_RECIPIENTS).toEqual(["khodotovich@pinkbyte.pro", "aa.derevnin@pinkbyte.pro"]);
    expect(buildRequestEmail(base).to).toEqual(REQUEST_RECIPIENTS);
  });
  it("carries the client data and skips empty fields", () => {
    const mail = buildRequestEmail({ ...base, details: { title: "О проекте", text: "Нужен сайт" } });
    expect(mail.html).toContain("+7 900 000-00-00");
    expect(mail.html).toContain("Нужен сайт");
    expect(mail.text).toContain("Контакт: +7 900 000-00-00");
    expect(mail.html).not.toContain("Услуга");
  });
  it("escapes visitor input", () => {
    const mail = buildRequestEmail({ ...base, name: "<script>alert(1)</script>" });
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).toContain("&lt;script&gt;");
  });
  it("replies to the visitor only when the contact is an email", () => {
    expect(buildRequestEmail({ ...base, replyTo: "client@example.ru" }).replyTo).toBe("client@example.ru");
    expect(buildRequestEmail({ ...base, replyTo: "@telegram_nick" }).replyTo).toBeUndefined();
  });
});
