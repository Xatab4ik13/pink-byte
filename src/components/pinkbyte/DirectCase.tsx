import { ArrowUpRight, ZoomIn } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { pic, SIZES } from "@/lib/responsive";
import automoto from "@/assets/ctx-automoto.webp.asset.json";
import stats from "@/assets/ctx-stats.webp.asset.json";
import { Reveal } from "./primitives";
import "./direct-case.css";

const allChannels = [
  ["Обращений", "1 500+"],
  ["Средняя стоимость обращения", "1 150 ₽"],
  ["Средний чек", "Более 10 000 ₽"],
] as const;

// The Direct report has no dates. Its traffic metrics must stay separate from the two-year totals.
const direct = [
  ["Показов", "581 427"],
  ["Кликов", "5 762"],
  ["Средняя цена клика", "39,92 ₽"],
] as const;

function Metrics({ items }: { items: readonly (readonly [string, string])[] }) {
  return (
    <dl className="pb-direct-metrics mt-5 grid gap-5 md:grid-cols-3">
      {items.map(([label, value]) => (
        <div
          key={label}
          className="flex min-w-0 flex-col gap-1 md:border-l md:border-border md:pl-5 md:first:border-0 md:first:pl-0"
        >
          <dt className="text-sm text-muted-foreground lg:text-base">{label}</dt>
          <dd className="order-first font-display font-extrabold leading-tight tracking-[-0.04em] whitespace-nowrap">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function DirectReport() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="mt-6 block w-full cursor-zoom-in rounded-xl"
          aria-label="Увеличить статистику Яндекс Директа"
        >
          <img
            {...pic(stats.url, SIZES.full)}
            width={1284}
            height={305}
            loading="lazy"
            decoding="async"
            alt="Статистика Яндекс Директа для СТО «Автомото»"
            className="h-auto w-full"
          />
          <span className="flex min-h-11 items-center justify-center gap-2 text-sm font-semibold">
            <ZoomIn aria-hidden size={17} />
            Увеличить статистику
          </span>
        </button>
      </DialogTrigger>
      <DialogContent
        closeLabel="Закрыть просмотр"
        aria-describedby={undefined}
        className="pb-direct-report"
      >
        <DialogTitle className="pr-12 text-base leading-tight">
          Яндекс Директ · СТО «Автомото»
        </DialogTitle>
        <div
          className="overflow-auto overscroll-contain rounded-xl"
          role="region"
          aria-label="Статистика с прокруткой"
          tabIndex={0}
        >
          <img
            {...pic(stats.url, "1284px")}
            width={1284}
            height={305}
            decoding="async"
            alt="Расход 229 991,46 ₽, средняя цена клика 39,92 ₽, 581 427 показов, 5 762 клика, CTR 0,99 %, отказы 19,03 %"
            className="h-auto w-[1284px] max-w-none"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function DirectCase() {
  return (
    <section
      id="case"
      className="container-pb mt-8 scroll-mt-20 border-t border-border pt-8 md:mt-10 md:pt-12 lg:scroll-mt-6"
      aria-labelledby="ctx-case-title"
    >
      <Reveal>
        <h2 id="ctx-case-title" className="pb-app-heading max-w-5xl scroll-mt-24 lg:scroll-mt-8">
          Как мы запускали рекламу для сети автосервисов
        </h2>
      </Reveal>
      <div className="mt-6 grid gap-6 lg:grid-cols-2 lg:items-center lg:gap-8">
        <div className="space-y-4 text-base leading-relaxed text-muted-foreground md:text-lg">
          <p className="text-lg font-bold text-foreground md:text-xl">
            СТО «Автомото» · Санкт-Петербург
          </p>
          <p>
            Когда нужно поменять тормозные колодки, вряд ли захочется ехать через весь Петербург.
            Даже если на другом конце города немного дешевле.
          </p>
          <p>
            Для «Автомото» мы собрали запросы по услугам и настроили рекламу в Яндекс Директе с
            учётом расположения сервисов.
          </p>
          <p>
            Заодно посмотрели, что происходит после перехода по объявлению. Обновили кнопки записи
            на сайте, добавили чат и короткий опрос для предварительного расчёта стоимости ремонта.
          </p>
          <a
            href="https://automotospb.ru/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-1 font-semibold text-foreground underline underline-offset-4"
          >
            Посмотреть сайт автосервиса <ArrowUpRight aria-hidden className="size-5 shrink-0" />
          </a>
        </div>
        <img
          {...pic(automoto.url, SIZES.split)}
          width={1200}
          height={779}
          loading="lazy"
          decoding="async"
          alt="Сайт сети автосервисов «Автомото» в Санкт-Петербурге"
          className="h-auto w-full"
        />
      </div>
      <div className="mt-8 rounded-3xl border border-border p-5 md:p-8">
        <h3 className="font-display text-2xl font-extrabold md:text-3xl">
          Результаты за два года по всем каналам
        </h3>
        <p className="mt-2 text-muted-foreground">Яндекс Директ, Авито и таргетированная реклама</p>
        <Metrics items={allChannels} />
      </div>
      <div className="mt-10 md:mt-14">
        <h3 className="font-display text-2xl font-extrabold md:text-3xl">
          Статистика Яндекс Директа
        </h3>
        <p className="mt-2 text-muted-foreground">
          По данным рекламного кабинета СТО «Автомото». Период в отчёте не указан.
        </p>
        <Metrics items={direct} />
        <p className="mt-5 text-sm text-muted-foreground md:text-base">
          Расход составил 229&nbsp;991,46&nbsp;₽. CTR — 0,99&nbsp;%, доля отказов — 19,03&nbsp;%.
        </p>
        <DirectReport />
      </div>
    </section>
  );
}
