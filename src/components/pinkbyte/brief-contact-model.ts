import { z } from "zod";

/** In-memory only. Consent always belongs to the current presentation of the form. */
export const EMPTY_BRIEF_CONTACT = { name: "", email: "", phone: "", pending: false, saved: false };

export const briefContactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  phone: z
    .string()
    .trim()
    .max(40)
    .refine((value) => !value || /^\+7 \(\d{3}\) \d{3} \d{2} \d{2}$/.test(value)),
  consent: z.literal(true),
  brief: z.string().min(20).max(30000),
  channel: z.enum(["direct", "vk", "other"]).default("other"),
});

export function canDownloadBrief(saved: boolean, consent: boolean) {
  return saved && consent;
}

/** Formats typed or autofilled digits as a Russian number: +7 (999) 000 00 00. */
export function formatRuPhone(raw: string, previous = "") {
  let digits = raw.replace(/\D/g, "");
  const typed = raw.trim();
  if (typed.startsWith("+7") || digits.length === 11 || /^[78]$/.test(digits)) digits = digits.replace(/^[78]/, "");
  // A number pasted or autofilled in parts still starts with the trunk 8.
  else if (!typed.startsWith("+") && digits.startsWith("8")) digits = digits.slice(1);
  digits = digits.slice(0, 10);
  // Deleting the last digit clears the prefix too, otherwise the field could never be emptied.
  if (!digits) return raw.length < previous.length || !raw.trim() ? "" : "+7 (";
  let value = `+7 (${digits.slice(0, 3)}`;
  if (digits.length > 3) value += `) ${digits.slice(3, 6)}`;
  if (digits.length > 6) value += ` ${digits.slice(6, 8)}`;
  if (digits.length > 8) value += ` ${digits.slice(8, 10)}`;
  return value;
}
