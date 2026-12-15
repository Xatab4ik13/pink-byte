import logo from "@/assets/logo.png.asset.json";

/** Managers who receive every site request. */
export const REQUEST_RECIPIENTS = ["khodotovich@pinkbyte.pro", "aa.derevnin@pinkbyte.pro"];

const SITE = "https://pinkbyte.pro";
const INK = "#121613";
const PAPER = "#FAFAF8";
const LIME = "#DFFF4F";
const FONT = "Manrope, Arial, Helvetica, sans-serif";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type RequestEmailInput = {
  /** Where the request came from, shown as the lime tag and in the subject. */
  source: string;
  name: string;
  /** Label and value pairs; empty values are skipped. */
  rows: [label: string, value: string | null | undefined][];
  /** Long free text: the quiz answers or the visitor's message. */
  details?: { title: string; text: string };
  /** Visitor address for the Reply button of the mail client, used only when it is an email. */
  replyTo?: string;
};

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildRequestEmail(input: RequestEmailInput) {
  const rows = input.rows.filter((row): row is [string, string] => Boolean(row[1]?.trim()));
  const subject = `${input.source}: ${input.name}`.replace(/[\r\n]+/g, " ").slice(0, 200);
  const replyTo = input.replyTo && EMAIL.test(input.replyTo.trim()) ? input.replyTo.trim() : undefined;

  const rowsHtml = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:10px 0;border-bottom:1px solid #E6E6E1;width:150px;vertical-align:top;font:500 13px ${FONT};color:#6B6F6C">${escapeHtml(label)}</td>` +
        `<td style="padding:10px 0;border-bottom:1px solid #E6E6E1;vertical-align:top;font:600 15px ${FONT};color:${INK};word-break:break-word">${escapeHtml(value)}</td></tr>`,
    )
    .join("");

  const detailsHtml = input.details?.text.trim()
    ? `<p style="margin:28px 0 10px;font:800 16px Inter, Arial, sans-serif;color:${INK}">${escapeHtml(input.details.title)}</p>` +
      `<div style="padding:16px 18px;border-radius:14px;background:${PAPER};border:1px solid #E6E6E1;font:400 14px/1.6 ${FONT};color:${INK};white-space:pre-wrap;word-break:break-word">${escapeHtml(input.details.text.trim())}</div>`
    : "";

  const html =
    `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>` +
    `<body style="margin:0;padding:0;background:#ffffff">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff"><tr><td align="center" style="padding:24px 12px">` +
    `<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;border-radius:20px;overflow:hidden;border:1px solid #E6E6E1">` +
    `<tr><td style="background:${INK};padding:26px 28px">` +
    `<img src="${SITE}${logo.url}" width="128" height="45" alt="pink byte" style="display:block;border:0">` +
    `<p style="margin:22px 0 0"><span style="display:inline-block;padding:6px 12px;border-radius:999px;background:${LIME};font:700 12px ${FONT};color:${INK}">${escapeHtml(input.source)}</span></p>` +
    `<p style="margin:14px 0 0;font:800 26px/1.2 Inter, Arial, sans-serif;color:#F5F5F5">Новая заявка: ${escapeHtml(input.name)}</p>` +
    `</td></tr>` +
    `<tr><td style="background:#ffffff;padding:22px 28px 30px">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rowsHtml}</table>` +
    detailsHtml +
    `<p style="margin:26px 0 0;font:400 12px ${FONT};color:#6B6F6C">Письмо отправлено автоматически с сайта pinkbyte.pro</p>` +
    `</td></tr></table></td></tr></table></body></html>`;

  const text = [
    `${input.source}: новая заявка, ${input.name}`,
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    ...(input.details?.text.trim() ? ["", `${input.details.title}:`, input.details.text.trim()] : []),
  ].join("\n");

  return { to: REQUEST_RECIPIENTS, subject, html, text, replyTo };
}
