import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/pinkbyte/Hero";
import { Projects } from "@/components/pinkbyte/Projects";
import { Services } from "@/components/pinkbyte/Services";
import { Contact, Footer } from "@/components/pinkbyte/Closing";
import { StudioSections } from "@/components/pinkbyte/StudioSections";
import { EMAIL, PHONE_HREF } from "@/components/pinkbyte/company-data";
import { organizationLd, pageUrl, shareImage, websiteLd } from "@/lib/seo";

const TITLE = "Pink Byte · разработка сайтов и веб-сервисов";
const DESC =
  "Проектируем и разрабатываем сайты, личные кабинеты, CRM и веб-сервисы для бизнеса. Обсудите свой проект с командой Pink Byte.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: pageUrl("/") },
      ...shareImage("/"),
      { property: "og:site_name", content: "Pink Byte" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: pageUrl("/") }],
    scripts: [
      organizationLd({
        email: EMAIL,
        telephone: PHONE_HREF.replace("tel:", ""),
        // Only public profiles of the studio itself, not personal accounts or individual projects.
        sameAs: [
          "https://ruward.ru/catalog/pinkbyte-pro/",
          "https://dprofile.ru/pinkbytepro",
          "https://vc.ru/id6226363",
          "https://yandex.ru/profile/223737255574",
          "https://freelance.ru/studio/id1479",
        ],
      }),
      websiteLd(),
    ],
  }),
  component: Index,
});

// One switch restores the regular homepage without changing other routes.
const WINTER = true;

function Index() {
  return (
    <>
      <Hero winter={WINTER} />
      <main>
        <Projects />
        <Services />
        <StudioSections winter={WINTER} />
        <Contact winter={WINTER} />
      </main>
      <Footer />
    </>
  );
}
