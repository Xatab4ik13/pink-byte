import { describe, expect, it } from "vitest";
import { channelFromSource } from "@/components/pinkbyte/lead-channel";

describe("определение рекламного канала", () => {
  it("узнаёт Яндекс Директ по utm_source", () => {
    expect(channelFromSource("yandex")).toBe("direct");
    expect(channelFromSource("YANDEX_DIRECT")).toBe("direct");
    expect(channelFromSource("ya.ru")).toBe("direct");
  });

  it("узнаёт рекламу ВК по utm_source", () => {
    expect(channelFromSource("vk")).toBe("vk");
    expect(channelFromSource("vkontakte")).toBe("vk");
  });

  it("считает всё остальное другим каналом", () => {
    expect(channelFromSource("telegram")).toBe("other");
    expect(channelFromSource(null)).toBe("other");
    expect(channelFromSource("")).toBe("other");
  });
});
