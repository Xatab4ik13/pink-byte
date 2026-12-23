import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BriefContext } from "@/components/pinkbyte/brief-context";
import { StudioSections } from "@/components/pinkbyte/StudioSections";

function renderFaq() {
  const openBrief = vi.fn();
  render(
    <BriefContext.Provider value={openBrief}>
      <StudioSections />
    </BriefContext.Provider>,
  );
  const faq = within(screen.getByRole("region", { name: /Хороший проект/ }));
  const questions = faq
    .getAllByRole("heading", { level: 3 })
    .map((heading) => within(heading).getByRole("button"));
  return { faq, questions, openBrief };
}

describe("homepage FAQ", () => {
  it("keeps just one of the eight answers open and lets the reader collapse it", () => {
    const { faq, questions, openBrief } = renderFaq();
    expect(questions.map((question) => question.textContent)).toEqual([
      "Можно начать без готового ТЗ?",
      "Как узнать точную стоимость?",
      "Стоит ли делать приложение?",
      "А если нет текстов и фото?",
      "Успеем к нужной дате?",
      "Берётесь за проекты других команд?",
      "Передаёте исходный код и доступы?",
      "Что входит в поддержку после запуска?",
    ]);
    const expanded = () => questions.filter((q) => q.getAttribute("aria-expanded") === "true");
    expect(expanded()).toEqual([questions[0]]);
    for (const question of questions.slice(1)) {
      fireEvent.click(question);
      expect(expanded()).toEqual([question]);
      const answer = document.getElementById(question.getAttribute("aria-controls")!);
      expect(answer).toHaveAttribute("aria-hidden", "false");
      expect(answer).not.toHaveAttribute("inert");
    }
    fireEvent.click(faq.getByRole("button", { expanded: true }));
    expect(expanded()).toEqual([]);
    expect(openBrief).not.toHaveBeenCalled();
  });

  it("opens the general brief from the price answer and disables its action when closed", () => {
    const { faq, openBrief } = renderFaq();
    const price = faq.getByRole("button", { name: "Как узнать точную стоимость?" });
    const answer = document.getElementById(price.getAttribute("aria-controls")!);
    expect(answer).toHaveAttribute("inert");
    fireEvent.click(price);
    const trigger = faq.getByRole("button", { name: "брифе" });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(answer).toHaveTextContent("в брифе выберите «Нужна ваша оценка»");
    fireEvent.click(trigger);
    expect(openBrief).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ type: "click" }),
      "/",
    );
    expect(price).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(faq.getByRole("button", { name: "Стоит ли делать приложение?" }));
    expect(answer).toHaveAttribute("inert");
    expect(faq.queryByRole("button", { name: "брифе" })).not.toBeInTheDocument();
  });
});
