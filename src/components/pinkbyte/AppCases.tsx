import { useState } from "react";
import { Link } from "@tanstack/react-router";
import * as Tabs from "@radix-ui/react-tabs";
import { ZoomIn } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { pic } from "@/lib/responsive";
import garage from "@/assets/aquarius/aquarius-rustore-1.webp.asset.json";
import visit from "@/assets/aquarius/aquarius-rustore-2.webp.asset.json";
import points from "@/assets/aquarius/aquarius-rustore-3.webp.asset.json";
import booking from "@/assets/app-booking-panels.webp.asset.json";
import { APP_STORE_URL } from "./app-data";
import { btn } from "./primitives";
import "./app-cases.css";

const projects = [
  {
    id: "aquarius",
    name: "Aquarius",
    title: "Приложение для автомойки",
    text: "Данные автомобиля сохраняются в «Гараже». Водитель выбирает услуги и время, оплачивает мойку через СБП. Администратор видит запись в общем расписании боксов.",
    path: "/portfolio/aquarius",
    store: "RuStore",
    url: "https://www.rustore.ru/catalog/app/ru.aquariuswash.app",
    shots: [
      { image: garage.url, caption: "Мой автомобиль" },
      { image: visit.url, caption: "Запись и оплата" },
      { image: points.url, caption: "История бонусов" },
    ],
  },
  {
    id: "booking",
    name: "Моя Бронь",
    title: "Бронирование отелей",
    text: "До поездки три дня. Хочется жить ближе к центру, с завтраком и в пределах бюджета. В «Моей Брони» можно отобрать подходящие отели, посмотреть фотографии и отзывы, оплатить номер картой или через СБП.",
    path: "/portfolio/moya-bron",
    store: "App Store",
    url: APP_STORE_URL,
    shots: [
      { image: booking.url, caption: "Поиск отеля" },
      { image: booking.url, caption: "Карточка отеля" },
      { image: booking.url, caption: "Бронирование и оплата" },
    ],
  },
] as const;

type Project = (typeof projects)[number];

function Screens({ project }: { project: Project }) {
  const isBooking = project.id === "booking";
  return (
    <ul className="pb-app-shots" aria-label={`Экраны приложения ${project.name}`}>
      {project.shots.map(({ image, caption }, index) => {
        // Each existing store creative contains a phone. The hotel image contains all three.
        const screen = (large: boolean) => (
          <span className="pb-app-crop" data-project={project.id}>
            <img
              {...pic(
                image,
                isBooking
                  ? large
                    ? "min(275vw, 1480px)"
                    : "min(223vw, 830px)"
                  : large
                    ? "min(154vw, 690px)"
                    : "min(104vw, 404px)",
              )}
              width={isBooking ? 1443 : 1080}
              height={isBooking ? 879 : 1920}
              loading={large ? "eager" : "lazy"}
              decoding="async"
              alt={`${project.name}. ${caption}`}
              style={{ transform: `translateX(-${isBooking ? ((index + 0.5) * 100) / 3 : 50}%)` }}
            />
          </span>
        );
        return (
          <li key={caption}>
            <Dialog>
              <DialogTrigger asChild>
                <button
                  type="button"
                  aria-label={`Увеличить экран «${caption}»`}
                  className="pb-app-zoom"
                >
                  {screen(false)}
                  <span className="flex items-center justify-center gap-2 pt-3 text-sm font-medium">
                    {caption} <ZoomIn aria-hidden className="size-4 shrink-0" />
                  </span>
                </button>
              </DialogTrigger>
              <DialogContent
                className="pb-app-preview"
                aria-describedby={undefined}
                closeLabel="Закрыть просмотр"
              >
                <DialogTitle>{caption}</DialogTitle>
                <div className="pb-app-preview-body">{screen(true)}</div>
              </DialogContent>
            </Dialog>
          </li>
        );
      })}
    </ul>
  );
}

export function AppCases() {
  const [active, setActive] = useState<string>(projects[0].id);
  return (
    <section className="container-pb pt-16 md:pt-20" aria-labelledby="app-case-title">
      <h2
        id="app-case-title"
        className="font-display text-3xl font-extrabold leading-none tracking-[-0.04em] md:text-6xl"
      >
        Приложения, которые мы разработали
      </h2>
      <Tabs.Root value={active} onValueChange={setActive}>
        <Tabs.List
          className="mt-6 flex gap-6 border-b border-border md:mt-8 md:gap-8"
          aria-label="Проекты Pink Byte"
        >
          {projects.map(({ id, name }) => (
            <Tabs.Trigger
              key={id}
              value={id}
              className="cursor-pointer border-b-4 border-transparent py-3 text-base font-semibold text-muted-foreground transition-colors hover:text-foreground data-[state=active]:border-primary data-[state=active]:text-foreground md:text-xl"
            >
              {name}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {projects.map((project) => (
          <Tabs.Content
            key={project.id}
            value={project.id}
            forceMount
            hidden={project.id !== active}
            className="pb-app-case"
          >
            <div>
              <h3 className="font-display text-2xl font-bold leading-tight md:text-4xl">
                {project.title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground md:text-lg">
                {project.text}
              </p>
            </div>
            {project.id === active && <Screens project={project} />}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 max-md:justify-center">
              <Link
                to={project.path}
                preload="intent"
                className={`${btn.paper} border border-foreground/70 px-8 py-4 text-base`}
              >
                Подробнее о проекте
              </Link>
              <a
                href={project.url}
                target="_blank"
                rel="noreferrer"
                className="py-3 font-semibold underline underline-offset-4"
              >
                Смотреть в {project.store}
              </a>
            </div>
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </section>
  );
}
