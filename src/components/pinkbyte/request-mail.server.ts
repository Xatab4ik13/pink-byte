import { buildRequestEmail, type RequestEmailInput } from "./request-email";

export type RequestAttachment = { filename: string; content: Buffer };

/**
 * Sends a site request to the managers through the studio mailbox (SMTP_USER / SMTP_PASS on the server).
 * Attached files travel as mail attachments; if the mail server rejects them, the letter is resent without files.
 * Never throws: the request is already saved, so a mail failure must not fail the visitor's submission.
 */
export async function sendRequestEmail(input: RequestEmailInput, attachments: RequestAttachment[] = []) {
  const user = process.env["SMTP_USER"];
  const pass = process.env["SMTP_PASS"];
  if (!user || !pass) {
    console.warn("request email skipped: SMTP_USER or SMTP_PASS is not set");
    return false;
  }
  try {
    const port = Number(process.env["SMTP_PORT"] ?? 465);
    const { createTransport } = await import("nodemailer");
    const transport = createTransport({
      host: process.env["SMTP_HOST"] ?? "smtp.yandex.ru",
      port,
      secure: port === 465,
      auth: { user, pass },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });
    const from = { name: "Pink Byte", address: user };
    try {
      await transport.sendMail({ from, ...buildRequestEmail(input), attachments });
    } catch (error) {
      if (!attachments.length) throw error;
      console.error("request email attachments failed", error instanceof Error ? error.message : error);
      const rows: RequestEmailInput["rows"] = [...input.rows, ["Вложения", "Не удалось приложить файлы к письму, запросите их у клиента."]];
      await transport.sendMail({ from, ...buildRequestEmail({ ...input, rows }) });
    }
    return true;
  } catch (error) {
    console.error("request email failed", error instanceof Error ? error.message : error);
    return false;
  }
}
