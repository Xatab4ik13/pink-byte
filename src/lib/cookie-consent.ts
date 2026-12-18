// The visitor's choice about analytics cookies. One record: choice, time and the version of the terms; no identifier is created.
// The last explicit choice wins, a refusal wins a tie, and without a current "granted" record analytics stays off.

export type ConsentState = "unset" | "granted" | "denied";
type Choice = Exclude<ConsentState, "unset">;

/** How long a choice is remembered before the site asks again. The period is never extended by visits. */
export const CONSENT_DAYS = 180;
/** Change when the analytics terms change in substance: every visitor is asked again. */
export const CONSENT_VERSION = "2026-12-18";
export const CONSENT_KEY = "pb-cookie-consent";

const PERIOD = CONSENT_DAYS * 86_400_000;
// Browsers overflow timers longer than about 24 days, so the end of the period is reached in short steps.
const MAX_TIMER = 12 * 3_600_000;

type Stored = { v: string; c: Choice; t: number };

// The choice made in this tab. It is applied at once, whether or not the browser could save it.
let own: Stored | null = null;
// Whether that choice reached localStorage; a saved permission must still be there to stay valid.
let ownSaved = false;
let lastState: ConsentState | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let channel: BroadcastChannel | null = null;
const listeners = new Set<() => void>();
const settingsListeners = new Set<(open: boolean) => void>();

function valid(record: unknown, now: number): Stored | null {
  if (!record || typeof record !== "object") return null;
  const { v, c, t } = record as Partial<Stored>;
  if (v !== CONSENT_VERSION || (c !== "granted" && c !== "denied")) return null;
  if (typeof t !== "number" || !Number.isFinite(t) || t > now) return null;
  return { v, c, t };
}

function parse(raw: string | null, now: number) {
  if (!raw) return null;
  try { return valid(JSON.parse(raw), now); } catch { return null; }
}

// Backup for a refusal the browser would not keep in localStorage: a first-party cookie with the same three values.
function cookieRecord(now: number) {
  try {
    const found = document.cookie.split(";").map((pair) => pair.trim()).find((pair) => pair.startsWith(`${CONSENT_KEY}=`));
    return found ? parse(decodeURIComponent(found.slice(CONSENT_KEY.length + 1)), now) : null;
  } catch { return null; }
}

function writeCookie(record: Stored | null) {
  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    const value = record ? `${encodeURIComponent(JSON.stringify(record))}; Max-Age=${CONSENT_DAYS * 86_400}` : "; Max-Age=0";
    document.cookie = `${CONSENT_KEY}=${value}; path=/; SameSite=Lax${secure}`;
    return record ? cookieRecord(record.t)?.t === record.t : true;
  } catch { return false; }
}

function current(now: number): Stored | null {
  let readable = true;
  let raw: string | null = null;
  try { raw = window.localStorage.getItem(CONSENT_KEY); } catch { readable = false; }
  const saved = parse(raw, now);
  // A saved permission that is gone or damaged was withdrawn elsewhere: this tab's copy must not outlive it.
  if (own?.c === "granted" && ownSaved && readable && !saved) own = null;
  let newest: Stored | null = null;
  for (const record of [own, saved, cookieRecord(now)]) {
    if (!record) continue;
    if (!newest || record.t > newest.t || (record.t === newest.t && record.c === "denied")) newest = record;
  }
  return newest;
}

export function readConsent(now = Date.now()): ConsentState {
  if (typeof window === "undefined") return "unset";
  const record = current(now);
  return record && now - record.t <= PERIOD ? record.c : "unset";
}

function settle(always: boolean): ConsentState {
  const now = Date.now();
  const record = current(now);
  const state: ConsentState = record && now - record.t <= PERIOD ? record.c : "unset";
  if (timer !== undefined) { clearTimeout(timer); timer = undefined; }
  if (listeners.size && record && state !== "unset") timer = setTimeout(checkConsent, Math.min(record.t + PERIOD - now + 1000, MAX_TIMER));
  // The first reading only records the state: there is nothing to undo yet.
  const changed = lastState !== null && state !== lastState;
  lastState = state;
  if (always || changed) [...listeners].forEach((listener) => listener());
  return state;
}

/** Reads the choice, tells the listeners when it changed (expiry and other tabs included) and re-arms the expiry timer. */
export function checkConsent(): ConsentState {
  return typeof window === "undefined" ? "unset" : settle(false);
}

export const analyticsAllowed = () => checkConsent() === "granted";

/**
 * Applies the choice in this tab at once. Returns false when the browser could not keep it,
 * so it lasts only while the tab is open; a refusal is then also written to the backup cookie.
 */
export function saveConsent(choice: Choice, now = Date.now()) {
  const record: Stored = { v: CONSENT_VERSION, c: choice, t: now };
  const text = JSON.stringify(record);
  own = record;
  ownSaved = false;
  try {
    window.localStorage.setItem(CONSENT_KEY, text);
    ownSaved = window.localStorage.getItem(CONSENT_KEY) === text;
  } catch { /* handled below */ }
  // An older permission must not survive a choice that could not be written over it.
  if (!ownSaved) { try { window.localStorage.removeItem(CONSENT_KEY); } catch { /* the newer record in this tab still wins */ } }
  const kept = ownSaved ? writeCookie(null) : choice === "denied" ? writeCookie(record) : (writeCookie(null), false);
  try { channel?.postMessage(record); } catch { /* other tabs learn from storage */ }
  settle(true);
  return ownSaved || kept;
}

function onStorage(event: StorageEvent) { if (event.key === CONSENT_KEY || event.key === null) checkConsent(); }
function onMessage(event: MessageEvent) {
  const record = valid(event.data, Date.now());
  if (record && (!own || record.t >= own.t)) { own = record; ownSaved = false; }
  checkConsent();
}
function onReturn() { if (document.visibilityState !== "hidden") checkConsent(); }

function watch(on: boolean) {
  const method = on ? "addEventListener" : "removeEventListener";
  window[method]("storage", onStorage as EventListener);
  window[method]("pageshow", onReturn);
  window[method]("focus", onReturn);
  document[method]("visibilitychange", onReturn);
  if (on && typeof BroadcastChannel !== "undefined") {
    try { channel = new BroadcastChannel(CONSENT_KEY); channel.addEventListener("message", onMessage); } catch { channel = null; }
  }
  if (!on) {
    channel?.close();
    channel = null;
    if (timer !== undefined) { clearTimeout(timer); timer = undefined; }
  }
}

/** Runs after a choice in this tab or another one, and when the choice expires. */
export function onConsentChange(listener: () => void) {
  if (!listeners.size) watch(true);
  listeners.add(listener);
  checkConsent();
  return () => {
    listeners.delete(listener);
    if (!listeners.size) watch(false);
  };
}

/** «Настройки cookies» in the footer: shows the card again so the choice can be changed. */
export function openCookieSettings() { settingsListeners.forEach((listener) => listener(true)); }
export function onCookieSettings(listener: (open: boolean) => void) {
  settingsListeners.add(listener);
  return () => { settingsListeners.delete(listener); };
}
