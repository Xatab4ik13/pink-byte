import { describe, expect, it } from "vitest";
import { AQUARIUS_CATEGORIES, matchesPortfolioCategory } from "@/components/pinkbyte/portfolio-categories";

describe("Aquarius portfolio categories", () => {
  it("appears in mobile applications", () => {
    expect(matchesPortfolioCategory(AQUARIUS_CATEGORIES, "app")).toBe(true);
  });
  it("appears in landing pages", () => {
    expect(matchesPortfolioCategory(AQUARIUS_CATEGORIES, "landing")).toBe(true);
  });
  it("appears in CRM", () => {
    expect(matchesPortfolioCategory(AQUARIUS_CATEGORIES, "crm")).toBe(true);
  });
  it("does not add unrelated categories", () => {
    expect(matchesPortfolioCategory(AQUARIUS_CATEGORIES, "shop")).toBe(false);
    expect(matchesPortfolioCategory(AQUARIUS_CATEGORIES, "corp")).toBe(false);
  });
});