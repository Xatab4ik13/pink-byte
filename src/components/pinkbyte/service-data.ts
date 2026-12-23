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
    text: "Разрабатываем приложения для iOS и Android. Клиент сможет повторить прошлый заказ или перенести запись. Мастер на выезде откроет список задач и добавит фото к отчёту прямо с телефона.",
    features: ["iOS и Android", "UI/UX-дизайн", "Онлайн-оплата", "Push-уведомления", "Интеграции", "Публикация в магазинах"],
    page: "/uslugi/mobilnoe-prilozhenie",
    image: app.url, project: "Мобильное приложение", device: "phone", concept: true,
  },
  {
    id: "webapp", label: "Веб-приложение", keyword: "Разработка веб-приложений",
    title: "Всё работает в браузере.",
    text: "В личный кабинет можно добавить расчёт стоимости, бронирование и оплату. А если сам сервис и есть ваш бизнес, предусмотрим регистрацию, тарифы и доступ по подписке.",
    features: ["Личные кабинеты", "Онлайн-сервисы", "SaaS-платформы", "Базы данных", "API", "Системы бронирования"],
    page: "/uslugi/veb-prilozheniya",
    project: "LUMA", device: "laptop-phone", concept: true,
  },
  {
    id: "shop", label: "Интернет-магазин", keyword: "Разработка интернет-магазинов",
    title: "Как выбирают ваши товары?",
    text: "В магазине обуви пригодится фильтр по размеру, а в магазине плитки — расчёт по площади. Разберёмся, что важно вашим покупателям, и спроектируем каталог, карточки товаров и корзину.",
    features: ["Каталог товаров", "Онлайн-оплата", "Доставка", "Личные кабинеты", "Управление остатками", "Интеграции"],
    page: "/uslugi/internet-magazin",
    image: shop.url, project: "RUSDOORS", source: "https://rusdoors.su/", device: "tablet", concept: false,
  },
  {
    id: "crm", label: "CRM-система", keyword: "Разработка CRM-систем и автоматизация бизнеса",
    title: "Кто что обещал клиенту?",
    text: "Даже если менеджер в отпуске, его коллега увидит, о какой цене договорились с клиентом и когда ему перезвонить. Настроим задачи, напоминания и отчёты по продажам.",
    features: ["Управление продажами", "Автоматизация", "Аналитика", "Задачи", "Права доступа", "Интеграции"],
    page: "/uslugi/crm-sistema",
    image: crm.url, project: "CRM", device: "desktop", concept: true,
  },
  {
    id: "corporate", label: "Корпоративный сайт", keyword: "Разработка корпоративных сайтов",
    title: "Сразу к нужной услуге.",
    text: "У компании может быть десять направлений, а клиенту нужно одно. Поможем ему найти нужную услугу, посмотреть похожие проекты и связаться с вами. Обновлять сайт вы сможете сами.",
    features: ["Структура сайта", "Авторский дизайн", "Копирайтинг", "SEO", "Панель управления", "Подключение CRM"],
    page: "/uslugi/korporativny-sait",
    image: corporate.url, project: "Лазерные системы", source: "https://www.lsystems.ru/", device: "laptop", concept: false,
  },
] as const;

/** Two more directions shown under the tabs, always visible and without a device. */
export const EXTRA_SERVICES = [
  {
    id: "landing", keyword: "Лендинг для бизнеса", linkLabel: "Разработка лендинга под ключ",
    title: "О чём спрашивают до покупки?",
    text: "Наверняка ваши менеджеры уже знают эти вопросы наизусть. Возьмём их за основу страницы, расскажем о продукте, покажем условия и предложим посетителю оставить заявку или записаться на услугу.",
    features: ["Прототипирование", "Копирайтинг", "Индивидуальный дизайн", "Формы заявок", "Аналитика"],
    page: "/uslugi/lending", cta: "Обсудить проект",
  },
  {
    id: "ads", keyword: "Настройка контекстной рекламы", linkLabel: "Подробнее об услуге",
    title: "Где вас ищут клиенты?",
    text: "Если вы работаете только в трёх районах города, с них и начнём. Подберём поисковые запросы, подготовим объявления для Яндекс Директа и настроим аналитику, чтобы вы видели стоимость каждого обращения.",
    features: ["Яндекс Директ", "Поисковые запросы", "География показов", "Объявления", "Яндекс Метрика", "Аналитика"],
    page: "/uslugi/kontekstnaya-reklama", cta: "Обсудить рекламу",
  },
] as const;

export type ServiceId = typeof SERVICES[number]["id"];
export type ServiceDevice = typeof SERVICES[number]["device"];
