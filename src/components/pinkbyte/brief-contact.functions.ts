import { createServerFn } from "@tanstack/react-start";
import { briefContactSchema } from "./brief-contact-model";
import { parseContactRequestForm } from "./contact-request-model";

export const submitBriefContact = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => briefContactSchema.parse(input))
  .handler(async ({ data }) => {
    const { createPublicDb } = await import("./public-db.server");
    const id = crypto.randomUUID();
    const { error } = await createPublicDb().from("brief_submissions").insert({
      id,
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      brief: data.brief,
      channel: data.channel,
      consent_version: "2026-10-24",
    });
    if (error) {
      console.error("brief insert failed", error.message);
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
    const { createPublicDb } = await import("./public-db.server");
    const id = crypto.randomUUID();
    const { error } = await createPublicDb().from("contact_requests").insert({
      id,
      name: data.name,
      contact: data.contact,
      service: data.service || null,
      about: data.about || null,
      file_names: data.fileNames,
      channel: data.channel,
    });
    if (error) {
      console.error("contact insert failed", error.message);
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
