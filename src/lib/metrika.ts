// Yandex Metrica for the public site only: one counter, one view per real page change,
// nothing on CRM, sign-in, previews or localhost, and nothing at all until the visitor allows analytics.
// Every call is safe when the tag is blocked.
import { CHANNELS } from "@/components/pinkbyte/company-data";
import { checkConsent } from "@/lib/cookie-consent";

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
type Queue = Ym & { a?: unknown[]; l?: number };
type Place = { hostname: string; pathname: string; search: string; origin: string };

let started = false;
// Our own queue function, in place until tag.js arrives; calls waiting in it are dropped when permission ends.
let queue: Queue | null = null;
let tagLoaded = false;
let lastPath: string | null = null;
let lastUrl = "";
// Campaign markers of the entry page, kept in memory only: they name the source of the visit
// if the visitor allows analytics after moving to another page. No history of actions is collected.
let entryQuery: string | null = null;
// Yandex's documented switch: while true the counter sets no cookies and sends nothing.
const OFF_FLAG = `disableYaCounter${METRIKA_ID}`;
const flags = () => window as unknown as Record<string, unknown>;

/** CRM, sign-in and API addresses: no analytics and no cookie card there. */
export const isPrivatePath = (pathname: string) => PRIVATE_PATH.test(pathname);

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

const campaignQuery = (search: string) => cleanPageUrl("", "", search).replace(/^\?/, "");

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

/**
 * The one gate for every view and goal: permission is read again each time, so a choice that expired
 * or was withdrawn in another tab stops the counter before anything else is sent.
 */
function permitted() {
  if (checkConsent() === "granted") return true;
  if (started) stopAnalytics();
  return false;
}

function start(url: string, referrer: string) {
  if (started) return;
  started = true;
  flags()[OFF_FLAG] = false;
  const w = window as unknown as { ym?: Queue };
  if (!w.ym) {
    const waiting: Queue = (...args) => { (waiting.a = waiting.a ?? []).push(args); };
    waiting.l = Date.now();
    queue = w.ym = waiting;
    const script = document.createElement("script");
    script.async = true;
    // With ssr: true the tag accepts init only when it is loaded with the counter id in its address.
    script.src = `https://mc.yandex.ru/metrika/tag.js?id=${METRIKA_ID}`;
    script.addEventListener("load", () => { tagLoaded = true; });
    document.head.appendChild(script);
  }
  // defer: views are sent by trackPage with a cleaned address, so there is no automatic one to double.
  w.ym(METRIKA_ID, "init", { ssr: true, defer: true, webvisor: true, clickmap: true, trackLinks: true, accurateTrackBounce: true, url, referrer });
}

/** Call once with the address the visit started at, before any navigation. */
export function noteEntry(search: string) {
  if (entryQuery === null) entryQuery = campaignQuery(search);
}

// Call on first render and after every finished navigation; repeats, hashes and query changes are ignored.
export function trackPage(place: Place = window.location) {
  if (typeof window === "undefined") return;
  noteEntry(place.search);
  // No permission: nothing is loaded, sent or queued for later.
  if (!permitted()) return;
  if (place.pathname === lastPath) return;
  lastPath = place.pathname;
  if (!isTrackedPage(place.hostname, place.pathname)) {
    // The session recorder cannot be stopped, so leaving the public site reloads the page without the tag.
    if (started) window.location.reload();
    return;
  }
  let url = cleanPageUrl(place.origin, place.pathname, place.search);
  if (!lastUrl && entryQuery && !url.includes("?")) url += `?${entryQuery}`;
  const referer = lastUrl || cleanReferrer(document.referrer);
  lastUrl = url;
  try {
    start(url, referer);
    ym()?.(METRIKA_ID, "hit", url, { referer });
  } catch { /* analytics never breaks the page */ }
}

/**
 * Withdrawn or missing permission: stops the counter with Yandex's own `destruct`, switches it off for this page
 * and removes the analytics data this site can reach. Cookies of other domains are left alone.
 */
export function stopAnalytics() {
  if (typeof window === "undefined") return;
  flags()[OFF_FLAG] = true;
  // The script may still be loading: its waiting init and view must not run when it arrives.
  if (queue?.a) queue.a.length = 0;
  if (started) {
    // A counter that never came to life has nothing to stop: its queue was just emptied.
    if (!queue || tagLoaded) { try { ym()?.(METRIKA_ID, "destruct"); } catch { /* the tag is blocked or broken */ } }
    started = false;
    lastPath = null;
    lastUrl = "";
  }
  clearAnalyticsData();
}

function clearAnalyticsData() {
  try {
    const parts = window.location.hostname.split(".");
    const domains = ["", ...parts.map((_, at) => `.${parts.slice(at).join(".")}`).filter((domain) => domain.includes(".", 1))];
    for (const pair of document.cookie.split(";")) {
      const name = pair.split("=")[0]?.trim() ?? "";
      if (!name.startsWith("_ym")) continue;
      for (const domain of domains) document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ""}`;
    }
  } catch { /* cookies are unavailable */ }
  for (const pick of [() => window.localStorage, () => window.sessionStorage]) {
    try {
      const store = pick();
      const keys = Array.from({ length: store.length }, (_, at) => store.key(at) ?? "");
      for (const key of keys) if (key.startsWith("_ym")) store.removeItem(key);
    } catch { /* storage is unavailable */ }
  }
}

export function reachGoal(goal: string) {
  if (typeof window === "undefined" || !started || !permitted()) return;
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
