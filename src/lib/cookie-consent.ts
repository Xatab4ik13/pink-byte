// The visitor's choice about analytics cookies. One record in localStorage: choice, time and the version of the terms.
// No identifier is created. Without a readable, current "granted" record analytics stays off.

export type ConsentState = "unset" | "granted" | "denied";

/** How long a choice is remembered before the site asks again. */
export const CONSENT_DAYS = 180;
/** Change when the analytics terms change in substance: every visitor is asked again. */
export const CONSENT_VERSION = "2026-12-18";
export const CONSENT_KEY = "pb-cookie-consent";

type Stored = { v: string; c: "granted" | "denied"; t: number };

// A choice made while storage is unavailable lives until the page is closed.
let memory: Stored | null = null;
const listeners = new Set<() => void>();
const settingsListeners = new Set<(open: boolean) => void>();

function stateOf(record: Stored | null, now: number): ConsentState {
  if (!record || record.v !== CONSENT_VERSION) return "unset";
  if (record.c !== "granted" && record.c !== "denied") return "unset";
  if (typeof record.t !== "number" || record.t > now || now - record.t > CONSENT_DAYS * 86_400_000) return "unset";
  return record.c;
}

export function readConsent(now = Date.now()): ConsentState {
  if (typeof window === "undefined") return "unset";
  let raw: string | null;
  try { raw = window.localStorage.getItem(CONSENT_KEY); } catch { return stateOf(memory, now); }
  // Another tab or the visitor cleared the record: the in-page copy must not outlive it.
  if (!raw) { memory = null; return "unset"; }
  try { return stateOf(JSON.parse(raw) as Stored | null, now); } catch { return "unset"; }
}

export const analyticsAllowed = () => readConsent() === "granted";

export function saveConsent(choice: "granted" | "denied", now = Date.now()) {
  memory = { v: CONSENT_VERSION, c: choice, t: now };
  try { window.localStorage.setItem(CONSENT_KEY, JSON.stringify(memory)); } catch { /* kept for this page only */ }
  listeners.forEach((listener) => listener());
}

/** Runs after a choice in this tab or in another one. */
export function onConsentChange(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => { if (event.key === CONSENT_KEY || event.key === null) listener(); };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(listener); window.removeEventListener("storage", onStorage); };
}

/** «Настройки cookies» in the footer: shows the card again so the choice can be changed. */
export function openCookieSettings() { settingsListeners.forEach((listener) => listener(true)); }
export function onCookieSettings(listener: (open: boolean) => void) {
  settingsListeners.add(listener);
  return () => { settingsListeners.delete(listener); };
}
