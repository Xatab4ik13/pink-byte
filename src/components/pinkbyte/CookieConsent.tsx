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
const LIME = `${BUTTON} bg-primary text-primary-foreground hover:bg-primary`;
const PAPER = `${BUTTON} bg-ink-foreground text-ink hover:bg-ink-foreground`;

/**
 * Choice of analytics cookies: a small card that never blocks the page. It is rendered only in the browser,
 * so the server HTML and the layout are the same for every visitor. Styles hide it while a modal window is open.
 */
export function CookieConsent() {
  const [state, setState] = useState<ConsentState | null>(null);
  const [settings, setSettings] = useState(false);
  // The browser refused to keep the choice: it is applied, and the visitor is told it lasts for this tab only.
  const [unsaved, setUnsaved] = useState(false);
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

  // Opened from the footer or left open with a notice: the card takes focus so keyboard and screen reader users land on it.
  useEffect(() => { if (settings || unsaved) card.current?.focus(); }, [settings, unsaved]);

  const hiddenPage = useRouterState({ select: (router) => isPrivatePath(router.location.pathname) });
  const shown = !hiddenPage && state !== null && (state === "unset" || settings || unsaved);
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
    setUnsaved(false);
    opener.current?.focus();
    opener.current = null;
  };
  const choose = (choice: "granted" | "denied") => {
    const kept = saveConsent(choice);
    setState(choice);
    if (kept) close();
    else { setSettings(false); setUnsaved(true); }
  };
  const changing = state !== "unset" && !unsaved;

  return (
    <section
      ref={card}
      tabIndex={-1}
      aria-labelledby="pb-cookie-title"
      aria-describedby="pb-cookie-text"
      onKeyDown={(event) => { if (event.key === "Escape" && state !== "unset") close(); }}
      className="pb-cookie pb-no-print"
    >
      <div className="pb-cookie-copy">
        <h2 id="pb-cookie-title" className="pb-cookie-title">Используем cookies</h2>
        {unsaved ? (
          <p id="pb-cookie-text" role="status" className="pb-cookie-text">
            {state === "granted" ? "Аналитика включена" : "Аналитика отключена"}, но браузер не дал сохранить выбор. Он действует, пока открыта эта вкладка.
          </p>
        ) : (
          <p id="pb-cookie-text" className="pb-cookie-text">
            С вашего согласия мы анализируем посещаемость, чтобы сделать сайт удобнее.{" "}
            <Link to="/cookies" className="pb-cookie-link">Подробнее о cookies</Link>
          </p>
        )}
        {changing && <p role="status" className="pb-cookie-status">{STATUS[state]}</p>}
      </div>
      {unsaved ? (
        <div className="pb-cookie-actions"><Button type="button" onClick={close} className={PAPER}>Понятно</Button></div>
      ) : (
        <div className="pb-cookie-actions">
          <Button type="button" onClick={() => choose("granted")} className={LIME}>Принять</Button>
          <Button type="button" onClick={() => choose("denied")} className={PAPER}>Отклонить</Button>
        </div>
      )}
      {changing && (
        <Button type="button" variant="ghost" onClick={close} className="pb-cookie-close h-11 w-full rounded-full text-sm font-semibold text-ink-muted hover:bg-transparent hover:text-ink-foreground">Закрыть без изменений</Button>
      )}
    </section>
  );
}
