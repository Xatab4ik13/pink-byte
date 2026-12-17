import { describe, expect, it } from "vitest";
import { APP_OFFER } from "@/components/pinkbyte/app-data";
import { CRM_OFFER } from "@/components/pinkbyte/crm-data";
import { VOX_SHOP_PRICE } from "@/components/pinkbyte/vox-data";
import { RUSDOORS_SHOP_PRICE } from "@/components/pinkbyte/rusdoors-data";

describe("Owner-approved starting prices", () => {
  it("starts CRM development at 100 000 rubles", () => {
    expect(CRM_OFFER.priceFrom).toBe(100000);
  });

  it("starts mobile development at 150 000 rubles", () => {
    expect(APP_OFFER.priceFrom).toBe(150000);
  });

  it("starts ecommerce development at 60 000 rubles in both case offers", () => {
    expect(VOX_SHOP_PRICE).toBe("от 60 000 ₽");
    expect(RUSDOORS_SHOP_PRICE).toBe("от 60 000 ₽");
  });
});