import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalHead } from "@/components/pinkbyte/LegalPage";

export const Route = createFileRoute("/privacy-policy")({
  head: () => legalHead("/privacy-policy"),
  component: () => <LegalPage path="/privacy-policy" />,
});
