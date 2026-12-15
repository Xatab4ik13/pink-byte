import { buildRequestEmail, type RequestEmailInput } from "./request-email";

/**
 * Sends a site request to the managers through the studio mailbox (SMTP_USER / SMTP_PASS on the server).
 * Never throws: the request is already saved, so a mail failure must not fail the visitor's submission.
 */
export async function sendRequestEmail(input: RequestEmailInput) {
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
    const mail = buildRequestEmail(input);
    await transport.sendMail({ from: { name: "Pink Byte", address: user }, ...mail });
    return true;
  } catch (error) {
    console.error("request email failed", error instanceof Error ? error.message : error);
    return false;
  }
}
