import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { isPrivatePath } from "@/lib/metrika";
import { Button } from "@/components/ui/button";
import { onConsentChange, onCookieSettings, readConsent, saveConsent, type ConsentState } from "@/lib/cookie-consent";

const STATUS: Record<ConsentState, string> = {
  unset: "",
  granted: "Сейчас аналитические cookies разрешены.",
  denied: "Сейчас аналитические cookies отклонены.",
};
const BUTTON = "h-11 flex-1 rounded-full px-5 text-sm font-bold focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-ink";

/**
 * Choice of analytics cookies: a small card that never blocks the page. It is rendered only in the browser,
 * so the server HTML and the layout are the same for every visitor. Styles hide it while a modal window is open.
 */
export function CookieConsent() {
  const [state, setState] = useState<ConsentState | null>(null);
  const [settings, setSettings] = useState(false);
  const card = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const sync = () => setState(readConsent());
    sync();
    const stopConsent = onConsentChange(sync);
    const stopSettings = onCookieSettings(() => {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      sync();
      setSettings(true);
    });
    return () => { stopConsent(); stopSettings(); };
  }, []);

  // Opened from the footer: the card takes focus so keyboard and screen reader users land on it.
  useEffect(() => { if (settings) card.current?.focus(); }, [settings]);

  const hiddenPage = useRouterState({ select: (router) => isPrivatePath(router.location.pathname) });
  const shown = !hiddenPage && state !== null && (state === "unset" || settings);
  // The page gets room below the footer equal to the card, so the card never hides the last links.
  useEffect(() => {
    const element = card.current;
    if (!shown || !element) return;
    const root = document.documentElement;
    const measure = () => root.style.setProperty("--pb-cookie-space", `${element.offsetHeight}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => { observer.disconnect(); root.style.removeProperty("--pb-cookie-space"); };
  }, [shown]);

  if (!shown) return null;

  const close = () => {
    setSettings(false);
    opener.current?.focus();
    opener.current = null;
  };
  const choose = (choice: "granted" | "denied") => {
    saveConsent(choice);
    setState(choice);
    close();
  };

  return (
    <section
      ref={card}
      tabIndex={-1}
      aria-labelledby="pb-cookie-title"
      aria-describedby="pb-cookie-text"
      onKeyDown={(event) => { if (event.key === "Escape" && state !== "unset") close(); }}
      className="pb-cookie pb-no-print"
    >
      <h2 id="pb-cookie-title" className="text-base font-bold leading-snug">Используем cookies</h2>
      <p id="pb-cookie-text" className="mt-2 text-sm leading-relaxed text-ink-muted">
        Мы используем cookies, чтобы сделать сайт удобнее, анализировать посещаемость и улучшать наши услуги. Вы можете выбрать, разрешить ли использование аналитических cookies.
      </p>
      {state !== "unset" && <p role="status" className="mt-2 text-sm font-semibold">{STATUS[state]}</p>}
      <Link to="/cookies" className="pb-tap mt-2 inline-block text-sm font-semibold text-ink-foreground underline underline-offset-4 hover:no-underline">Подробнее о cookies</Link>
      <div className="mt-4 flex gap-3">
        <Button type="button" onClick={() => choose("granted")} className={`${BUTTON} bg-primary text-primary-foreground hover:bg-primary`}>Принять</Button>
        <Button type="button" onClick={() => choose("denied")} className={`${BUTTON} bg-ink-foreground text-ink hover:bg-ink-foreground`}>Отклонить</Button>
      </div>
      {state !== "unset" && (
        <Button type="button" variant="ghost" onClick={close} className="mt-2 h-9 w-full rounded-full text-sm font-semibold text-ink-muted hover:bg-transparent hover:text-ink-foreground">Закрыть без изменений</Button>
      )}
    </section>
  );
}
