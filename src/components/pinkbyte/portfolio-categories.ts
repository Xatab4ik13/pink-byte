export type PortfolioCategory = "shop" | "corp" | "app" | "crm" | "landing";

export const PORTFOLIO_FILTERS: { id: PortfolioCategory | "all"; label: string }[] = [
  { id: "all", label: "Все проекты" },
  { id: "shop", label: "Интернет-магазины" },
  { id: "corp", label: "Корпоративные сайты" },
  { id: "app", label: "Мобильные приложения" },
  { id: "crm", label: "CRM" },
  { id: "landing", label: "Landing page" },
];

export const PORTFOLIO_TAGS: Record<PortfolioCategory, string> = {
  shop: "Интернет-магазин", corp: "Корпоративный сайт", app: "Мобильное приложение",
  crm: "CRM", landing: "Лендинг",
};

export const AQUARIUS_CATEGORIES: PortfolioCategory[] = ["app", "landing", "crm"];

export function matchesPortfolioCategory(categories: readonly PortfolioCategory[], filter: string) {
  return filter === "all" || categories.some((category) => category === filter);
}