import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LetterReader } from "@/components/pinkbyte/LetterReader";
import { CLIENT_LETTERS } from "@/components/pinkbyte/client-letters";

afterEach(cleanup);

function Reader({ onClose = vi.fn() }: { onClose?: () => void }) {
  const [index, setIndex] = useState(0);
  return <LetterReader index={index} onChange={setIndex} onClose={onClose} />;
}

const button = (name: string) => screen.getByRole("button", { name });

describe("Просмотр писем клиентов", () => {
  it("показывает скан, ссылку и текст одного и того же письма при циклическом переходе", () => {
    render(<Reader />);
    for (const letter of CLIENT_LETTERS) {
      expect(screen.getByRole("dialog")).toHaveAccessibleName(letter.name);
      expect(screen.getByRole("img")).toHaveAttribute("src", letter.full);
      const link = screen.getByRole("link", { name: /Открыть PDF/ });
      expect(link).toHaveAttribute("href", letter.pdf);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link.getAttribute("rel")).toContain("noopener");
      fireEvent.click(button("Читать текст"));
      expect(screen.queryByRole("img")).toBeNull();
      for (const p of letter.body) expect(screen.getByText(p)).toBeInTheDocument();
      fireEvent.click(button("К письму"));
      fireEvent.click(button("Следующее письмо"));
    }
    expect(screen.getByRole("dialog")).toHaveAccessibleName(CLIENT_LETTERS[0]!.name);
  });

  it("поддерживает стрелки и сохраняет режим чтения", () => {
    render(<Reader />);
    fireEvent.click(button("Читать текст"));
    fireEvent.keyDown(button("К письму"), { key: "ArrowLeft" });
    expect(screen.getByText(CLIENT_LETTERS.at(-1)!.body[0]!)).toBeInTheDocument();
    fireEvent.keyDown(button("К письму"), { key: "ArrowRight" });
    expect(screen.getByText(CLIENT_LETTERS[0]!.body[0]!)).toBeInTheDocument();
  });

  it("при увеличении оставляет стрелки для прокрутки и по Escape сначала снимает увеличение", () => {
    const onClose = vi.fn();
    render(<Reader onClose={onClose} />);
    fireEvent.click(button("Увеличить письмо"));
    const image = button("Показать письмо целиком");
    fireEvent.keyDown(image, { key: "ArrowRight" });
    expect(screen.getByRole("dialog")).toHaveAccessibleName(CLIENT_LETTERS[0]!.name);
    fireEvent.keyDown(image, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(button("Увеличить письмо"), { key: "Escape" });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("переходит к тексту при недоступном изображении", () => {
    render(<Reader />);
    fireEvent.error(screen.getByRole("img"));
    expect(screen.getByText(CLIENT_LETTERS[0]!.body[0]!)).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", CLIENT_LETTERS[0]!.pdf);
  });
});
