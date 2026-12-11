export type VoxFact = { k: string; v: string };
export type VoxMetric = { v: string; k: string };
export type VoxRow = { k: string; before: string; after: string };
export type VoxFaq = { q: string; a: string };

export const VOX_SITE = "https://voxmiss.ru/";
export const VOX_INSTAGRAM = "https://www.instagram.com/vox_alisalanskaja/";

// Owner-given numbers: sales grew 30% over the Instagram volume, the store went live in 2-3 weeks.
export const VOX_TERM = "2-3 недели";
export const VOX_SALES_GROWTH = "+30%";
export const VOX_CATALOG_SIZE = "163";
export const VOX_SHOP_PRICE = "от 40 000 ₽";

export const VOX_FACTS: VoxFact[] = [
  { k: "Клиент", v: "VOX, бренд женской одежды" },
  { k: "Тип проекта", v: "Интернет-магазин" },
  { k: "Что делали", v: "Дизайн, разработка с нуля, каталог и карточки" },
  { k: "Сайт", v: "voxmiss.ru" },
];

export const VOX_METRICS: VoxMetric[] = [
  { v: VOX_SALES_GROWTH, k: "к объёму продаж, что были в Instagram" },
  { v: VOX_TERM, k: "от брифа до запуска магазина" },
  { v: VOX_CATALOG_SIZE, k: "товара в каталоге на запуске" },
];

export const VOX_BEFORE_AFTER: VoxRow[] = [
  { k: "Канал продаж", before: "Только Instagram", after: "Свой магазин, Instagram остаётся витриной" },
  { k: "Путь к покупке", before: "Вопросы в директ и ожидание ответа", after: "Каталог, карточка и заказ без переписки" },
  { k: "Ассортимент", before: "Товары в постах ленты", after: "163 товара с категориями, фильтрами и сортировкой" },
  { k: "Цена и наличие", before: "Спрашивали в директ", after: "Видны сразу в карточке товара" },
  { k: "Объём продаж", before: "Как в Instagram", after: "На 30% выше прежнего" },
];

export const VOX_FAQ: VoxFaq[] = [
  { q: "Сколько стоит интернет-магазин одежды?", a: `Магазин одежды обходится ${VOX_SHOP_PRICE}. Итог зависит от числа разделов, количества товаров и того, нужны ли подбор по цвету и размеру, новинки и скидки отдельными лентами.` },
  { q: "За какой срок запускаете магазин?", a: `VOX мы собрали за ${VOX_TERM}. Срок почти всегда упирается в готовность материалов: фото, описания составов и размерные сетки. Если они есть, магазин выходит быстро.` },
  { q: "Instagram нужно закрывать?", a: "Нет. Instagram остаётся витриной бренда и приводит людей в магазин. Магазин снимает то, что держалось на переписке: цену, наличие, размер и оформление заказа." },
  { q: "Что если товаров много?", a: `Тогда их раскладывают по категориям и дают фильтры. В VOX ${VOX_CATALOG_SIZE} товара: платья делятся на мини, миди и макси, отдельно идут корсеты, юбки, жакеты, блузы, костюмы, верхняя одежда и аксессуары. Внутри категории работают новинки и скидки.` },
  { q: "Подойдёт такому бренду, как VOX?", a: "Да, если у бренда есть своё производство и вещи с составом и уходом. В карточке это видно: фото с разных ракурсов, артикул, цвета, размеры, состав и правила ухода. Покупателю не нужно ничего спрашивать." },
];
