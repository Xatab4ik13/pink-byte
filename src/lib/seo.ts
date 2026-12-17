// Search and share metadata for the public site. The production domain is fixed on purpose:
// canonical addresses must not depend on the host or the query the page was opened with.
import { SHARE_IMAGES } from "./share-images";

export const SITE_URL = "https://pinkbyte.pro";
export const SITE_NAME = "Pink Byte";

/** Absolute canonical address of a public page, without query or hash. */
export function pageUrl(path: string) {
  const clean = (path.split(/[?#]/)[0] ?? "").replace(/\/+$/, "");
  return `${SITE_URL}${clean.startsWith("/") ? clean : `/${clean}`}`;
}

/** Share image tags for a public page; pages without a prepared image get none. */
export function shareImage(path: string) {
  const src = SHARE_IMAGES[path];
  if (!src) return [];
  const url = `${SITE_URL}${src}`;
  return [
    { property: "og:image", content: url },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { name: "twitter:image", content: url },
  ];
}

const STUDIO = { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: `${SITE_URL}/` };

function ld(data: Record<string, unknown>) {
  return { type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", ...data }) };
}

export function organizationLd(contacts: { email: string; telephone: string; sameAs: string[] }) {
  return ld({ ...STUDIO, logo: `${SITE_URL}/apple-touch-icon.png`, ...contacts });
}

export function websiteLd() {
  return ld({ "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: `${SITE_URL}/`, inLanguage: "ru-RU", publisher: { "@id": STUDIO["@id"] } });
}

/** Trail from the home page to the current one: [name, path] pairs after «Главная». */
export function breadcrumbsLd(trail: [string, string][]) {
  const items: [string, string][] = [["Главная", "/"], ...trail];
  return ld({
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], index) => ({ "@type": "ListItem", position: index + 1, name, item: pageUrl(path) })),
  });
}

export function serviceLd(service: { name: string; description: string; path: string }) {
  return ld({
    "@type": "Service", name: service.name, description: service.description, url: pageUrl(service.path),
    provider: STUDIO, areaServed: { "@type": "Country", name: "Россия" },
  });
}

export function creativeWorkLd(work: { name: string; description: string; path: string }) {
  return ld({ "@type": "CreativeWork", name: work.name, description: work.description, url: pageUrl(work.path), inLanguage: "ru-RU", creator: STUDIO });
}
