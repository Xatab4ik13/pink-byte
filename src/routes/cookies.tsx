import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalHead } from "@/components/pinkbyte/LegalPage";

export const Route = createFileRoute("/cookies")({
  head: () => legalHead("/cookies"),
  component: () => <LegalPage path="/cookies" />,
});
