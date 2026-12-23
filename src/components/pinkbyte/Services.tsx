import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Reveal, btn } from "./primitives";
import { useOpenBrief } from "./brief-context";
import { EXTRA_SERVICES, SERVICES, type ServiceId } from "./service-data";
import { pic } from "@/lib/responsive";
import tablet from "@/assets/service-tablet-ipad.webp.asset.json";
import macbook from "@/assets/macbook-lsystems.webp.asset.json";
import monitor from "@/assets/service-crm-monitor.webp.asset.json";
import phone from "@/assets/service-app-iphone.webp.asset.json";
import luma from "@/assets/webapp-hero-luma.webp.asset.json";

const WIDE = "(min-width: 1500px) 800px, (min-width: 901px) 55vw, (min-width: 641px) 560px, 92vw";
/** Renders by service id, never by position: reordering the tabs cannot hand a service another device. */
const DEVICES: Record<ServiceId, { src: string; width: number; height: number; cls: string; sizes: string }> = {
  app: { src: phone.url, width: 768, height: 1152, cls: "pb-service-phone", sizes: "(min-width: 1200px) 340px, (min-width: 901px) 28vw, (min-width: 481px) 250px, 200px" },
  // The same file and copies as on the web application page, nothing new to download or keep.
  webapp: { src: luma.url, width: 1536, height: 1024, cls: "pb-service-duo", sizes: WIDE },
  shop: { src: tablet.url, width: 1280, height: 879, cls: "", sizes: WIDE },
  crm: { src: monitor.url, width: 1280, height: 853, cls: "pb-service-monitor", sizes: WIDE },
  corporate: { src: macbook.url, width: 1280, height: 879, cls: "", sizes: WIDE },
};
const DEVICE_NAMES = { tablet: "Планшет", laptop: "Ноутбук", desktop: "Монитор", phone: "Смартфон", "laptop-phone": "Ноутбук и смартфон" } as const;

/** Possible scope, agreed per project: plain text, not controls. */
function Features({ items, className }: { items: readonly string[]; className?: string }) {
  return (
    <ul className={cn("pb-service-features", className)}>
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}

export function Services() {
  const [active, setActive] = useState(0);
  // The first device loads as the section comes near; the others follow in the background
  // or as soon as the visitor reaches for the tabs.
  const [ready, setReady] = useState(false);
  const layers = useRef<Array<HTMLDivElement | null>>([]);
  const current = useRef(0);
  const requested = useRef(0);
  const running = useRef(false);
  const mounted = useRef(true);
  const openBrief = useOpenBrief();
  const tab = SERVICES[active] ?? SERVICES[0];

  useEffect(() => {
    // Decode the renders before the first switch, not during its frames.
    layers.current.forEach((layer) => {
      const image = layer?.querySelector("img");
      if (image?.getAttribute("src")) void image.decode().catch(() => undefined);
    });
  }, [ready]);

  useEffect(() => {
    if (ready) return;
    const first = layers.current[0]?.querySelector("img");
    if (!first) return;
    let idle = 0;
    let timer = 0;
    const prepare = () => {
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(() => setReady(true), { timeout: 3000 });
      else timer = window.setTimeout(() => setReady(true), 1200);
    };
    // After the visible device has arrived and the page itself has finished loading.
    const afterPage = () => {
      if (document.readyState === "complete") prepare();
      else window.addEventListener("load", prepare, { once: true });
    };
    const afterFirst = () => {
      if (first.complete && first.naturalWidth > 0) afterPage();
      else first.addEventListener("load", afterPage, { once: true });
    };
    // Only once the visitor is about to see the block: a page that is never scrolled fetches one device.
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer?.disconnect();
      afterFirst();
    }, { rootMargin: "300px 0px" });
    const block = first.closest("section");
    if (observer && block) observer.observe(block);
    else afterFirst();
    return () => {
      observer?.disconnect();
      first.removeEventListener("load", afterPage);
      window.removeEventListener("load", prepare);
      if (idle) window.cancelIdleCallback(idle);
      if (timer) window.clearTimeout(timer);
    };
  }, [ready]);

  useEffect(() => {
    mounted.current = true;
    const deviceLayers = layers.current;
    return () => {
      mounted.current = false;
      deviceLayers.forEach((layer) => {
        layer?.querySelector(".pb-device-motion")?.getAnimations().forEach((animation) => animation.cancel());
      });
    };
  }, []);

  const go = async (i: number) => {
    requested.current = i;
    // Tabs, copy and the service link follow the choice at once; only the device waits for its animation.
    setActive(i);
    // The chosen device needs its picture now, before the animation waits for it.
    if (!ready) flushSync(() => setReady(true));
    if (running.current || i === current.current) return;
    running.current = true;
    try {
      // Finish one movement, then take only the latest choice. Never restart
      // large layers midway through their transition on every click.
      while (mounted.current && requested.current !== current.current) {
        const next = requested.current;
        const incoming = layers.current[next];
        const outgoing = layers.current[current.current];
        const enter = incoming?.querySelector<HTMLElement>(".pb-device-motion");
        const exit = outgoing?.querySelector<HTMLElement>(".pb-device-motion");
        if (!incoming || !outgoing || !enter || !exit) break;
        await incoming.querySelector("img")?.decode().catch(() => undefined);
        if (!mounted.current) break;
        if (requested.current !== next) continue;
        const direction = next > current.current ? 1 : -1;
        const distance = window.matchMedia("(max-width: 900px)").matches ? 14 : 90;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        // All layers stay painted on their own GPU layers (opacity 0 when idle),
        // so a switch never triggers layout, decode or shadow rasterization.
        const options = { duration: reduced ? 0 : 650, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "both" as const };
        const entering = enter.animate([
          { transform: `translate3d(${direction * distance}px, 0, 0) scale(.94)`, opacity: 0 },
          { transform: "translate3d(0, 0, 0) scale(1)", opacity: 1 },
        ], options);
        const leaving = exit.animate([
          { transform: "translate3d(0, 0, 0) scale(1)", opacity: 1 },
          { transform: `translate3d(${-direction * distance}px, 0, 0) scale(.94)`, opacity: 0 },
        ], options);
        await Promise.all([entering.finished, leaving.finished]).catch(() => undefined);
        if (!mounted.current) break;
        enter.style.opacity = "1";
        exit.style.opacity = "0";
        entering.cancel();
        leaving.cancel();
        current.current = next;
      }
    } finally {
      running.current = false;
    }
  };

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const nextIndex = (i + d + SERVICES.length) % SERVICES.length;
    const next = SERVICES[nextIndex];
    if (!next) return;
    go(nextIndex);
    document.getElementById(`tab-${next.id}`)?.focus();
  };

  return (
    <section id="services" aria-labelledby="services-title" className="container-pb pb-services scroll-mt-6 pt-24 md:pt-28">
      <Reveal>
        <h2 id="services-title" className="font-display text-4xl font-extrabold leading-tight md:text-5xl">
          Что создадим для вас?
        </h2>
        <p className="mt-4 max-w-[600px] text-base leading-relaxed text-muted-foreground md:text-lg">
          Можно прийти просто с идеей. Вместе разберёмся, что стоит запустить в первую очередь. Структуру, тексты и подготовку материалов тоже можем взять на себя.
        </p>
        <div role="tablist" aria-label="Услуги" className="pb-service-tabs mt-6" onPointerEnter={() => setReady(true)} onTouchStart={() => setReady(true)} onFocus={() => setReady(true)}>
          {SERVICES.map((t, i) => (
            <Button
              key={t.id}
              id={`tab-${t.id}`}
              role="tab"
              type="button"
              variant="ghost"
              aria-selected={active === i}
              aria-controls={`service-panel-${t.id}`}
              tabIndex={active === i ? 0 : -1}
              onClick={() => go(i)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(
                "pb-service-tab",
                active === i ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
            </Button>
          ))}
        </div>
      </Reveal>

      <div className="pb-service-stage pb-service-stage-tablet mt-9">
        <div className="pb-service-backdrop" aria-hidden="true" />
        <div className="pb-service-copy">
          {/* Every panel shares one grid cell, so the tallest one sets the height and nothing below moves on a switch. */}
          <div className="pb-service-panels">
            {SERVICES.map((service, i) => (
              <div key={service.id} id={`service-panel-${service.id}`} role="tabpanel" aria-labelledby={`tab-${service.id}`} aria-hidden={i !== active} data-active={i === active} className="pb-service-text">
                <p className="text-xs font-medium text-ink-muted md:text-sm">{service.keyword}</p>
                <h3 className="mt-4 text-3xl font-medium leading-[1.1] text-ink-foreground md:text-4xl">
                  {/* A hyphenated word stays whole: the line breaks before it, not inside it. */}
                  {service.title.split(" ").map((word, index) => [index ? " " : "", word.includes("-") ? <span key={index} className="whitespace-nowrap">{word}</span> : word])}
                </h3>
                <p className="mt-5 text-sm leading-relaxed text-ink-muted md:text-base">{service.text}</p>
                <Features items={service.features} className="mt-5" />
              </div>
            ))}
          </div>
          <Button onClick={(event) => openBrief(event, tab.page)} className={cn(btn.paper, "mt-7 h-auto self-start hover:opacity-90")}>
            Обсудить проект
          </Button>
          <Link to={tab.page} preload="intent" className="pb-tap mt-4 self-start text-sm font-semibold text-ink-foreground underline underline-offset-4 max-[900px]:text-foreground">
            Подробнее об услуге
          </Link>
        </div>
        <div className="pb-service-device" role="img" aria-label={`${DEVICE_NAMES[tab.device]}: ${tab.project}${tab.concept ? ", концепция интерфейса" : ", реальный сайт"}`}>
          {SERVICES.map((service, i) => {
            const d = DEVICES[service.id];
            return (
            <div
              key={service.id}
              data-service={service.id}
              ref={(node) => { layers.current[i] = node; }}
              aria-hidden={i !== active}
              className={cn("pb-service-tablet", d.cls)}
            >
              <div className="pb-device-motion" style={{ opacity: i === 0 ? 1 : 0 }}>
                <img {...(i === 0 || ready ? pic(d.src, d.sizes) : {})} width={d.width} height={d.height} loading={i === 0 ? "lazy" : undefined} decoding="async" alt="" />
              </div>
            </div>
            );
          })}
        </div>
      </div>

      <Reveal className="pb-service-more">
        {EXTRA_SERVICES.map((item) => (
          <article key={item.id} aria-labelledby={`service-${item.id}-title`}>
            <p className="text-xs font-medium text-muted-foreground md:text-sm">{item.keyword}</p>
            <h3 id={`service-${item.id}-title`} className="mt-3 text-2xl font-medium leading-[1.15] md:text-3xl">{item.title}</h3>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">{item.text}</p>
            <Features items={item.features} className="mt-4" />
            <div className="pb-service-actions">
              <Button onClick={(event) => openBrief(event, item.page)} className={cn(btn.paper, "pb-service-outline h-auto")}>{item.cta}</Button>
              <Link to={item.page} preload="intent" className="pb-tap text-balance text-sm font-semibold underline underline-offset-4 min-[901px]:max-lg:max-w-36">{item.linkLabel}</Link>
            </div>
          </article>
        ))}
      </Reveal>

      <Reveal className="pb-service-together">
        <h3 className="font-display text-3xl font-extrabold leading-tight md:text-4xl">А если нужно всё вместе?</h3>
        <div>
          <p>Представьте, что клиент оформил заказ в <Link to="/uslugi/internet-magazin" preload="intent" className="font-semibold text-foreground underline underline-offset-4">интернет-магазине</Link>, а вечером перенёс доставку в <Link to="/uslugi/veb-prilozheniya" preload="intent" className="font-semibold text-foreground underline underline-offset-4">веб-приложении</Link>. Менеджер уже видит новую дату в CRM. Звонить и предупреждать его об изменениях не придётся.</p>
          <p className="mt-3">Мы можем разработать все три продукта и связать их между собой. Можно начать с <Link to="/uslugi/korporativny-sait" preload="intent" className="font-semibold text-foreground underline underline-offset-4">корпоративного сайта</Link>, а магазин и личный кабинет добавить позже.</p>
          {/* The general brief: "/" has no preset, so the active tab is never carried over. */}
          <Button onClick={(event) => openBrief(event, "/")} className={cn(btn.paper, "pb-service-outline mt-6 h-auto")}>Обсудить задачу</Button>
        </div>
      </Reveal>
    </section>
  );
}
