// Recovery after a deploy: a tab opened before it still refers to JavaScript files the server no longer has.
const RELOAD_KEY = "pb-reload-at";
const RELOAD_WINDOW_MS = 60_000;
const CHUNK_ERROR = /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS|Loading (CSS )?chunk \S+ failed/i;

let stale = false;
let blocked = false;
const unsaved = new Set<string>();

export function isChunkLoadError(error: unknown) {
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  return CHUNK_ERROR.test(message);
}

/**
 * The router reloads once by itself when a route module is missing, without looking at the connection or
 * at unsent input. Marking its per-error flag leaves the decision to this module alone; if the router ever
 * renames the flag, the only effect is one extra reload of its own.
 */
function claimRouterReload(error: unknown) {
  if (!(error instanceof Error)) return;
  try { window.sessionStorage.setItem(`tanstack_router_reload:${error.message}`, "1"); } catch { /* storage is unavailable */ }
}

/** Work that lives in component state rather than in a field, such as answers of a closed brief. */
export function setUnsavedWork(key: string, on: boolean) {
  if (on) unsaved.add(key); else unsaved.delete(key);
}

/** True while a reload would throw away something the visitor typed or chose. */
export function hasUnsavedInput(root: ParentNode = document) {
  if (unsaved.size || root.querySelector(".pb-brief-dialog")) return true;
  return [...root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea")].some((field) => {
    if (field.disabled || field.readOnly) return false;
    if (field instanceof HTMLInputElement) {
      if (field.type === "file") return !!field.files?.length;
      if (["hidden", "checkbox", "radio", "submit", "button", "reset"].includes(field.type)) return false;
    }
    return field.value.trim() !== "";
  });
}

/**
 * Reloads the current address once to pick up the new version. Refuses when the visitor is offline,
 * has unsent input, or the page was already reloaded a moment ago, so it can never loop.
 * Only the time of the reload is kept in sessionStorage, never any form data.
 */
export function recoverFromStaleChunk() {
  if (typeof window === "undefined" || navigator.onLine === false) return false;
  if (blocked || hasUnsavedInput()) { blocked = true; return false; }
  try {
    const last = Number(window.sessionStorage.getItem(RELOAD_KEY) ?? 0);
    if (Date.now() - last < RELOAD_WINDOW_MS) return false;
    window.sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

/**
 * Listens for failed module loads. A failure during a navigation reloads the page at its new address;
 * a failure of a background preload only marks the version as outdated, after which links to other
 * pages are opened by the browser itself and arrive with the current files.
 */
export function watchStaleChunks(isNavigating: () => boolean) {
  const onPreloadError = (event: Event) => {
    claimRouterReload((event as Event & { payload?: unknown }).payload);
    if (navigator.onLine === false) return;
    stale = true;
    // Checked now: once the failed page is replaced by the error screen its fields no longer exist.
    if (hasUnsavedInput()) blocked = true;
    if (isNavigating() && recoverFromStaleChunk()) event.preventDefault();
  };
  const onClick = (event: MouseEvent) => {
    if (!stale || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!(link instanceof HTMLAnchorElement) || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
    if (link.origin !== window.location.origin || link.pathname === window.location.pathname) return;
    event.stopPropagation();
  };
  window.addEventListener("vite:preloadError", onPreloadError);
  window.addEventListener("click", onClick, true);
  return () => {
    window.removeEventListener("vite:preloadError", onPreloadError);
    window.removeEventListener("click", onClick, true);
  };
}

/** Test hook: forgets what earlier failures marked. */
export function resetChunkRecovery() {
  stale = false;
  blocked = false;
  unsaved.clear();
}
