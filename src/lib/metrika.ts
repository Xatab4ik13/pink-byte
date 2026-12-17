// Yandex Metrica for the public site only: one counter, one view per real page change,
// nothing on CRM, sign-in, previews or localhost. Every call is safe when the tag is blocked.
import { CHANNELS } from "@/components/pinkbyte/company-data";

export const METRIKA_ID = 113930699;

const PUBLIC_HOST = /(^|\.)pinkbyte\.pro$/;
const PRIVATE_PATH = /^\/(admin|auth|api)(\/|$)/;
// Only campaign markers travel with a view; any other query value stays out of the reports.
const KEPT_PARAM = /^(utm_(source|medium|campaign|content|term)|yclid|ysclid|gclid)$/;
const CHANNEL_GOALS: Record<string, string> = {
  Telegram: "telegram_click",
  WhatsApp: "whatsapp_click",
  MAX: "max_click",
};

type Ym = (...args: unknown[]) => void;
type Place = { hostname: string; pathname: string; search: string; origin: string };

let started = false;
let lastPath: string | null = null;
let lastUrl = "";

export function isTrackedPage(hostname: string, pathname: string) {
  return PUBLIC_HOST.test(hostname) && !PRIVATE_PATH.test(pathname);
}

export function cleanPageUrl(origin: string, pathname: string, search: string) {
  const kept = new URLSearchParams();
  new URLSearchParams(search).forEach((value, key) => {
    if (KEPT_PARAM.test(key)) kept.append(key, value);
  });
  const query = kept.toString();
  return `${origin}${pathname}${query ? `?${query}` : ""}`;
}

// Address of the page the visitor came from, without credentials, hash or any query value except campaign markers.
export function cleanReferrer(referrer: string) {
  try {
    const url = new URL(referrer);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    // An empty referrer makes tag.js fall back to document.referrer, exposing the private path again.
    if (PUBLIC_HOST.test(url.hostname) && PRIVATE_PATH.test(url.pathname)) return `${url.origin}/`;
    return cleanPageUrl(url.origin, url.pathname, url.search);
  } catch {
    return "";
  }
}

function linkKey(href: string) {
  try {
    const url = new URL(href);
    if (url.protocol !== "https:") return "";
    return `${url.hostname.toLowerCase()}${url.pathname.replace(/\/+$/, "")}`;
  } catch {
    return "";
  }
}

// Goal for a link to the studio's own messenger; client links from cases give null.
export function messengerGoal(href: string) {
  const key = linkKey(href);
  if (!key) return null;
  for (const channel of CHANNELS) {
    const goal = CHANNEL_GOALS[channel.name];
    if (goal && linkKey(channel.href) === key) return goal;
  }
  return null;
}

function ym(): Ym | undefined {
  return (window as unknown as { ym?: Ym }).ym;
}

function start(url: string, referrer: string) {
  if (started) return;
  started = true;
  const w = window as unknown as { ym?: Ym & { a?: unknown[]; l?: number } };
  if (!w.ym) {
    const queue: Ym & { a?: unknown[]; l?: number } = (...args) => { (queue.a = queue.a ?? []).push(args); };
    queue.l = Date.now();
    w.ym = queue;
    const script = document.createElement("script");
    script.async = true;
    // With ssr: true the tag accepts init only when it is loaded with the counter id in its address.
    script.src = `https://mc.yandex.ru/metrika/tag.js?id=${METRIKA_ID}`;
    document.head.appendChild(script);
  }
  // defer: views are sent by trackPage with a cleaned address, so there is no automatic one to double.
  w.ym(METRIKA_ID, "init", { ssr: true, defer: true, webvisor: true, clickmap: true, trackLinks: true, accurateTrackBounce: true, url, referrer });
}

// Call on first render and after every finished navigation; repeats, hashes and query changes are ignored.
export function trackPage(place: Place = window.location) {
  if (typeof window === "undefined" || place.pathname === lastPath) return;
  lastPath = place.pathname;
  if (!isTrackedPage(place.hostname, place.pathname)) {
    // The session recorder cannot be stopped, so leaving the public site reloads the page without the tag.
    if (started) window.location.reload();
    return;
  }
  const url = cleanPageUrl(place.origin, place.pathname, place.search);
  const referer = lastUrl || cleanReferrer(document.referrer);
  lastUrl = url;
  try {
    start(url, referer);
    ym()?.(METRIKA_ID, "hit", url, { referer });
  } catch { /* analytics never breaks the page */ }
}

export function reachGoal(goal: string) {
  if (typeof window === "undefined" || !started) return;
  if (!isTrackedPage(window.location.hostname, window.location.pathname)) return;
  try { ym()?.(METRIKA_ID, "reachGoal", goal); } catch { /* ignore */ }
}

function onLinkClick(event: MouseEvent) {
  if (event.type === "auxclick" && event.button !== 1) return;
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
  const goal = link instanceof HTMLAnchorElement ? messengerGoal(link.href) : null;
  if (goal) reachGoal(goal);
}

export function watchMessengerClicks() {
  document.addEventListener("click", onLinkClick, true);
  document.addEventListener("auxclick", onLinkClick, true);
  return () => {
    document.removeEventListener("click", onLinkClick, true);
    document.removeEventListener("auxclick", onLinkClick, true);
  };
}
