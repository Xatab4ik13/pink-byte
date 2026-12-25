import { createFileRoute, Link } from "@tanstack/react-router";
import { pageUrl, shareImage, creativeWorkLd, breadcrumbsLd } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/pinkbyte/Hero";
import { Contact, Footer } from "@/components/pinkbyte/Closing";
import { Reveal, btn } from "@/components/pinkbyte/primitives";
import { useOpenBrief } from "@/components/pinkbyte/brief-context";
import home from "@/assets/chinar-home.webp.asset.json";
import about from "@/assets/chinar-about.webp.asset.json";
import prices from "@/assets/chinar-prices.webp.asset.json";
import schedule from "@/assets/chinar-schedule.webp.asset.json";
import reviews from "@/assets/chinar-reviews.webp.asset.json";
import mHome from "@/assets/chinar-mobile-home.webp.asset.json";
import mSchedule from "@/assets/chinar-mobile-schedule.webp.asset.json";
import { pic, SIZES } from "@/lib/responsive";

const TITLE = "Сайт центра китайского языка CHINAR с расписанием | Pink Byte";
const DESC =
  "Как мы сделали сайт CHINAR. Здесь можно сравнить курсы китайского языка, записаться на занятия и найти расписание по преподавателю или номеру группы.";

export const Route = createFileRoute("/portfolio_/chinar")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "article" },
      { property: "og:url", content: pageUrl("/portfolio/chinar") },
      ...shareImage("/portfolio/chinar"),
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: pageUrl("/portfolio/chinar") }],
    scripts: [
      creativeWorkLd({ name: "CHINAR", description: DESC, path: "/portfolio/chinar" }),
      breadcrumbsLd([["Портфолио", "/portfolio"], ["CHINAR", "/portfolio/chinar"]]),
    ],
  }),
  component: ChinarCase,
});

const FACTS = [
  { k: "Клиент", v: "CHINAR, центр китайского языка" },
  { k: "Тип проекта", v: "Корпоративный сайт" },
  { k: "Что делали", v: "Дизайн, вёрстка, расписание, адаптив" },
  { k: "Сайт", v: "onlinechinar.ru" },
];

const Shot = ({ src, alt, w, h }: { src: string; alt: string; w: number; h: number }) => (
  <img {...pic(src, w < 800 ? SIZES.pair : SIZES.full)} alt={alt} width={w} height={h} loading="lazy" decoding="async" className="h-auto w-full rounded-2xl border border-border shadow-[0_24px_60px_-30px_color-mix(in_oklab,var(--ink)_45%,transparent)]" />
);

function ChinarCase() {
  const openBrief = useOpenBrief();
  return <>
    <Header tone="light" />
    <main>
      <article>
        <header className="container-pb pt-8 md:pt-10">
          <Link to="/portfolio" preload="intent" className="pb-tap text-sm font-semibold text-muted-foreground underline underline-offset-4">Все проекты</Link>
          <h1 className="pb-service-title mt-4 font-display font-extrabold">CHINAR</h1>
          <p className="mt-4 max-w-3xl text-2xl font-semibold leading-tight md:text-4xl">Сайт центра китайского языка для тех, кто выбирает первый курс, и тех, кто просто хочет проверить, во сколько сегодня урок.</p>
          <dl className="mt-8 grid gap-4 border-y border-border py-6 sm:grid-cols-2 lg:grid-cols-4">
            {FACTS.map((f) => <div key={f.k}><dt className="text-sm text-muted-foreground">{f.k}</dt><dd className="mt-1 font-semibold">{f.v}</dd></div>)}
          </dl>
          <figure className="mt-10"><Shot src={home.url} w={1440} h={900} alt="Главная страница сайта центра китайского языка CHINAR" /></figure>
        </header>

        <section className="container-pb mt-16 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
          <h2 className="font-display text-3xl font-extrabold md:text-5xl">Задача</h2>
          <div className="space-y-4 text-lg leading-relaxed text-muted-foreground">
            <p>Школе нужен был свой канал продаж. Мы собрали на сайте программы, цены и карточки преподавателей, а в шапку вынесли кнопку «Записаться».</p>
            <p>Там же разместили ссылку «Расписание». Ученик, который уже ходит на занятия, открывает календарь и находит свою группу по номеру.</p>
          </div>
        </section>

        <section className="container-pb mt-16">
          <Reveal><Shot src={about.url} w={1440} h={780} alt="Блок о центре CHINAR: коммуникативный метод, опытные педагоги, гибкое расписание, культура Китая" /></Reveal>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
            <h2 className="font-display text-3xl font-extrabold md:text-5xl">Характер вместо шаблона</h2>
            <p className="text-lg leading-relaxed text-muted-foreground">Визуальный язык собрали вокруг красного и тёплого персикового, крупной типографики и иероглифов на фоне. Появился и маскот: тигрёнок, который встречает в расписании и делает сайт дружелюбнее для детей и родителей. Блок о центре коротко объясняет главное: говорите с первого урока, занимаетесь в удобное время, изучаете не только слова, но и культуру Китая.</p>
          </div>
        </section>

        <section className="container-pb mt-16">
          <Reveal><Shot src={schedule.url} w={1440} h={900} alt="Расписание групповых занятий CHINAR по дням с поиском по номеру группы и выбором преподавателя" /></Reveal>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
            <h2 className="font-display text-3xl font-extrabold md:text-5xl">Когда ведёт занятия этот преподаватель?</h2>
            <p className="text-lg leading-relaxed text-muted-foreground">Если вы можете заниматься только после работы, из карточки преподавателя сразу переходите в его расписание. Там видно, ведёт ли он вечерние группы вашего уровня. Если время не подходит, в общем расписании можно посмотреть, кто ещё ведёт занятия по вечерам.</p>
          </div>
        </section>

        <section className="container-pb mt-16">
          <Reveal><Shot src={prices.url} w={1440} h={780} alt="Тарифы CHINAR: HSK1 за 3 месяца, HSK2 за 4 месяца и индивидуальный китайский онлайн" /></Reveal>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
            <h2 className="font-display text-3xl font-extrabold md:text-5xl">Что входит в стоимость курса</h2>
            <div className="space-y-4 text-lg leading-relaxed text-muted-foreground">
              <p>Курс HSK 1 включает 12 занятий за три месяца. На курсе HSK 2 ученики за четыре месяца проходят 16 уроков. В обеих группах занятие длится полтора часа.</p>
              <p>Мы поставили групповые курсы и индивидуальные занятия рядом. Цену, размер группы и условия обучения можно сравнить на одной странице и тут же выбрать тариф.</p>
            </div>
          </div>
        </section>

        <section className="container-pb mt-16 grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="font-display text-3xl font-extrabold md:text-5xl">Свою группу проще найти по номеру</h2>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">На телефоне мы поставили поиск по номеру группы над календарём. Сегодняшний день выделили красным. Если нужно свериться с планами на следующую неделю, даты можно листать пальцем.</p>
            <h2 className="mt-12 font-display text-3xl font-extrabold md:text-5xl">Преподаватели и отзывы</h2>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">Каждый педагог представлен отдельной карточкой: уровень языка, специализация, где учился, и пара слов от себя. Ниже собраны истории учеников. Ещё до записи понятно, к кому идёшь и чего ждать от занятий.</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Shot src={mHome.url} w={600} h={1298} alt="Мобильная версия главной страницы CHINAR" />
            <Shot src={mSchedule.url} w={600} h={1298} alt="Мобильное расписание занятий CHINAR" />
          </div>
        </section>

        <section className="container-pb mt-16">
          <Reveal><Shot src={reviews.url} w={1440} h={780} alt="Отзывы учеников центра китайского языка CHINAR" /></Reveal>
        </section>

        <section className="container-pb mt-16 flex flex-col items-start gap-6 border-t border-border pt-10 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="text-2xl font-semibold leading-tight">Нужен сайт для вашей школы?</p>
            <p className="mt-3 text-base text-muted-foreground">Покажите программу курса и расписание одной группы. Предложим, как связать их с записью на <Link to="/uslugi/korporativny-sait" preload="intent" className="pb-tap font-semibold text-foreground underline underline-offset-4">сайте школы</Link>. Если в планах личный кабинет, где ученики смогут сами переносить занятия, отдельно обсудим <Link to="/uslugi/veb-prilozheniya" preload="intent" className="font-semibold text-foreground underline underline-offset-4">веб-приложение</Link>.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={(event) => openBrief(event, "/uslugi/korporativny-sait")} className={`${btn.lime} h-auto px-10 py-4`}>Получить расчёт сайта</Button>
            <Button asChild variant="outline" className="h-auto rounded-full px-8 py-4 font-semibold">
              <a href="https://onlinechinar.ru/" target="_blank" rel="noreferrer">Смотреть сайт</a>
            </Button>
          </div>
        </section>
      </article>
      <div className="mt-16"><Contact /></div>
    </main>
    <Footer />
  </>;
}
