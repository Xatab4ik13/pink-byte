import { createFileRoute } from "@tanstack/react-router";
import { ServicePlaceholder, serviceHead } from "@/components/pinkbyte/ServicePlaceholder";
import icon from "@/assets/nav-context.webp.asset.json";

export const Route = createFileRoute("/uslugi/kontekstnaya-reklama")({
  head: () => serviceHead("Контекстная реклама", "Настройка и ведение контекстной рекламы от Pink Byte."),
  component: () => <ServicePlaceholder title="Контекстная реклама" image={icon.url} />,
});
