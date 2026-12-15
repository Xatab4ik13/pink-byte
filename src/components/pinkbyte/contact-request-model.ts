import { z } from "zod";

export const contactRequestSchema = z.object({
  name: z.string().trim().min(1).max(120),
  contact: z.string().trim().min(3).max(254),
  service: z.string().trim().max(120).optional().default(""),
  about: z.string().trim().max(4000).optional().default(""),
  fileNames: z.array(z.string().max(200)).max(20).default([]),
  consent: z.literal(true),
  channel: z.enum(["direct", "vk", "other"]).default("other"),
});

export const MAX_REQUEST_FILES = 5;
export const MAX_REQUEST_FILES_BYTES = 15 * 1024 * 1024;

/** Visitor-facing reason the attachments cannot be sent, or an empty string when they fit the mail limits. */
export function requestFilesError(files: { size: number }[]) {
  if (files.length > MAX_REQUEST_FILES) return `Можно прикрепить не больше ${MAX_REQUEST_FILES} файлов.`;
  if (files.reduce((sum, file) => sum + file.size, 0) > MAX_REQUEST_FILES_BYTES) return "Файлы вместе должны быть не больше 15 МБ.";
  return "";
}

/** Reads the multipart contact form: validated fields plus the attached files themselves. */
export function parseContactRequestForm(input: unknown) {
  if (!(input instanceof FormData)) throw new Error("Некорректная форма.");
  const text = (key: string) => {
    const value = input.get(key);
    return typeof value === "string" ? value : "";
  };
  const files = input.getAll("files").filter((value): value is File => typeof value !== "string" && value.size > 0);
  const filesError = requestFilesError(files);
  if (filesError) throw new Error(filesError);
  const rawChannel = text("channel");
  const fields = contactRequestSchema.parse({
    name: text("name"),
    contact: text("contact"),
    service: text("service"),
    about: text("about"),
    fileNames: files.map((file) => file.name.slice(0, 200)),
    consent: text("consent") === "true",
    channel: rawChannel === "direct" || rawChannel === "vk" ? rawChannel : "other",
  });
  return { ...fields, files };
}
