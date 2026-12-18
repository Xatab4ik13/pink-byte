import { Link } from "@tanstack/react-router";
import robotBrief from "@/assets/robot-brief-seated.webp";
import { cn } from "@/lib/utils";
import { Header } from "./Hero";
import { Footer } from "./Closing";
import { btn } from "./primitives";
import { pic } from "@/lib/responsive";

export function NotFoundPage() {
  return (
    <>
      <div className="bg-ink text-ink-foreground">
        <Header />
        <main className="container-pb">
          <section
            aria-labelledby="not-found-title"
            className="grid items-center gap-8 py-12 sm:py-16 lg:min-h-[680px] lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] lg:gap-4 lg:py-10"
          >
            <div className="relative z-10">
              <p aria-hidden="true" className="font-display text-[clamp(6rem,14vw,11rem)] font-extrabold leading-none text-primary">404</p>
              <h1 id="not-found-title" className="mt-5 font-display text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">
                Страница не найдена
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
                Такой страницы нет или она была перемещена. Вернитесь на главную, чтобы найти нужный раздел.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to="/" preload="intent" className={cn(btn.lime, "pb-tap min-h-12")}>На главную</Link>
                <Link to="/portfolio" preload="intent" className={cn(btn.paper, "pb-tap min-h-12 border border-ink-border bg-transparent text-base text-ink-foreground hover:bg-transparent")}>Перейти в портфолио</Link>
              </div>
            </div>
            <img
              {...pic(robotBrief, "(min-width: 1024px) 500px, (min-width: 768px) 380px, 320px")}
              alt="Робот Pink Byte"
              width={768}
              height={832}
              decoding="async"
              fetchPriority="high"
              className="mx-auto h-auto w-full max-w-[320px] sm:max-w-[380px] lg:max-w-[500px]"
            />
          </section>
        </main>
      </div>
      <Footer />
    </>
  );
}
