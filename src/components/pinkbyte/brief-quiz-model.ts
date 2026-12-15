export type QuizAnswer = { selected: string[]; text: string };
export type QuizQuestion = {
  title: string;
  question: string;
  hint: string;
  options: string[];
  multiple?: boolean;
  textOnly?: boolean;
};

export const QUIZ_STEP_COUNT = 6;
const TASKS: Record<string, string[]> = {
  Сайт: ["Получать заявки", "Презентовать компанию", "Продавать онлайн", "Другое"],
  "Интернет-магазин": ["Запустить продажи онлайн", "Обновить действующий магазин", "Автоматизировать продажи", "Другое"],
  Приложение: ["Запустить новый сервис", "Упростить работу клиентов", "Автоматизировать работу команды", "Другое"],
  CRM: ["Управлять клиентами и сделками", "Автоматизировать процессы", "Объединить данные и сервисы", "Другое"],
};

export function getQuizQuestions(answers: QuizAnswer[]): QuizQuestion[] {
  const product = answers[0]?.selected[0] ?? "";
  return [
    { title: "Продукт", question: "Что хотите сделать?", hint: "Если пока не определились, поможем выбрать формат.", options: ["Сайт", "Интернет-магазин", "Приложение", "CRM", "Пока не знаю"] },
    { title: "Задача", question: "Какая основная задача?", hint: "Выберите то, что важнее всего для вашего проекта.", options: TASKS[product] ?? ["Получать заявки", "Продавать онлайн", "Презентовать компанию", "Автоматизировать работу", "Другое"] },
    { title: "Бизнес", question: "Чем занимается ваш бизнес?", hint: "Достаточно пары слов. Например: продаём мебель или открываем кофейню.", options: [], textOnly: true },
    { title: "Материалы", question: "Что уже есть?", hint: "Можно выбрать несколько вариантов.", options: ["Действующий сайт", "Логотип и стиль", "Тексты и фото", "ТЗ", "Начинаем с нуля"], multiple: true },
    { title: "Сроки", question: "Когда хотите запуститься?", hint: "Это ориентир, точные сроки обсудим после оценки задачи.", options: ["Как можно скорее", "В ближайшие месяцы", "Пока изучаю варианты"] },
    { title: "Бюджет", question: "Бюджет уже определён?", hint: "Если нет, оценим задачу и предложим варианты.", options: ["Да, укажу сумму", "Нужна ваша оценка"] },
  ];
}

export function needsQuizText(step: number, answer: QuizAnswer) {
  return step === 2 || answer.selected.includes("Другое") || (step === 5 && answer.selected.includes("Да, укажу сумму"));
}

/** Single-choice steps move on by themselves; «Далее» stays for several options or typed text. */
export function needsQuizNext(question: QuizQuestion, step: number, answer: QuizAnswer) {
  return !!question.multiple || !!question.textOnly || needsQuizText(step, answer);
}

export function canAdvanceQuiz(step: number, answers: QuizAnswer[]) {
  const question = getQuizQuestions(answers)[step];
  const answer = answers[step];
  if (!question || !answer) return false;
  if (!question.textOnly && (!answer.selected.length || answer.selected.some((value) => !question.options.includes(value)))) return false;
  if (!question.multiple && answer.selected.length > 1) return false;
  if (question.multiple && answer.selected.includes("Начинаем с нуля") && answer.selected.length > 1) return false;
  return !needsQuizText(step, answer) || (answer.text.trim().length > 0 && answer.text.trim().length <= 500);
}

export function updateQuizAnswer(answers: QuizAnswer[], step: number, answer: QuizAnswer) {
  const next = [...answers];
  next[step] = answer;
  // Task options depend on the product. Retain independent answers when editing earlier steps.
  if (step === 0 && answers[0]?.selected[0] !== answer.selected[0]) next[1] = { selected: [], text: "" };
  return next;
}

export function selectQuizOption(answer: QuizAnswer, option: string, multiple: boolean) {
  if (!multiple) return { selected: [option], text: "" };
  if (option === "Начинаем с нуля") return { selected: answer.selected.includes(option) ? [] : [option], text: "" };
  const selected = answer.selected.filter((value) => value !== "Начинаем с нуля");
  return { selected: selected.includes(option) ? selected.filter((value) => value !== option) : [...selected, option], text: "" };
}

export function isQuizComplete(answers: QuizAnswer[]) {
  return Array.from({ length: QUIZ_STEP_COUNT }, (_, step) => canAdvanceQuiz(step, answers)).every(Boolean);
}

export function quizSummary(answers: QuizAnswer[]) {
  return getQuizQuestions(answers).map((question, step) => {
    const answer = answers[step];
    const parts = [...(answer?.selected ?? [])];
    if (answer && needsQuizText(step, answer) && answer.text.trim()) parts.push(answer.text.trim());
    return { title: question.title, value: parts.join(" · ") || "Не указано" };
  });
}

export function createQuizBrief(answers: QuizAnswer[]) {
  return ["Заявка на обсуждение проекта", "Pink Byte · ответы на квиз", ...quizSummary(answers).map(({ title, value }) => `${title}: ${value}`)].join("\n\n");
}
