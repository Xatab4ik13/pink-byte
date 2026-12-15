import { describe, expect, it } from "vitest";
import { briefContactSchema, canDownloadBrief, formatRuPhone } from "../components/pinkbyte/brief-contact-model";

const contact = {
  name: "Андрей",
  email: "test@example.ru",
  phone: "",
  consent: true,
  brief: "Черновик технического задания для проекта",
};
describe("brief completion rules", () => {
  it("requires a name", () => {
    expect(briefContactSchema.safeParse({ ...contact, name: "" }).success).toBe(false);
  });
  it("requires a valid email", () => {
    expect(briefContactSchema.safeParse({ ...contact, email: "invalid" }).success).toBe(false);
  });
  it("allows an optional phone", () => {
    expect(briefContactSchema.safeParse(contact).success).toBe(true);
  });
  it("requires explicit personal data consent", () => {
    expect(briefContactSchema.safeParse({ ...contact, consent: false }).success).toBe(false);
  });
  it("keeps downloading locked until saved", () => {
    expect(canDownloadBrief(false, true)).toBe(false);
    expect(canDownloadBrief(true, true)).toBe(true);
  });
  it("keeps downloading locked without consent", () => {
    expect(canDownloadBrief(true, false)).toBe(false);
  });
  it("formats a Russian phone as +7 (999) 000 00 00", () => {
    expect(formatRuPhone("89990000000")).toBe("+7 (999) 000 00 00");
    expect(formatRuPhone("+79990000000")).toBe("+7 (999) 000 00 00");
    expect(formatRuPhone("9990000000")).toBe("+7 (999) 000 00 00");
    expect(formatRuPhone("9")).toBe("+7 (9");
    expect(formatRuPhone("+7 (999) 0")).toBe("+7 (999) 0");
  });
  it("lets the visitor clear the phone", () => {
    expect(formatRuPhone("+7 (", "+7 (9")).toBe("");
    expect(formatRuPhone("+7 (999) ", "+7 (999) 0")).toBe("+7 (999");
  });
  it("accepts only a complete phone when one is given", () => {
    expect(briefContactSchema.safeParse({ ...contact, phone: "+7 (999) 000 00 00" }).success).toBe(true);
    expect(briefContactSchema.safeParse({ ...contact, phone: "+7 (999) 000" }).success).toBe(false);
  });
});
