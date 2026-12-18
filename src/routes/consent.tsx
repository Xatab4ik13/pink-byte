import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalHead } from "@/components/pinkbyte/LegalPage";

export const Route = createFileRoute("/consent")({
  head: () => legalHead("/consent"),
  component: () => <LegalPage path="/consent" />,
});
