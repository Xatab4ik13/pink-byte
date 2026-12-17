import { cn } from "@/lib/utils";
import { Logo, btn } from "./primitives";

/** Shown when a page or its code cannot be loaded and an automatic reload is not possible. */
export function LoadErrorScreen({ shown = true }: { shown?: boolean }) {
  return (
    <main className="flex min-h-dvh flex-col bg-ink px-5 py-8 text-ink-foreground sm:px-10">
      {shown && (
        <>
          <a href="/" aria-label="Pink Byte, на главную" className="self-start"><Logo className="w-28" /></a>
          <div role="alert" className="m-auto w-full max-w-xl py-12">
            <h1 className="font-display text-[34px] font-extrabold leading-[1.08] sm:text-5xl">Не удалось загрузить страницу</h1>
            <p className="mt-5 text-base leading-relaxed text-ink-muted">
              Возможно, сайт обновился или временно пропало соединение. Попробуйте обновить страницу.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={() => window.location.reload()} className={cn(btn.paper, "min-h-12 text-base")}>Обновить страницу</button>
              <a href="/" className={cn(btn.paper, "min-h-12 border border-ink-border bg-transparent text-base text-ink-foreground hover:bg-transparent")}>На главную</a>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
