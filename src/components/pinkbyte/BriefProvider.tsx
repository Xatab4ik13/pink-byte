import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import robot from "@/assets/robot-brief-seated.webp";
import { BriefContext, BRIEF_ROBOT_SIZES } from "./brief-context";
import { briefPreset, type BriefPreset } from "./brief-quiz-model";
import { reachGoal } from "@/lib/metrika";
import { recoverFromStaleChunk } from "@/lib/chunk-recovery";
import { pic } from "@/lib/responsive";

const loadDialog = () => import("./BriefDialog");
const BriefDialog = lazy(loadDialog);

function eventTarget(event: unknown) {
  const target = (event as { currentTarget?: unknown } | null | undefined)?.currentTarget;
  return target instanceof HTMLElement ? target : null;
}

export function BriefProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  // One entry per opening: the dialog reconciles its saved answers with the page it is opened from.
  const [visit, setVisit] = useState<{ id: number; preset: BriefPreset | null } | null>(null);
  const [failed, setFailed] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  // page: a service chosen on a general page opens the brief as that service's own page would.
  const openBrief = useCallback((event?: unknown, page?: string) => {
    const active = document.activeElement;
    opener.current = eventTarget(event) ?? (active instanceof HTMLElement && active !== document.body ? active : null);
    const preset = briefPreset(page ?? window.location.pathname);
    // The dialog code is fetched first: after a deploy an open tab may point at a file that no longer exists,
    // and a failed load must not take the page and its filled fields down with it.
    loadDialog().then(() => {
      setFailed(false);
      setVisit((previous) => ({ id: (previous?.id ?? 0) + 1, preset }));
      setOpen(true);
      reachGoal("brief_open");
    }, () => { if (!recoverFromStaleChunk()) setFailed(true); });
  }, []);
  const restoreFocus = useCallback(() => {
    const target = opener.current;
    // A control inside the closed mobile menu cannot take focus, so the menu button gets it instead.
    const usable = target && target.isConnected && !target.closest("[inert]") ? target : document.querySelector<HTMLElement>(".pb-burger");
    usable?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    // Warm the dialog after the first paint, not in the site's critical imports.
    const moduleTimer = window.setTimeout(() => { void loadDialog().catch(() => {}); }, 1500);
    const imageTimer = window.setTimeout(() => {
      // The same candidate the dialog will show, so the warm-up never fetches a second copy.
      const image = new Image();
      const { sizes, srcSet, src } = pic(robot, BRIEF_ROBOT_SIZES);
      image.fetchPriority = "low";
      if (sizes && srcSet) { image.sizes = sizes; image.srcset = srcSet; }
      image.src = src;
      void image.decode?.().catch(() => {});
    }, 1500);
    return () => {
      window.clearTimeout(moduleTimer);
      window.clearTimeout(imageTimer);
    };
  }, []);

  return (
    <BriefContext.Provider value={openBrief}>
      {children}
      <Suspense fallback={null}>
        {visit && <BriefDialog open={open} onOpenChange={setOpen} visit={visit} onCloseFocus={restoreFocus} />}
      </Suspense>
      {failed && (
        <div role="alert" className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-lg flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-ink p-4 text-sm text-ink-foreground shadow-xl">
          <p className="min-w-0 flex-1 basis-52 leading-relaxed">Не удалось открыть бриф. Возможно, сайт обновился или пропало соединение.</p>
          <button type="button" onClick={() => window.location.reload()} className="pb-tap font-semibold underline underline-offset-4">Обновить страницу</button>
          <button type="button" onClick={() => setFailed(false)} className="pb-tap font-semibold text-ink-muted">Закрыть</button>
        </div>
      )}
    </BriefContext.Provider>
  );
}
