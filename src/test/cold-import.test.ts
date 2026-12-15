import { describe, expect, it } from "vitest";
import {
  coldStatusFromFile, excelDate, parseColdSheet, withoutDuplicates, type SheetInput,
} from "@/components/admin/cold-import";

const HEADER = [null, "Организация", "Телефон", "Направление", "Запуск • 2026", "Сайт", "Что видно клиенту",
  "Вопрос для разговора", "Статус", "Перезвонить", "Итог разговора", "Своё приложение", "Адрес в Петербурге",
  "Тип запуска", "Сегмент", "Оценка даты", "Как проверяли открытие", "Источник", "Яндекс Карты", "2ГИС", "Ещё"];

const sheet = (rows: unknown[][], links: Record<string, string> = {}): SheetInput => ({
  name: "Открытия",
  rows: [
    [],
    [null, "Санкт-Петербург   /   Новые точки для обзвона"],
    [null, "Открытия", "14.09 — 14.12.2026"],
    [],
    ["x", "Всего точек", 15],
    HEADER,
    ...rows,
  ],
  link: (row, column) => links[`${row}:${column}`] ?? null,
});

const VOLOGDA = [null, "Вологда", "+7 (911) 832-11-88", "Ресторан", 46367, "Не найден", "Сайта нет", "Где меню?",
  "Новый", null, null, "Не найдено", "Невский пр., 12", "Новый проект", "Рестораны", "Публикация", "Сообщили СМИ",
  "СМИ", "Карточка", "Поиск", "Telegram"];

describe("загрузка холодной базы по шаблону", () => {
  it("находит заголовки не в первой строке и берёт все колонки шаблона", () => {
    const [row] = parseColdSheet(sheet([VOLOGDA], { "6:17": "https://smi.ru/a", "6:18": "https://yandex.ru/maps/1", "6:20": "https://t.me/x" }));
    expect(row).toMatchObject({
      name: "Вологда", phone: "+7 (911) 832-11-88", niche: "Ресторан", launch: "11 декабря", site: "Не найден",
      site_url: null, observation: "Сайта нет", question: "Где меню?", status: "untouched", app: "Не найдено",
      address: "Невский пр., 12", launch_type: "Новый проект", segment: "Рестораны", check_reason: "Публикация",
      check_note: "Сообщили СМИ", region: "Санкт-Петербург", list: "Открытия",
      batch: "Санкт-Петербург · 14.09 — 14.12.2026",
    });
    expect(row?.links).toEqual([
      { label: "СМИ", url: "https://smi.ru/a" },
      { label: "Яндекс Карты", url: "https://yandex.ru/maps/1" },
      { label: "Telegram", url: "https://t.me/x" },
    ]);
  });

  it("пропускает пустые строки и лист без колонки с названием", () => {
    expect(parseColdSheet(sheet([VOLOGDA, [], [null, null, "+7 000"]]))).toHaveLength(1);
    expect(parseColdSheet({ name: "Сводка", rows: [[null, "Статус", "Открытия"], [null, "Новый", 15]], link: () => null })).toEqual([]);
  });

  it("читает простой список с заголовками в первой строке", () => {
    const rows = parseColdSheet({ name: "Лист1", rows: [["Название", "Контакт", "Город"], ["Ромашка", "a@b.ru", "Казань"]], link: () => null }, "база");
    expect(rows[0]).toMatchObject({ name: "Ромашка", contact: "a@b.ru", region: "Казань", batch: "база", status: "untouched" });
  });

  it("переводит статусы файла: встреча и договор остаются интересом, сделка ведётся отдельно", () => {
    expect(coldStatusFromFile("Новый")).toBe("untouched");
    expect(coldStatusFromFile("Нет ответа")).toBe("no_answer");
    expect(coldStatusFromFile("Перезвонить")).toBe("call_later");
    expect(coldStatusFromFile("Отправлено КП")).toBe("kp_sent");
    expect(coldStatusFromFile("Встреча")).toBe("interested");
    expect(coldStatusFromFile("Договор")).toBe("interested");
    expect(coldStatusFromFile("Не подходит")).toBe("not_fit");
    expect(coldStatusFromFile("Не звонить")).toBe("do_not_call");
    expect(coldStatusFromFile(null)).toBe("untouched");
  });

  it("берёт дату перезвона из числа Excel и из записи 20.12.2026", () => {
    expect(excelDate(46367)).toBe("2026-12-11");
    expect(excelDate("20.12.2026")).toBe("2026-12-20");
    expect(excelDate("Декабрь")).toBeNull();
  });

  it("не загружает повторно компанию с тем же названием и телефоном", () => {
    const rows = parseColdSheet(sheet([VOLOGDA, VOLOGDA, [null, "Туман", "+7 (911) 234-65-70"]]));
    const { fresh, skipped } = withoutDuplicates(rows, [{ name: "туман", phone: "8 911 234 65 70" }]);
    expect(fresh.map(row => row.name)).toEqual(["Вологда"]);
    expect(skipped).toBe(2);
  });
});
