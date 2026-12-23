import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import BriefDialog from "@/components/pinkbyte/BriefDialog";
import { BriefProvider } from "@/components/pinkbyte/BriefProvider";
import { useOpenBrief } from "@/components/pinkbyte/brief-context";
import { briefPreset } from "@/components/pinkbyte/brief-quiz-model";

const { send, reachGoal } = vi.hoisted(() => ({ send: vi.fn(), reachGoal: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => send }));
vi.mock("@/components/pinkbyte/brief-contact.functions", () => ({ submitBriefContact: vi.fn() }));
vi.mock("@/lib/metrika", () => ({ reachGoal }));

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  Element.prototype.scrollTo = () => {};
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { callback(0); return 0; });
});
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals(); window.history.replaceState(null, "", "/"); });

const goals = (name: string) => reachGoal.mock.calls.filter(([goal]) => goal === name).length;
const noop = () => {};
async function pick(option: string, nextQuestion: string) {
  fireEvent.click(screen.getByRole("button", { name: option }));
  await screen.findByRole("heading", { name: nextQuestion });
}
async function answerFromTask() {
  await pick("Автоматизировать работу с заказами", "Как вы сейчас работаете с клиентами и заказами?");
  fireEvent.change(screen.getByLabelText("О вашем бизнесе"), { target: { value: "Клиника" } });
  fireEvent.click(screen.getByRole("button", { name: "Далее" }));
  await screen.findByRole("heading", { name: "Где сейчас ведёте клиентов и заказы?" });
  fireEvent.click(screen.getByRole("button", { name: "Начинаем с нуля" }));
  fireEvent.click(screen.getByRole("button", { name: "Далее" }));
  await pick("Как можно скорее", "Бюджет уже определён?");
  fireEvent.click(screen.getByRole("button", { name: "Нужна ваша оценка" }));
  await screen.findByRole("heading", { name: "Куда прислать расчёт CRM?" });
}

describe("brief dialog", () => {
  it("starts the general brief with the product question and counts the contact screen", async () => {
    render(<BriefDialog open onOpenChange={noop} visit={{ id: 1, preset: null }} />);
    expect(screen.getByRole("heading", { name: "Что хотите сделать?" })).toBeInTheDocument();
    expect(screen.getByText("Шаг 1 из 7")).toBeInTheDocument();
    expect(screen.queryByText(/Вы выбрали/)).toBeNull();
    expect(screen.getByRole("button", { name: "Закрыть бриф" })).toBeInTheDocument();
    expect(goals("brief_start")).toBe(0);
    await pick("CRM", "Что хотите наладить в первую очередь?");
    expect(screen.getByText("Шаг 2 из 7")).toBeInTheDocument();
    expect(goals("brief_start")).toBe(1);
  });

  it("opens from a service page on the next question, shows the choice and lets the visitor change it", async () => {
    render(<BriefDialog open onOpenChange={noop} visit={{ id: 1, preset: briefPreset("/uslugi/crm-sistema") }} />);
    expect(screen.getByRole("heading", { name: "Что хотите наладить в первую очередь?" })).toBeInTheDocument();
    expect(screen.getByText("Вы выбрали CRM-систему")).toBeInTheDocument();
    expect(screen.getByText("Шаг 1 из 6")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Назад" })).toBeDisabled();
    expect(goals("brief_start")).toBe(0);
    fireEvent.click(screen.getByRole("button", { name: "Изменить" }));
    expect(screen.getByRole("heading", { name: "Что хотите сделать?" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "CRM" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Шаг 1 из 7")).toBeInTheDocument();
    expect(screen.queryByText(/Вы выбрали/)).toBeNull();
  });

  it("does not bring the service choice to a general page", () => {
    const view = render(<BriefDialog open onOpenChange={noop} visit={{ id: 1, preset: briefPreset("/uslugi/mobilnoe-prilozhenie") }} />);
    expect(screen.getByText("Вы выбрали мобильное приложение")).toBeInTheDocument();
    view.rerender(<BriefDialog open onOpenChange={noop} visit={{ id: 2, preset: null }} />);
    expect(screen.getByRole("heading", { name: "Что хотите сделать?" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Приложение" })).toHaveAttribute("aria-pressed", "false");
  });

  it("opens the landing scenario from the landing page without counting it as a start, and sends the landing in the request", async () => {
    send.mockResolvedValue({ ok: true });
    render(<BriefDialog open onOpenChange={noop} visit={{ id: 1, preset: briefPreset("/uslugi/lending") }} />);
    expect(screen.getByText("Вы выбрали лендинг")).toBeInTheDocument();
    expect(screen.getByText("Шаг 1 из 6")).toBeInTheDocument();
    expect(goals("brief_start")).toBe(0);
    await pick("Запустить контекстную рекламу", "Чем занимается ваш бизнес?");
    expect(goals("brief_start")).toBe(1);
    fireEvent.change(screen.getByLabelText("О вашем бизнесе"), { target: { value: "Автомойка" } });
    fireEvent.click(screen.getByRole("button", { name: "Далее" }));
    await screen.findByRole("heading", { name: "Что уже есть?" });
    expect(screen.queryByRole("button", { name: "ТЗ" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Готовый дизайн" }));
    fireEvent.click(screen.getByRole("button", { name: "Далее" }));
    await pick("Как можно скорее", "Бюджет уже определён?");
    fireEvent.click(screen.getByRole("button", { name: "Нужна ваша оценка" }));
    await screen.findByRole("heading", { name: "Обсудим вашу задачу." });
    // The visitor can still switch to another service.
    for (const heading of ["Бюджет уже определён?", "Когда хотите запуститься?", "Что уже есть?", "Чем занимается ваш бизнес?", "Какая основная задача?"]) {
      fireEvent.click(screen.getByRole("button", { name: "Назад" }));
      await screen.findByRole("heading", { name: heading });
    }
    fireEvent.click(screen.getByRole("button", { name: "Изменить" }));
    expect(screen.getByRole("button", { name: "Лендинг" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Интернет-магазин" })).toBeInTheDocument();
  });

  it("keeps the mobile app brief at six steps, preserves materials on return and offers Next for a custom task", async () => {
    render(<BriefDialog open onOpenChange={noop} visit={{ id: 1, preset: briefPreset("/uslugi/mobilnoe-prilozhenie") }} />);
    const button = (name: string) => screen.getByRole("button", { name });
    expect(screen.getByRole("dialog")).toHaveAttribute("data-app-brief", "auto");
    fireEvent.click(button("Другое"));
    expect(screen.getByRole("dialog")).toHaveAttribute("data-app-brief", "step");
    expect(button("Далее")).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Ваша задача"), { target: { value: "Запись на тренировку" } });
    fireEvent.click(button("Далее"));
    fireEvent.change(screen.getByLabelText("О вашем бизнесе"), { target: { value: "Фитнес-клуб" } });
    fireEvent.click(button("Далее"));
    expect(screen.getByText("Шаг 3 из 6")).toBeInTheDocument();
    fireEvent.click(button("Пока есть только идея"));
    fireEvent.click(button("Готовый дизайн или прототип"));
    expect(button("Пока есть только идея")).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(button("Пока есть только идея"));
    expect(button("Готовый дизайн или прототип")).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(button("Действующий сайт или интернет-магазин"));
    fireEvent.click(button("CRM или другая система учёта"));
    fireEvent.click(button("Далее"));
    await pick("Как можно скорее", "Бюджет уже определён?");
    await pick("Нужна ваша оценка", "Обсудим вашу задачу.");
    expect(screen.getByText("Шаг 6 из 6")).toBeInTheDocument();
    expect(screen.getByRole("dialog")).not.toHaveAttribute("data-app-brief");
    for (let i = 0; i < 3; i++) fireEvent.click(button("Назад"));
    expect(button("CRM или другая система учёта")).toHaveAttribute("aria-pressed", "true");
    expect(button("Действующий сайт или интернет-магазин")).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(button("Назад"));
    expect(screen.getByLabelText("О вашем бизнесе")).toHaveValue("Фитнес-клуб");
    fireEvent.click(button("Назад"));
    expect(screen.getByLabelText("Ваша задача")).toHaveValue("Запись на тренировку");
    expect(goals("brief_start")).toBe(1);
    expect(goals("brief_contacts")).toBe(1);
    expect(send).not.toHaveBeenCalled();
  });

  it("opens the web application scenario without counting it as a start and names its final button", async () => {
    render(<BriefDialog open onOpenChange={noop} visit={{ id: 1, preset: briefPreset("/uslugi/veb-prilozheniya") }} />);
    const button = (name: string) => screen.getByRole("button", { name });
    expect(screen.getByRole("dialog")).toHaveAttribute("data-web-brief", "auto");
    expect(screen.getByText("Вы выбрали веб-приложение")).toBeInTheDocument();
    expect(screen.getByText("Шаг 1 из 6")).toBeInTheDocument();
    expect(goals("brief_start")).toBe(0);
    await pick("Сервис записи или бронирования", "Чем занимается ваш бизнес?");
    expect(goals("brief_start")).toBe(1);
    fireEvent.change(screen.getByLabelText("О вашем бизнесе"), { target: { value: "Фотостудия" } });
    fireEvent.click(button("Далее"));
    await screen.findByRole("heading", { name: "Что у вас уже есть?" });
    fireEvent.click(button("Пока есть только идея"));
    fireEvent.click(button("API для подключения"));
    expect(button("Пока есть только идея")).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(button("Дизайн или прототип"));
    fireEvent.click(button("Далее"));
    await pick("Как можно скорее", "Бюджет уже определён?");
    await pick("Нужна ваша оценка", "Обсудим вашу задачу.");
    expect(screen.getByText("Шаг 6 из 6")).toBeInTheDocument();
    expect(button("Получить расчёт веб-приложения")).toBeDisabled();
    for (let i = 0; i < 3; i++) fireEvent.click(button("Назад"));
    expect(button("API для подключения")).toHaveAttribute("aria-pressed", "true");
    expect(button("Дизайн или прототип")).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(button("Пока есть только идея"));
    expect(button("API для подключения")).toHaveAttribute("aria-pressed", "false");
    expect(button("Дизайн или прототип")).toHaveAttribute("aria-pressed", "false");
    expect(goals("brief_start")).toBe(1);
    expect(goals("brief_contacts")).toBe(1);
    expect(send).not.toHaveBeenCalled();
  });

  it("keeps a custom web app task and business description on return and reopening", () => {
    const preset = briefPreset("/uslugi/veb-prilozheniya");
    const view = render(<BriefDialog open onOpenChange={noop} visit={{ id: 1, preset }} />);
    const button = (name: string) => screen.getByRole("button", { name });
    fireEvent.click(button("Другое"));
    expect(screen.getByRole("dialog")).toHaveAttribute("data-web-brief", "step");
    expect(button("Далее")).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Ваша задача"), { target: { value: "Учёт оборудования" } });
    fireEvent.click(button("Далее"));
    fireEvent.change(screen.getByLabelText("О вашем бизнесе"), { target: { value: "Аренда оборудования" } });
    fireEvent.click(button("Назад"));
    view.rerender(<BriefDialog open={false} onOpenChange={noop} visit={{ id: 1, preset }} />);
    view.rerender(<BriefDialog open onOpenChange={noop} visit={{ id: 2, preset }} />);
    fireEvent.click(button("Другое"));
    expect(screen.getByLabelText("Ваша задача")).toHaveValue("Учёт оборудования");
    fireEvent.click(button("Далее"));
    expect(screen.getByLabelText("О вашем бизнесе")).toHaveValue("Аренда оборудования");
    expect(goals("brief_start")).toBe(1);
    expect(goals("brief_contacts")).toBe(0);
    expect(send).not.toHaveBeenCalled();
  });

  it("opens the advertising scenario from the advertising page", () => {
    render(<BriefDialog open onOpenChange={noop} visit={{ id: 1, preset: briefPreset("/uslugi/kontekstnaya-reklama") }} />);
    expect(screen.getByText("Вы выбрали контекстную рекламу")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Запустить рекламу с нуля" })).toBeInTheDocument();
  });

  it("offers advertising in the general brief and runs its scenario with seven steps", async () => {
    const view = render(<BriefDialog open onOpenChange={noop} visit={{ id: 1, preset: null }} />);
    const options = screen.getAllByRole("button", { pressed: false }).map((button) => button.textContent);
    expect(options).toEqual(["Лендинг", "Сайт", "Интернет-магазин", "Веб-приложение", "Приложение", "CRM", "Контекстная реклама", "Пока не знаю"]);
    await pick("Контекстная реклама", "Какая основная задача?");
    expect(screen.getByText("Шаг 2 из 7")).toBeInTheDocument();
    expect(screen.queryByText(/Вы выбрали/)).toBeNull();
    expect(goals("brief_start")).toBe(1);
    await pick("Снизить стоимость обращения", "Чем занимается ваш бизнес?");
    fireEvent.change(screen.getByLabelText("О вашем бизнесе"), { target: { value: "Доставка цветов" } });
    fireEvent.click(screen.getByRole("button", { name: "Далее" }));
    await screen.findByRole("heading", { name: "Что уже есть?" });
    expect(screen.getByRole("button", { name: "Рекламный кабинет" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "ТЗ" })).toBeNull();

    // Back to the product, then closing and reopening on the same page keep the place and the answers.
    for (const heading of ["Чем занимается ваш бизнес?", "Какая основная задача?", "Что хотите сделать?"]) {
      fireEvent.click(screen.getByRole("button", { name: "Назад" }));
      await screen.findByRole("heading", { name: heading });
    }
    expect(screen.getByRole("button", { name: "Контекстная реклама" })).toHaveAttribute("aria-pressed", "true");
    view.rerender(<BriefDialog open={false} onOpenChange={noop} visit={{ id: 1, preset: null }} />);
    view.rerender(<BriefDialog open onOpenChange={noop} visit={{ id: 2, preset: null }} />);
    expect(screen.getByRole("button", { name: "Контекстная реклама" })).toHaveAttribute("aria-pressed", "true");
    await pick("Контекстная реклама", "Какая основная задача?");
    expect(screen.getByRole("button", { name: "Снизить стоимость обращения" })).toHaveAttribute("aria-pressed", "true");
    expect(goals("brief_start")).toBe(1);
  });

  it("lets the visitor switch a service page choice to advertising and does not count the preset as a start", async () => {
    const view = render(<BriefDialog open onOpenChange={noop} visit={{ id: 1, preset: briefPreset("/uslugi/crm-sistema") }} />);
    fireEvent.click(screen.getByRole("button", { name: "Изменить" }));
    expect(goals("brief_start")).toBe(0);
    await pick("Контекстная реклама", "Какая основная задача?");
    expect(screen.getByRole("button", { name: "Улучшить действующую рекламу" })).toBeInTheDocument();
    expect(screen.getByText("Шаг 2 из 7")).toBeInTheDocument();
    expect(goals("brief_start")).toBe(1);
    await pick("Улучшить действующую рекламу", "Чем занимается ваш бизнес?");
    // Reopening on the same service page keeps the visitor's own choice and place.
    view.rerender(<BriefDialog open={false} onOpenChange={noop} visit={{ id: 1, preset: briefPreset("/uslugi/crm-sistema") }} />);
    view.rerender(<BriefDialog open onOpenChange={noop} visit={{ id: 2, preset: briefPreset("/uslugi/crm-sistema") }} />);
    expect(screen.getByRole("heading", { name: "Чем занимается ваш бизнес?" })).toBeInTheDocument();
    expect(screen.queryByText(/Вы выбрали/)).toBeNull();
    // Another service page brings its own service instead.
    view.rerender(<BriefDialog open onOpenChange={noop} visit={{ id: 3, preset: briefPreset("/uslugi/internet-magazin") }} />);
    expect(screen.getByText("Вы выбрали интернет-магазин")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Что хотите сделать?" })).toBeInTheDocument();
    expect(goals("brief_start")).toBe(1);
  });

  it("reports each funnel stage once, keeps answers and contacts, and sends after a failure", async () => {
    send.mockRejectedValueOnce(new Error("pb_secret failure")).mockResolvedValueOnce({ id: "ok" });
    render(<BriefDialog open onOpenChange={noop} visit={{ id: 1, preset: briefPreset("/uslugi/crm-sistema") }} />);
    await answerFromTask();
    expect(screen.getByText("Шаг 6 из 6")).toBeInTheDocument();
    expect(goals("brief_contacts")).toBe(1);
    fireEvent.change(screen.getByLabelText("Имя"), { target: { value: "Андрей" } });
    fireEvent.change(screen.getByLabelText("Почта"), { target: { value: "test@example.ru" } });

    fireEvent.click(screen.getByRole("button", { name: "Назад" }));
    expect(screen.getByRole("button", { name: "Нужна ваша оценка" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Нужна ваша оценка" }));
    await screen.findByRole("heading", { name: "Куда прислать расчёт CRM?" });
    expect(screen.getByLabelText("Имя")).toHaveValue("Андрей");
    expect(screen.getByLabelText("Почта")).toHaveValue("test@example.ru");
    expect(goals("brief_contacts")).toBe(1);
    expect(goals("brief_start")).toBe(1);

    fireEvent.click(screen.getByRole("checkbox"));
    const submit = screen.getByRole("button", { name: "Запросить расчёт CRM" });
    fireEvent.click(submit);
    fireEvent.click(submit);
    await screen.findByRole("alert");
    expect(send).toHaveBeenCalledTimes(1);
    expect(goals("brief_error")).toBe(1);
    expect(goals("brief_submit")).toBe(0);
    expect(screen.queryByText("Заявка отправлена")).toBeNull();
    expect(screen.getByLabelText("Имя")).toHaveValue("Андрей");

    await waitFor(() => expect(screen.getByRole("button", { name: "Запросить расчёт CRM" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Запросить расчёт CRM" }));
    await waitFor(() => expect(goals("brief_submit")).toBe(1));
    expect(screen.getAllByText("Заявка отправлена").length).toBeGreaterThan(0);
    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[1]?.[0].data.brief).toContain("Продукт: CRM");
    // Goals carry a name only: no answers, contacts or error text.
    for (const call of reachGoal.mock.calls) expect(call).toHaveLength(1);
  });

  it("explains an invalid mail or phone after the field is left", async () => {
    render(<BriefDialog open onOpenChange={noop} visit={{ id: 1, preset: briefPreset("/uslugi/crm-sistema") }} />);
    await answerFromTask();
    const mail = screen.getByLabelText("Почта");
    fireEvent.change(mail, { target: { value: "test@" } });
    fireEvent.blur(mail);
    expect(screen.getByText(/Проверьте почту/)).toBeInTheDocument();
    const phone = screen.getByLabelText(/Телефон/);
    fireEvent.change(phone, { target: { value: "8999" } });
    expect(phone).toHaveValue("+7 (999");
    fireEvent.blur(phone);
    expect(screen.getByText(/Введите номер полностью/)).toBeInTheDocument();
    fireEvent.change(phone, { target: { value: "+7 999 123 45 67" } });
    expect(phone).toHaveValue("+7 (999) 123 45 67");
    expect(screen.queryByText(/Введите номер полностью/)).toBeNull();
  });
});

function Page() {
  const open = useOpenBrief();
  return <><button>Другая кнопка</button><button onClick={open}>Запросить расчёт CRM</button></>;
}

describe("brief opener", () => {
  it("counts one opening, applies the page service and returns focus to the button after Escape", async () => {
    window.history.replaceState(null, "", "/uslugi/crm-sistema?utm_source=pb_test");
    render(<BriefProvider><Page /></BriefProvider>);
    const opener = screen.getByRole("button", { name: "Запросить расчёт CRM" });
    fireEvent.click(opener);
    await screen.findByText("Вы выбрали CRM-систему", undefined, { timeout: 5000 });
    expect(goals("brief_open")).toBe(1);
    fireEvent.click(screen.getByRole("button", { name: "Наладить работу отдела продаж" }));
    await screen.findByRole("heading", { name: "Как вы сейчас работаете с клиентами и заказами?" });
    expect(goals("brief_open")).toBe(1);
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(opener));
    fireEvent.click(opener);
    await screen.findByRole("heading", { name: "Как вы сейчас работаете с клиентами и заказами?" });
    expect(goals("brief_open")).toBe(2);
  });
});

describe("CRM draft", () => {
  const crm = briefPreset("/uslugi/crm-sistema");
  const store = briefPreset("/uslugi/internet-magazin");
  const visit = (id: number, preset = crm, open = true) =>
    <BriefDialog open={open} onOpenChange={noop} visit={{ id, preset }} />;
  const button = (name: string) => screen.getByRole("button", { name });

  it("restores CRM contacts without consent and clears them in both directions between CRM and the shop", async () => {
    const view = render(visit(1));
    expect(screen.getByRole("dialog")).toHaveAttribute("data-web-brief", "auto");
    await answerFromTask();
    expect(screen.getByText(/предложим состав первой версии/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Имя"), { target: { value: "Тест" } });
    fireEvent.change(screen.getByLabelText("Почта"), { target: { value: "crm@example.invalid" } });
    fireEvent.click(screen.getByRole("checkbox"));
    expect(button("Запросить расчёт CRM")).toBeEnabled();
    view.rerender(visit(1, crm, false));
    view.rerender(visit(2));
    expect(screen.getByLabelText("Почта")).toHaveValue("crm@example.invalid");
    expect(screen.getByRole("checkbox")).not.toBeChecked();
    expect(button("Запросить расчёт CRM")).toBeDisabled();
    view.rerender(visit(3, store));
    await pick("Запустить интернет-магазин", "Что продаёте и сколько товаров в каталоге?");
    fireEvent.click(button("Далее"));
    expect(button("Начинаем с нуля")).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(button("Фотографии товаров"));
    fireEvent.click(button("Далее"));
    await pick("Как можно скорее", "Бюджет уже определён?");
    await pick("Нужна ваша оценка", "Обсудим вашу задачу.");
    expect(screen.getByLabelText("Почта")).toHaveValue("");
    fireEvent.change(screen.getByLabelText("Почта"), { target: { value: "shop@example.invalid" } });
    view.rerender(visit(4));
    await answerFromTask();
    expect(screen.getByLabelText("Почта")).toHaveValue("");
    expect(send).not.toHaveBeenCalled();
  });

  it("uses the CRM-specific contact screen after choosing CRM from the general brief", async () => {
    render(visit(1, null));
    await pick("CRM", "Что хотите наладить в первую очередь?");
    await answerFromTask();
    expect(screen.getByText("Шаг 7 из 7")).toBeInTheDocument();
    expect(button("Запросить расчёт CRM")).toBeDisabled();
    expect(send).not.toHaveBeenCalled();
  });
});
