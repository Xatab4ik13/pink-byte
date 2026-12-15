import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BriefContactForm } from "../components/pinkbyte/BriefContactForm";

const { send } = vi.hoisted(() => ({ send: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => send }));
vi.mock("../components/pinkbyte/brief-contact.functions", () => ({ submitBriefContact: vi.fn() }));
vi.mock("@/lib/metrika", () => ({ reachGoal: vi.fn() }));
beforeEach(() => { vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} }); });
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals(); });

const brief = "Заявка на обсуждение проекта\n\nБизнес: Продаём мебель";
function fillContacts() {
  fireEvent.change(screen.getByLabelText("Имя"), { target: { value: "Андрей" } });
  fireEvent.change(screen.getByLabelText("Почта"), { target: { value: "test@example.ru" } });
}

describe("quiz contact submission", () => {
  it("sends the quiz summary using the existing submission only with consent", async () => {
    send.mockResolvedValueOnce({ id: "test" });
    render(<BriefContactForm brief={brief} onBack={vi.fn()} />);
    fillContacts();
    fireEvent.change(screen.getByLabelText(/Телефон/), { target: { value: "89990000000" } });
    expect(screen.queryByText("Ваши ответы")).toBeNull();
    expect(screen.getByRole("button", { name: "Обсудить проект" })).toBeDisabled();
    expect(send).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Обсудить проект" }));
    await screen.findByText("Заявка отправлена");
    expect(send).toHaveBeenCalledWith({ data: { name: "Андрей", email: "test@example.ru", phone: "+7 (999) 000 00 00", consent: true, brief, channel: "other" } });
  });
  it("retains contacts and allows retry after failed submission", async () => {
    send.mockRejectedValueOnce(new Error("failed")).mockResolvedValueOnce({ id: "retry" });
    render(<BriefContactForm brief={brief} onBack={vi.fn()} />);
    fillContacts();
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Обсудить проект" }));
    await screen.findByRole("alert");
    expect(screen.getByLabelText("Имя")).toHaveValue("Андрей");
    expect(screen.getByLabelText("Почта")).toHaveValue("test@example.ru");
    await waitFor(() => expect(screen.getByRole("button", { name: "Обсудить проект" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Обсудить проект" }));
    await screen.findByText("Заявка отправлена");
    expect(send).toHaveBeenCalledTimes(2);
  });
});
