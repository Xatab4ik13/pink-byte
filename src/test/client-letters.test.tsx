import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CLIENT_LETTERS } from "@/components/pinkbyte/client-letters";
import { ClientLetters } from "@/components/pinkbyte/ClientLetters";

describe("Галерея писем", () => {
  it("содержит прямые ссылки на оригиналы до запуска JavaScript", () => {
    const html = renderToStaticMarkup(<ClientLetters />);
    const page = new DOMParser().parseFromString(html, "text/html");
    const links = [...page.querySelectorAll<HTMLAnchorElement>("#recommendations a")];
    expect(links.map((link) => link.getAttribute("href"))).toEqual(
      CLIENT_LETTERS.map((l) => l.pdf),
    );
    expect(new Set(links.map((link) => link.href)).size).toBe(7);
    expect(links.map((link) => link.textContent)).toEqual(CLIENT_LETTERS.map((l) => l.name));
    expect(page.querySelector(".pb-letter-name svg")).toBeNull();
    expect(page.querySelector("#recommendations")?.textContent).not.toMatch(/\d/);
    for (const letter of CLIENT_LETTERS) {
      const img = page.querySelector(`img[src="${letter.preview}"]`);
      expect(img?.getAttribute("loading")).toBe("lazy");
      expect(page.querySelector(`img[src="${letter.full}"]`)).toBeNull();
    }
  });

  it("хранит оригиналы и два размера каждого письма с версией в адресе", () => {
    for (const letter of CLIENT_LETTERS) {
      const pdf = readFileSync(join("public", letter.pdf));
      expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
      const version = createHash("sha256").update(pdf).digest("hex").slice(0, 10);
      expect(letter.pdf).toBe(`/letters/${letter.id}-${version}.pdf`);
      for (const src of [letter.preview, letter.full]) {
        const bytes = readFileSync(join("public", src));
        expect(bytes.subarray(8, 12).toString()).toBe("WEBP");
        expect(src).toContain(version);
      }
    }
  });

  it("открывает выбранное письмо и возвращает фокус при закрытии", async () => {
    render(<ClientLetters />);
    const letter = CLIENT_LETTERS[2]!;
    const link = screen.getByRole("link", { name: `Открыть письмо от ${letter.name}` });
    fireEvent.click(link);
    const modal = within(screen.getByRole("dialog", { name: letter.name }));
    expect(modal.getByRole("link")).toHaveAttribute("href", letter.pdf);
    fireEvent.click(modal.getByRole("button", { name: "Закрыть письмо" }));
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    expect(link).toHaveFocus();
  });
});
