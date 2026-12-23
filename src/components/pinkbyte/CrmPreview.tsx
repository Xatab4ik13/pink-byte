import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ZoomIn } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useIsMobile } from "@/hooks/use-mobile";
import { pic, SIZES } from "@/lib/responsive";
import panels from "@/assets/crm-panels.webp.asset.json";
import "./crm-preview.css";

// Each box uses the original 1600 × 730 canvas. The inline views focus on the
// relevant rows. Zoom shows the entire corresponding panel at its native size.
type Box = readonly [x: number, y: number, width: number, height: number];
const overview = {
  title: "Пример интерфейса CRM",
  alt: "Карточка клиента с историей общения, сделка и задачи команды",
  detail: [0, 0, 1600, 730],
  full: [0, 0, 1600, 730],
} as const;
const examples = [
  {
    title: "История клиента",
    text: "Кто общался с клиентом, что обсуждали и какие документы отправили.",
    alt: "История общения с клиентом и отправленная презентация",
    detail: [423, 101, 384, 320],
    full: [43, 34, 777, 670],
  },
  {
    title: "Сделка",
    text: "Сумма, этап продажи, ответственный сотрудник и следующее действие.",
    alt: "Сумма сделки и задача согласовать условия",
    detail: [839, 90, 344, 344],
    full: [824, 35, 734, 415],
  },
  {
    title: "Задачи команды",
    text: "Кому сегодня перезвонить, что согласовать и какие сроки уже прошли.",
    alt: "Список задач на сегодня по клиентам",
    detail: [837, 464, 355, 230],
    full: [824, 453, 734, 252],
  },
] as const;

function Panel({ item }: { item: { title: string; alt: string; detail: Box; full: Box } }) {
  const image = ([x, y, width, height]: Box, zoom: boolean) => (
    <span
      className="pb-crm-crop"
      style={{ aspectRatio: width + " / " + height, width: zoom ? width : "100%" }}
    >
      <img
        {...pic(
          panels.url,
          zoom
            ? "1600px"
            : item === overview
              ? "(max-width: 767px) 1600px, " + SIZES.full
              : "1600px",
        )}
        alt={item.alt}
        width={1600}
        height={730}
        loading={zoom ? "eager" : "lazy"}
        decoding="async"
        style={{
          width: 160000 / width + "%",
          left: (-100 * x) / width + "%",
          top: (-100 * y) / height + "%",
        }}
      />
    </span>
  );
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          className="pb-crm-expand"
          type="button"
          aria-label={`Увеличить экран «${item.title}»`}
        >
          <span className="pb-crm-frame">{image(item.detail, false)}</span>
          <span aria-hidden="true">
            <ZoomIn size={17} />
            Увеличить
          </span>
        </button>
      </DialogTrigger>
      <DialogContent
        closeLabel="Закрыть просмотр"
        aria-describedby={undefined}
        className="pb-crm-viewer"
      >
        <DialogTitle>{item.title}</DialogTitle>
        <div
          className="pb-crm-pan"
          tabIndex={0}
          role="region"
          aria-label="Увеличенное изображение с прокруткой"
          ref={(el) => {
            if (el && item === examples[0]) el.scrollLeft = el.scrollWidth;
          }}
        >
          {image(item.full, true)}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Examples() {
  const mobile = useIsMobile();
  const track = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);
  function go(index: number, focus = false) {
    const rail = track.current;
    const next = (index + examples.length) % examples.length;
    const slide = rail?.children[next] as HTMLLIElement | undefined;
    if (!rail || !slide) return;
    if (focus) slide.querySelector("button")?.focus({ preventScroll: true });
    rail.scrollTo({ left: slide.offsetLeft });
    setCurrent(next);
  }
  return (
    <>
      {!mobile && <Panel item={overview} />}
      <ul
        ref={track}
        className="pb-crm-slides"
        aria-label="Примеры работы в CRM"
        onScroll={(e) => {
          const el = e.currentTarget;
          if (mobile && el.clientWidth)
            setCurrent(
              Math.max(
                0,
                Math.min(examples.length - 1, Math.round(el.scrollLeft / el.clientWidth)),
              ),
            );
        }}
        onKeyDown={(e) => {
          if (!e.currentTarget.contains(e.target as Node)) return;
          if (!mobile || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
          e.preventDefault();
          go(current + (e.key === "ArrowRight" ? 1 : -1), true);
        }}
      >
        {examples.map((item) => (
          <li key={item.title}>
            {mobile && <Panel item={item} />}
            <h3 className="text-lg font-bold md:text-xl">{item.title}</h3>
            <p className="mt-1 text-muted-foreground">{item.text}</p>
          </li>
        ))}
      </ul>
      {mobile && (
        <div className="pb-crm-arrows">
          <button type="button" aria-label="Предыдущий экран CRM" onClick={() => go(current - 1)}>
            <ArrowLeft aria-hidden size={20} />
          </button>
          <span aria-live="polite" aria-atomic="true">
            {current + 1} из {examples.length}
            <span className="sr-only">. {examples[current]?.title}</span>
          </span>
          <button type="button" aria-label="Следующий экран CRM" onClick={() => go(current + 1)}>
            <ArrowRight aria-hidden size={20} />
          </button>
        </div>
      )}
    </>
  );
}

export function CrmPreview() {
  return (
    <section
      className="container-pb pb-crm-preview mt-10 border-t border-border pt-10 md:mt-12"
      aria-labelledby="crm-case-title"
    >
      <div className="pb-app-heading-row">
        <h2 id="crm-case-title" className="pb-app-heading">
          Что происходит с заявкой после первого звонка
        </h2>
        <p>
          Клиент попросил коммерческое предложение и договорился созвониться в четверг. В среду
          менеджер ушёл в отпуск. Коллеге достаточно открыть карточку сделки, чтобы продолжить
          разговор с того же места.
        </p>
      </div>
      <Examples />
    </section>
  );
}
