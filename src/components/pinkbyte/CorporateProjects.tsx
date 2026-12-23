import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { pic } from "@/lib/responsive";
import city from "@/assets/slide-citymebel.webp.asset.json";
import chinar from "@/assets/slide-chinar.webp.asset.json";
import nikitsky from "@/assets/slide-nikitsky.webp.asset.json";
import { useOpenBrief } from "./brief-context";
import { btn } from "./primitives";
import "./corporate-projects.css";

const projects = [
  {
    name: "CityMebel",
    question: "«Сколько будет стоить такая кухня?»",
    description:
      "В каждом проекте показываем материалы, размеры, фурнитуру и итоговую стоимость. Покупатель может выбрать подходящий пример и запросить расчёт похожей кухни.",
    path: "/portfolio/citymebel",
    src: city.url,
    alt: "Сайт CityMebel и карточка кухни с ценой на телефоне",
  },
  {
    name: "CHINAR",
    question: "«Кто ведёт занятия по вторникам?»",
    description:
      "Будущие ученики выбирают курс и преподавателя. Те, кто уже занимается, открывают расписание и находят свою группу по номеру.",
    path: "/portfolio/chinar",
    src: chinar.url,
    alt: "Главная страница школы CHINAR и мобильное расписание занятий",
  },
  {
    name: "Никитский, 6",
    question: "«Как показать жилой дом ещё до просмотра квартиры?»",
    description:
      "Собрали информацию о доме, его архитектуре, квартирах и пентхаусах. Для разных вариантов жилья предусмотрели одинаковую структуру, чтобы их было удобно сравнивать.",
    path: "/portfolio/nikitsky-6",
    src: nikitsky.url,
    alt: "Сайт клубного дома «Никитский, 6» с фасадом и интерьером квартиры",
  },
] as const;

export function CorporateProjects() {
  const openBrief = useOpenBrief();
  const mobile = useIsMobile();
  const track = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);

  function go(index: number, focus = false) {
    const rail = track.current;
    const next = (index + projects.length) % projects.length;
    const card = rail?.children[next] as HTMLLIElement | undefined;
    if (!rail || !card) return;
    setCurrent(next);
    if (focus) card.querySelector("a")?.focus({ preventScroll: true });
    rail.scrollTo({ left: card.offsetLeft });
  }

  return (
    <section className="container-pb pt-16 md:pt-24" aria-labelledby="corporate-projects-title">
      <div className="pb-app-heading-row">
        <h2 id="corporate-projects-title" className="pb-app-heading">
          Какие задачи решает сайт компании
        </h2>
        <p>
          Производителю мебели важно показать готовые работы и их стоимость. Языковой школе — помочь
          выбрать курс и преподавателя. Поэтому структуру каждого сайта мы начинаем с вопросов его
          будущих посетителей.
        </p>
      </div>
      <ul
        id="corporate-projects"
        className="pb-corp-projects"
        aria-label="Примеры корпоративных сайтов"
        ref={track}
        onScroll={(event) => {
          const rail = event.currentTarget;
          // A smooth button scroll passes the previous card. Sync only once the rail snaps.
          const step = (rail.children[1] as HTMLElement | undefined)?.offsetLeft;
          if (!step) return;
          const index = Math.round(rail.scrollLeft / step);
          if (projects[index] && Math.abs(rail.scrollLeft - step * index) <= 2) setCurrent(index);
        }}
        onKeyDown={(event) => {
          if (!mobile || event.altKey || event.ctrlKey || event.metaKey) return;
          const moves: Record<string, number> = {
            ArrowLeft: current - 1,
            ArrowRight: current + 1,
            Home: 0,
            End: projects.length - 1,
          };
          const next = moves[event.key];
          if (next === undefined) return;
          event.preventDefault();
          go(next, true);
        }}
      >
        {projects.map((project, index) => (
          <li key={project.path} className="min-w-0">
            <Link
              to={project.path}
              preload="intent"
              className="pb-corp-project"
              aria-labelledby={"corp-project-link-" + index}
              tabIndex={mobile && index !== current ? -1 : 0}
            >
              <img
                {...pic(project.src, "(min-width: 1280px) 384px, (min-width: 768px) 30vw, 92vw")}
                width={1600}
                height={900}
                loading="lazy"
                decoding="async"
                draggable={false}
                alt={project.alt}
                className="h-auto w-full rounded-2xl"
              />
              <h3 className="mt-5 font-display text-xl font-bold leading-tight xl:text-2xl">
                {project.question}
              </h3>
              <p className="mt-3 mb-2 leading-relaxed text-muted-foreground">
                {project.description}
              </p>
              <span
                id={"corp-project-link-" + index}
                className="mt-auto inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4"
              >
                Смотреть {project.name} <ArrowUpRight aria-hidden size={18} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {mobile && (
        <div className="pb-corp-project-nav">
          <button
            type="button"
            aria-label="Предыдущий проект"
            aria-controls="corporate-projects"
            onClick={() => go(current - 1)}
          >
            <ArrowLeft aria-hidden size={20} />
          </button>
          <span aria-live="polite" aria-atomic="true">
            {current + 1} из {projects.length}
            <span className="sr-only">. {projects[current]?.name}</span>
          </span>
          <button
            type="button"
            aria-label="Следующий проект"
            aria-controls="corporate-projects"
            onClick={() => go(current + 1)}
          >
            <ArrowRight aria-hidden size={20} />
          </button>
        </div>
      )}
      <div className="mt-6 flex justify-center md:mt-8">
        <Button
          type="button"
          aria-haspopup="dialog"
          onClick={openBrief}
          className={btn.paper + " pb-corp-action pb-corp-outline"}
        >
          Обсудить мой проект
        </Button>
      </div>
    </section>
  );
}
