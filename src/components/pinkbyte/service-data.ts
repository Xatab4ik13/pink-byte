import shop from "@/assets/service-rusdoors.webp.asset.json";
import corporate from "@/assets/service-lsystems.webp.asset.json";
import crm from "@/assets/service-crm.webp.asset.json";
import app from "@/assets/service-app.webp.asset.json";

/**
 * Tabs of the home services block, in display order; the first one is shown on load.
 * `id` ties a tab to its device render, `page` is both the service link and the brief context,
 * so a tab can never link to one service and open the brief for another.
 */
export const SERVICES = [
  {
    id: "app", label: "Мобильное приложение", keyword: "Разработка мобильных приложений",
    title: "Для клиентов и сотрудников.",
    text: "Клиенты могут оформлять заказы, записываться на услуги и тратить бонусы. Сотрудники — получать задания и отправлять отчёты с фото. Берём на себя дизайн, разработку и публикацию приложений для iOS и Android.",
    features: ["iOS и Android", "UI/UX-дизайн", "Онлайн-оплата", "Push-уведомления", "Геолокация", "Интеграции"],
    page: "/uslugi/mobilnoe-prilozhenie",
    image: app.url, project: "Мобильное приложение", device: "phone", concept: true,
  },
  {
    id: "webapp", label: "Веб-приложение", keyword: "Разработка веб-приложений",
    title: "Всё работает в браузере.",
    text: "Это может быть личный кабинет, калькулятор, сервис бронирования или платформа по подписке. Продумываем, что видит клиент, что может изменить сотрудник и чем управляет администратор.",
    features: ["Личные кабинеты", "Онлайн-сервисы", "SaaS-платформы", "Базы данных", "API", "Системы бронирования"],
    page: "/uslugi/veb-prilozheniya",
    project: "LUMA", device: "laptop-phone", concept: true,
  },
  {
    id: "shop", label: "Интернет-магазин", keyword: "Разработка интернет-магазинов",
    title: "От выбора товара до оплаты.",
    text: "Подберём фильтры под ваш ассортимент, добавим сравнение товаров, подключим оплату и доставку. Цены и остатки можно будет менять в панели управления или загружать из учётной системы.",
    features: ["Каталог товаров", "Онлайн-оплата", "Доставка", "Личные кабинеты", "Программы лояльности", "Интеграции"],
    page: "/uslugi/internet-magazin",
    image: shop.url, project: "RUSDOORS", source: "https://rusdoors.su/", device: "tablet", concept: false,
  },
  {
    id: "crm", label: "CRM-система", keyword: "Разработка CRM-систем и автоматизация бизнеса",
    title: "Кто что обещал клиенту?",
    text: "Автоматизируем распределение заявок и напоминания. Менеджер видит историю договорённостей и свои задачи на день. Руководитель — сколько сделок дошло до оплаты и где застряли остальные.",
    features: ["Управление продажами", "Автоматизация", "Аналитика", "Задачи", "Права доступа", "Интеграции"],
    page: "/uslugi/crm-sistema",
    image: crm.url, project: "CRM", device: "desktop", concept: true,
  },
  {
    id: "corporate", label: "Корпоративный сайт", keyword: "Разработка корпоративных сайтов",
    title: "Сразу к нужной услуге.",
    text: "У компании может быть десять направлений. Клиенту обычно нужно одно. Поможем его найти, покажем подходящие проекты и объясним условия работы. Обновлять услуги и портфолио вы сможете сами.",
    features: ["Структура сайта", "Авторский дизайн", "Копирайтинг", "SEO", "Панель управления", "Подключение CRM"],
    page: "/uslugi/korporativny-sait",
    image: corporate.url, project: "Лазерные системы", source: "https://www.lsystems.ru/", device: "laptop", concept: false,
  },
] as const;

/** Two more directions shown under the tabs, always visible and without a device. */
export const EXTRA_SERVICES = [
  {
    id: "landing", keyword: "Разработка лендингов под ключ",
    title: "Одно предложение. Одна страница.",
    text: "Запускаете новую услугу, продукт или рекламную кампанию? Продумав структуру и тексты, соберём страницу, которая объяснит предложение, ответит на вопросы и поможет оставить заявку.",
    features: ["Прототипирование", "Копирайтинг", "Индивидуальный дизайн", "Формы заявок", "Аналитика"],
    page: "/uslugi/lending", cta: "Обсудить проект",
  },
  {
    id: "ads", keyword: "Настройка контекстной рекламы",
    title: "Вас уже ищут.",
    text: "Подберём поисковые запросы, определим географию показов и подготовим объявления в Яндекс Директе. Настроим аналитику, чтобы вы видели, какие объявления приводят обращения и сколько они стоят.",
    features: ["Яндекс Директ", "Поисковая реклама", "РСЯ", "Ретаргетинг", "Яндекс Метрика", "Аналитика"],
    page: "/uslugi/kontekstnaya-reklama", cta: "Обсудить рекламу",
  },
] as const;

export type ServiceId = typeof SERVICES[number]["id"];
export type ServiceDevice = typeof SERVICES[number]["device"];
