import { createFileRoute } from "@tanstack/react-router";

/** Скачивание документа CRM: только для вошедшего сотрудника, файл читается с диска сервера. */
export const Route = createFileRoute("/api/crm-files/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (!/^[0-9a-f-]{36}$/i.test(params.id)) return new Response("Not found", { status: 404 });
        try {
          const { currentStaff } = await import("@/lib/crm/auth.server");
          if (!(await currentStaff())) return new Response("Unauthorized", { status: 401 });
          const { loadFile } = await import("@/lib/crm/files.server");
          const file = await loadFile(params.id);
          if (!file) return new Response("Not found", { status: 404 });
          return new Response(new Uint8Array(file.body), {
            headers: {
              "Content-Type": "application/octet-stream",
              "Content-Length": String(file.body.length),
              "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`,
              "Cache-Control": "private, no-store",
            },
          });
        } catch (error) {
          console.error("crm file download failed", error);
          return new Response("Server error", { status: 500 });
        }
      },
    },
  },
});
