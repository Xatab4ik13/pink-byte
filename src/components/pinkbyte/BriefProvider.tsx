import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import robot from "@/assets/robot-brief-seated.webp";
import { BriefContext } from "./brief-context";
import { briefPreset, type BriefPreset } from "./brief-quiz-model";
import { reachGoal } from "@/lib/metrika";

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
  const opener = useRef<HTMLElement | null>(null);
  const openBrief = useCallback((event?: unknown) => {
    const active = document.activeElement;
    opener.current = eventTarget(event) ?? (active instanceof HTMLElement && active !== document.body ? active : null);
    setVisit((previous) => ({ id: (previous?.id ?? 0) + 1, preset: briefPreset(window.location.pathname) }));
    setOpen(true);
    reachGoal("brief_open");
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
      const image = new Image();
      image.src = robot;
      void image.decode?.().catch(() => {});
    }, 300);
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
    </BriefContext.Provider>
  );
}
