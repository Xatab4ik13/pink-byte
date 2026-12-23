export type PortfolioCategory = "shop" | "corp" | "app" | "webapp" | "crm" | "landing";

export const PORTFOLIO_FILTERS: { id: PortfolioCategory | "all"; label: string }[] = [
  { id: "all", label: "Все проекты" },
  { id: "shop", label: "Интернет-магазины" },
  { id: "corp", label: "Корпоративные сайты" },
  { id: "app", label: "Мобильные приложения" },
  { id: "webapp", label: "Веб-приложения" },
  { id: "crm", label: "CRM" },
  { id: "landing", label: "Лендинги" },
];

export const PORTFOLIO_TAGS: Record<PortfolioCategory, string> = {
  shop: "Интернет-магазин", corp: "Корпоративный сайт", app: "Мобильное приложение",
  webapp: "Веб-приложение", crm: "CRM", landing: "Лендинг",
};

export const MOYA_BRON_CATEGORIES: PortfolioCategory[] = ["app", "webapp"];
export const AQUARIUS_CATEGORIES: PortfolioCategory[] = ["app", "landing", "crm"];

export function matchesPortfolioCategory(categories: readonly PortfolioCategory[], filter: string) {
  return filter === "all" || categories.some((category) => category === filter);
}