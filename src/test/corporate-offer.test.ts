import { describe, expect, it } from "vitest";
import { CORPORATE_OFFER } from "@/components/pinkbyte/corporate-data";

describe("Corporate website offer", () => {
  it("starts at 40 000 rubles", () => { expect(CORPORATE_OFFER.priceFrom).toBe(40000); });
  it("includes 5 pages in the base offer", () => { expect(CORPORATE_OFFER.pages).toBe(5); });
  it("is ready for launch in 8 working days with timely approvals and materials", () => { expect(CORPORATE_OFFER.workingDays).toBe(8); });
  it("includes one month of support", () => { expect(CORPORATE_OFFER.supportMonths).toBe(1); });
  it("hands over source code", () => { expect(CORPORATE_OFFER.sourceCodeIncluded).toBe(true); });
  it("includes site training", () => { expect(CORPORATE_OFFER.trainingIncluded).toBe(true); });
  it("uses materials supplied by the customer", () => { expect(CORPORATE_OFFER.materialsProvidedBy).toBe("customer"); });
});
