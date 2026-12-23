export type QuizAnswer = { selected: string[]; text: string };
export type QuizQuestion = {
  title: string;
  question: string;
  hint: string;
  example?: string;
  options: string[];
  multiple?: boolean;
  textOnly?: boolean;
};

export const QUIZ_STEP_COUNT = 6;
/** Has its own tasks and materials; offered in the general brief and preset on the advertising page. */
export const ADS_PRODUCT = "Контекстная реклама";
export const ADS_SUBMIT = "Запросить расчёт";
const ADS_AMOUNT = "Укажу сумму";
const EXISTING_SITE = "Действующий сайт";
/** One-page site with its own tasks and materials; preset on the landing page. */
export const LANDING_PRODUCT = "Лендинг";
export const LANDING_SUBMIT = "Запросить расчёт лендинга";
const SPECIFIC_DATE = "К определённой дате";
/** Service that runs in the browser; kept apart from the mobile app and CRM, preset on its own page. */
export const WEBAPP_PRODUCT = "Веб-приложение";
export const MOBILE_APP_PRODUCT = "Приложение";
export const CRM_PRODUCT = "CRM";
export const CRM_SUBMIT = "Запросить расчёт CRM";
export const CORPORATE_PRODUCT = "Сайт";
export const CORPORATE_SUBMIT = "Запросить расчёт сайта";
export const SHOP_PRODUCT = "Интернет-магазин";
export const SHOP_SUBMIT = "Получить расчёт интернет-магазина";
const PRODUCTS = [LANDING_PRODUCT, CORPORATE_PRODUCT, SHOP_PRODUCT, WEBAPP_PRODUCT, MOBILE_APP_PRODUCT, CRM_PRODUCT, ADS_PRODUCT, "Пока не знаю"];
const MATERIALS = ["Действующий сайт", "Логотип и стиль", "Тексты и фото", "ТЗ", "Начинаем с нуля"];
const LANDING_MATERIALS = [
  "Логотип и фирменный стиль",
  "Тексты",
  "Фотографии и видео",
  "Готовый дизайн",
  "Примеры понравившихся сайтов",
  "Нужна помощь с текстами или фотографиями",
  "Начинаем с нуля",
];
const WEBAPP_MATERIALS = [
  "Пока есть только идея",
  "Техническое задание",
  "Дизайн или прототип",
  "Действующий сайт",
  "CRM или система учёта",
  "Таблицы с данными",
  "Существующее веб-приложение",
  "API для подключения",
];
const MOBILE_APP_MATERIALS = [
  "Пока есть только идея",
  "Описание функций или техническое задание",
  "Готовый дизайн или прототип",
  "Действующий сайт или интернет-магазин",
  "CRM или другая система учёта",
  "Приложение, которое нужно доработать",
];
/** Options that cannot be combined with the others in the materials question. */
const NOTHING_YET = ["Начинаем с нуля", "Пока есть только идея"];
const ADS_MATERIALS = [EXISTING_SITE, "Кабинет Яндекс Директа", "Яндекс Метрика", "Настроенные цели", "CRM", "Начинаем с нуля"];

const PRODUCT_MATERIALS: Record<string, string[]> = {
  [LANDING_PRODUCT]: LANDING_MATERIALS,
  [CORPORATE_PRODUCT]: [
    "Действующий сайт",
    "Логотип и фирменный стиль",
    "Описания услуг",
    "Тексты",
    "Фотографии",
    "Каталог продукции",
    "Примеры выполненных работ",
    "Техническое задание",
    "Нужна помощь с подготовкой",
  ],
  [CRM_PRODUCT]: [
    "Excel или Google Таблицы",
    "Битрикс24",
    "amoCRM",
    "Другая CRM",
    "1С или МойСклад",
    "Почта и мессенджеры",
    "Сайт и формы заявок",
    "Бумажные журналы",
    "Начинаем с нуля",
  ],
  [SHOP_PRODUCT]: [
    "Фотографии товаров",
    "Описания товаров",
    "Таблица с товарами",
    "Действующий интернет-магазин",
    "1С",
    "МойСклад",
    "CRM",
    "Начинаем с нуля",
  ],
  [WEBAPP_PRODUCT]: WEBAPP_MATERIALS,
  [MOBILE_APP_PRODUCT]: MOBILE_APP_MATERIALS,
  [ADS_PRODUCT]: ADS_MATERIALS,
};

/** submit: text of the final button when the page asks for its own. */
export type BriefPreset = { product: string; label: string; submit?: string };
/** Service pages open the brief with their product already chosen; label completes «Вы выбрали …». */
const PRESETS: Record<string, BriefPreset> = {
  "/uslugi/lending": { product: LANDING_PRODUCT, label: "лендинг", submit: LANDING_SUBMIT },
  "/uslugi/korporativny-sait": { product: CORPORATE_PRODUCT, label: "корпоративный сайт", submit: CORPORATE_SUBMIT },
  "/uslugi/internet-magazin": { product: SHOP_PRODUCT, label: "интернет-магазин", submit: SHOP_SUBMIT },
  "/uslugi/veb-prilozheniya": { product: WEBAPP_PRODUCT, label: "веб-приложение", submit: "Получить расчёт веб-приложения" },
  "/uslugi/crm-sistema": { product: CRM_PRODUCT, label: "CRM-систему", submit: CRM_SUBMIT },
  "/uslugi/mobilnoe-prilozhenie": { product: MOBILE_APP_PRODUCT, label: "мобильное приложение" },
  "/uslugi/kontekstnaya-reklama": { product: ADS_PRODUCT, label: "контекстную рекламу", submit: ADS_SUBMIT },
};

export function briefPreset(pathname: string): BriefPreset | null {
  return PRESETS[pathname.replace(/\/+$/, "")] ?? null;
}

const TASKS: Record<string, string[]> = {
  [LANDING_PRODUCT]: [
    "Оставить заявку",
    "Заказать товар",
    "Записаться на услугу",
    "Зарегистрироваться на мероприятие",
    "Узнать о новом продукте",
    "Пока не знаю",
    "Другое",
  ],
  [WEBAPP_PRODUCT]: [
    "Личный кабинет для клиентов",
    "Сервис записи или бронирования",
    "Систему для сотрудников",
    "Калькулятор или конфигуратор",
    "Онлайн-платформу или SaaS",
    "Доработать существующий сервис",
    "Пока не знаю",
    "Другое",
  ],
  [ADS_PRODUCT]: [
    "Запустить рекламу с нуля",
    "Улучшить действующие кампании",
    "Снизить стоимость обращения",
    "Разобраться, почему нет заявок",
    "Другое",
  ],
  [CORPORATE_PRODUCT]: [
    "Получать заявки на услуги",
    "Показывать продукцию и принимать запросы цен",
    "Представить компанию партнёрам",
    "Показывать выполненные проекты",
    "Обновить существующий сайт",
    "Пока не знаю",
    "Другое",
  ],
  [SHOP_PRODUCT]: [
    "Запустить интернет-магазин",
    "Обновить действующий магазин",
    "Перенести магазин на другую платформу",
    "Связать магазин с 1С или МойСклад",
    "Автоматизировать продажи",
    "Пока не знаю",
    "Другое",
  ],
  [MOBILE_APP_PRODUCT]: ["Запустить новый сервис", "Упростить работу клиентов", "Автоматизировать работу команды", "Другое"],
  [CRM_PRODUCT]: [
    "Создать CRM с нуля",
    "Наладить работу отдела продаж",
    "Собирать заявки из разных каналов",
    "Автоматизировать работу с заказами",
    "Наладить отчётность",
    "Перенести данные из другой CRM",
    "Пока не знаю",
    "Другое",
  ],
};

export function getQuizQuestions(answers: QuizAnswer[]): QuizQuestion[] {
  const product = answers[0]?.selected[0] ?? "";
  const webApp = product === WEBAPP_PRODUCT;
  const shop = product === SHOP_PRODUCT;
  const crm = product === CRM_PRODUCT;
  const corporate = product === CORPORATE_PRODUCT;
  const landing = product === LANDING_PRODUCT;
  const ads = product === ADS_PRODUCT;
  return [
    { title: "Продукт", question: "Что хотите сделать?", hint: "Если пока не определились, поможем выбрать формат.", options: PRODUCTS },
    {
      title: "Задача",
      question: ads ? "С какой задачей вы к нам обращаетесь?"
        : landing ? "Что посетитель должен сделать на странице?"
        : corporate ? "Для чего вам нужен сайт компании?"
        : crm ? "Что хотите наладить в первую очередь?"
        : shop ? "Что хотите сделать?"
        : webApp ? "Что хотите разработать?"
        : "Какая основная задача?",
      hint: ads || landing || corporate || crm || webApp || shop ? "Выберите один вариант." : "Выберите то, что важнее всего для вашего проекта.",
      options: TASKS[product] ?? ["Получать заявки", "Продавать онлайн", "Презентовать компанию", "Автоматизировать работу", "Другое"],
    },
    ads ? {
      title: "Бизнес",
      question: "Что рекламируем и в каких городах?",
      hint: "Например, устанавливаем кухни в Санкт-Петербурге и Ленинградской области.",
      options: [], textOnly: true,
    } : landing ? {
      title: "Бизнес",
      question: "Что вы предлагаете и кому?",
      hint: "Например, устанавливаем кухни на заказ в Санкт-Петербурге. Хотим получать обращения из Яндекс Директа.",
      options: [], textOnly: true,
    } : corporate ? {
      title: "Бизнес",
      question: "Чем занимается компания и кто ваши клиенты?",
      hint: "Например, производим мебель на заказ. Работаем с частными покупателями и дизайнерами. Хотим показывать готовые проекты с ценами.",
      options: [], textOnly: true,
    } : crm ? {
      title: "Бизнес",
      question: "Как вы сейчас работаете с клиентами и заказами?",
      hint: "Расскажите, чем занимаетесь, сколько человек участвует в работе и что хотелось бы упростить.",
      example: "Продаём мебель. Три менеджера принимают заявки, замерщик назначает выезд. Даты сверяем в общем чате.",
      options: [], textOnly: true,
    } : {
      title: "Бизнес", question: shop ? "Что продаёте и сколько товаров в каталоге?" : "Чем занимается ваш бизнес?",
      hint: shop
        ? "Укажите примерное количество товаров. Если уже знаете, добавьте способы оплаты и доставки."
        : webApp
          ? "Например, сдаём фотостудии в аренду, продаём оборудование или организуем доставку."
          : "Достаточно пары слов. Например: продаём мебель или открываем кофейню.",
      options: [], textOnly: true,
    },
    {
      title: "Материалы",
      question: ads ? "Что у вас уже подключено?"
        : landing ? "Какие материалы у вас есть?"
        : corporate ? "Какие материалы уже есть?"
        : crm ? "Где сейчас ведёте клиентов и заказы?"
        : webApp || shop ? "Что у вас уже есть?"
        : "Что уже есть?",
      hint: "Можно выбрать несколько вариантов.", options: PRODUCT_MATERIALS[product] ?? MATERIALS, multiple: true,
    },
    {
      title: "Сроки",
      question: ads ? "Когда хотите начать работу?"
        : landing ? "К какой дате нужна страница?" : corporate ? "Когда хотите запустить сайт?" : "Когда хотите запуститься?",
      hint: "Это ориентир, точные сроки обсудим после оценки задачи.",
      options: landing
        ? ["В ближайшую неделю", "В течение месяца", SPECIFIC_DATE, "Пока изучаю варианты"]
        : corporate
          ? ["Как можно скорее", "В ближайший месяц", "В течение нескольких месяцев", "Пока изучаю варианты"]
          : ["Как можно скорее", "В ближайшие месяцы", "Пока изучаю варианты"],
    },
    ads ? {
      title: "Бюджет",
      question: "Сколько планируете тратить на рекламу в месяц?",
      hint: "Укажите сумму, которую готовы ежемесячно направлять на рекламу в Яндексе. Стоимость нашей работы рассчитаем отдельно.",
      options: [ADS_AMOUNT, "Нужна ваша рекомендация"],
    } : { title: "Бюджет", question: "Бюджет уже определён?", hint: "Если нет, оценим задачу и предложим варианты.", options: ["Да, укажу сумму", "Нужна ваша оценка"] },
  ];
}

export function needsQuizText(step: number, answer: QuizAnswer) {
  return step === 2 || answer.selected.includes("Другое") ||
    (step === 4 && answer.selected.includes(SPECIFIC_DATE)) ||
    (step === 5 && (answer.selected.includes("Да, укажу сумму") || answer.selected.includes(ADS_AMOUNT)));
}

export function hasAdsSiteField(product: string | undefined, step: number, answer: QuizAnswer) {
  return product === ADS_PRODUCT && step === 3 && answer.selected.includes(EXISTING_SITE);
}

/** Keep a public page address only. Query strings and fragments can contain private data. */
function publicSite(raw: string) {
  const value = raw.trim();
  if (!value || value.length > 500 || /[\s\\]/.test(value)) return "";
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : "https://" + value);
    if (url.username || url.password || !url.hostname.includes(".") || url.hostname.includes("..")) return "";
    return value.split(/[?#]/)[0];
  } catch {
    return "";
  }
}

function adsBudget(raw: string) {
  const amount = raw.trim().replace(/\s*₽$/, "");
  if (!/^(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)$/.test(amount)) return "";
  const rubles = Number(amount.replace(/\s/g, ""));
  return Number.isSafeInteger(rubles) && rubles > 0 ? amount + " ₽ в месяц" : "";
}

/** A calendar day in the visitor's time zone, matching the value of an HTML date input. */
export function localQuizDate(now = new Date()) {
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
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
  if (question.multiple && answer.selected.some((value) => NOTHING_YET.includes(value)) && answer.selected.length > 1) return false;
  const product = answers[0]?.selected[0];
  if (hasAdsSiteField(product, step, answer)) return !answer.text.trim() || !!publicSite(answer.text);
  if (product === ADS_PRODUCT && step === 5 && needsQuizText(step, answer)) return !!adsBudget(answer.text);
  if (step === 4 && needsQuizText(step, answer)) {
    const day = answer.text;
    return /^\d{4}-\d{2}-\d{2}$/.test(day) && day >= localQuizDate() &&
      Number.isFinite(Date.parse(day)) && new Date(day).toISOString().slice(0, 10) === day;
  }
  return !needsQuizText(step, answer) || (answer.text.trim().length > 0 && answer.text.trim().length <= 500);
}

export function updateQuizAnswer(answers: QuizAnswer[], step: number, answer: QuizAnswer) {
  const next = [...answers];
  next[step] = answer;
  if (step === 0 && answers[0]?.selected[0] !== answer.selected[0]) {
    // Keep only choices the new service also offers, including the requested launch window.
    const questions = getQuizQuestions(next);
    // A monthly ad spend and a one-off project estimate are different amounts.
    for (const index of [1, 4, 5]) {
      const previous = next[index];
      if (previous && !previous.selected.every((value) => questions[index]?.options.includes(value))) {
        next[index] = { selected: [], text: "" };
      }
    }
    const materials = next[3];
    const offered = questions[3]?.options ?? [];
    if (materials) next[3] = { selected: materials.selected.filter((value) => offered.includes(value)), text: "" };
  }
  return next;
}

/** changedOn: product of the service page on which the visitor pressed «Изменить» and took over the choice. */
export type QuizState = { step: number; answers: QuizAnswer[]; preset: BriefPreset | null; changedOn?: string | null };

/**
 * Reconciles the saved answers with the page the brief is opened from. A service page sets its product and
 * skips the product question; leaving it for a general page drops a product the visitor never chose.
 * A choice the visitor made instead of the page's product stays when the brief reopens on that same page.
 */
export function openQuizWith(state: QuizState, preset: BriefPreset | null): QuizState {
  if (preset) {
    if (!state.preset && state.changedOn === preset.product) return state;
    const same = state.answers[0]?.selected[0] === preset.product;
    const answers = same ? state.answers : updateQuizAnswer(state.answers, 0, { selected: [preset.product], text: "" });
    return { answers, preset, step: same ? Math.max(state.step, 1) : 1, changedOn: null };
  }
  if (!state.preset) return { ...state, preset: null };
  return { answers: updateQuizAnswer(state.answers, 0, { selected: [], text: "" }), preset: null, step: 0, changedOn: null };
}

/** Position for «Шаг N из M»: the contact screen is the last step, a preset product is not a step. */
export function quizProgress(step: number, preset: boolean) {
  const skipped = preset ? 1 : 0;
  return { current: Math.max(1, step + 1 - skipped), total: QUIZ_STEP_COUNT + 1 - skipped };
}

export function selectQuizOption(answer: QuizAnswer, option: string, multiple: boolean) {
  if (!multiple) return answer.selected[0] === option ? answer : { selected: [option], text: "" };
  if (NOTHING_YET.includes(option)) return { selected: answer.selected.includes(option) ? [] : [option], text: "" };
  const others = answer.selected.filter((value) => !NOTHING_YET.includes(value));
  const selected = others.includes(option) ? others.filter((value) => value !== option) : [...others, option];
  return { selected, text: selected.includes(EXISTING_SITE) ? answer.text : "" };
}

export function isQuizComplete(answers: QuizAnswer[]) {
  return Array.from({ length: QUIZ_STEP_COUNT }, (_, step) => canAdvanceQuiz(step, answers)).every(Boolean);
}

export function quizSummary(answers: QuizAnswer[]) {
  const product = answers[0]?.selected[0];
  return getQuizQuestions(answers).map((question, step) => {
    const answer = answers[step];
    const parts = [...(answer?.selected ?? [])];
    if (answer && hasAdsSiteField(product, step, answer)) {
      const site = publicSite(answer.text);
      if (site) parts.push(site);
    } else if (product === ADS_PRODUCT && step === 5 && answer?.selected.includes(ADS_AMOUNT)) {
      parts[0] = adsBudget(answer.text);
    } else if (answer && needsQuizText(step, answer) && answer.text.trim()) {
      parts.push(step === 4 ? answer.text.split("-").reverse().join(".") : answer.text.trim());
    }
    return { title: question.title, value: parts.join(" · ") || "Не указано" };
  });
}

export function createQuizBrief(answers: QuizAnswer[]) {
  return ["Заявка на обсуждение проекта", "Pink Byte · ответы на квиз", ...quizSummary(answers).map(({ title, value }) => `${title}: ${value}`)].join("\n\n");
}
