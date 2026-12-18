import { createServerFn } from "@tanstack/react-start";
import { briefContactSchema } from "./brief-contact-model";
import { parseContactRequestForm } from "./contact-request-model";
import { PERSONAL_CONSENT_VERSION } from "./legal-docs";

export const submitBriefContact = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => briefContactSchema.parse(input))
  .handler(async ({ data }) => {
    const id = crypto.randomUUID();
    try {
      const { getSql } = await import("@/lib/crm/db.server");
      const sql = await getSql();
      await sql`insert into brief_submissions (id, name, email, phone, brief, channel, consent_version)
        values (${id}, ${data.name}, ${data.email}, ${data.phone || null}, ${data.brief}, ${data.channel ?? null}, ${PERSONAL_CONSENT_VERSION})`;
    } catch (error) {
      console.error("brief insert failed", error);
      throw new Error("Не удалось отправить заявку. Попробуйте ещё раз.");
    }
    const { sendRequestEmail } = await import("./request-mail.server");
    await sendRequestEmail({
      source: "Квиз «Обсудить проект»",
      name: data.name,
      rows: [
        ["Имя", data.name],
        ["Почта", data.email],
        ["Телефон", data.phone],
      ],
      details: { title: "Ответы клиента", text: data.brief },
      replyTo: data.email,
    });
    return { id };
  });

export const submitContactRequest = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => parseContactRequestForm(input))
  .handler(async ({ data }) => {
    const id = crypto.randomUUID();
    try {
      const { getSql } = await import("@/lib/crm/db.server");
      const sql = await getSql();
      await sql`insert into contact_requests (id, name, contact, service, about, file_names, channel, consent_version)
        values (${id}, ${data.name}, ${data.contact}, ${data.service || null}, ${data.about || null}, ${data.fileNames}, ${data.channel ?? null}, ${PERSONAL_CONSENT_VERSION})`;
    } catch (error) {
      console.error("contact insert failed", error);
      throw new Error("Не удалось отправить заявку. Попробуйте ещё раз.");
    }
    const attachments = await Promise.all(
      data.files.map(async (file) => ({ filename: file.name, content: Buffer.from(await file.arrayBuffer()) })),
    );
    const { sendRequestEmail } = await import("./request-mail.server");
    await sendRequestEmail({
      source: "Форма на странице контактов",
      name: data.name,
      rows: [
        ["Имя", data.name],
        ["Контакт", data.contact],
        ["Услуга", data.service],
        ["Файлы во вложении", data.fileNames.join(", ")],
      ],
      details: { title: "О проекте", text: data.about },
      replyTo: data.contact,
    }, attachments);
    return { id };
  });
