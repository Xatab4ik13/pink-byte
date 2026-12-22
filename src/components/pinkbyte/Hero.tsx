import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown, Menu, Phone, Snowflake, X } from "lucide-react";
import robotLeanSrc from "@/assets/robot-hero.webp";
import winterRobot from "@/assets/winter-hero.webp";
import { WinterSnow } from "./WinterSnow";
import robotSeated from "@/assets/robot-brief-seated.webp";
import robotEyeLeft from "@/assets/robot-gaze-eye-0.png.asset.json";
import robotEyeRight from "@/assets/robot-gaze-eye-1.png.asset.json";
import { Button } from "@/components/ui/button";
import { Logo, NAV, btn } from "./primitives";
import { CHANNELS, PHONE_HREF, PHONE_LABEL } from "./company-data";
import { useOpenBrief } from "./brief-context";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { navigationActive, navigationTarget } from "./navigation-model";
import { pic } from "@/lib/responsive";

/* The clean base has no baked-in eyes. Only emissive RGBA eye pixels move. */
const EYES = [
  { src: robotEyeLeft.url, left: "39%", top: "36.4269%", width: "14%", height: "20.4176%" },
  { src: robotEyeRight.url, left: "49.7778%", top: "33.0626%", width: "14.1111%", height: "20.7657%" },
];

export function Header({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const light = tone === "light";
  const openBrief = useOpenBrief();
  const [open, setOpen] = useState(false);
  // Pictures inside the closed mobile menu wait for the first touch of its button.
  const [menuUsed, setMenuUsed] = useState(false);
  const menuPic = (url: string, sizes: string) => (menuUsed ? pic(url, sizes) : {});
  const [servicesOpen, setServicesOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    let raf = 0;
    const check = () => { raf = 0; setStuck(el.getBoundingClientRect().bottom < 12); };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  const location = useRouterState({ select: (state) => state.location });
  const isActive = (href: string) => navigationActive(location.pathname, location.hash, href);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    html.classList.add("pb-menu-open");
    return () => { window.removeEventListener("keydown", onKey); html.style.overflow = prev; html.classList.remove("pb-menu-open"); };
  }, [open]);

  return (
    <header ref={headerRef} className="container-pb relative z-30">
      <div className="flex items-center justify-between gap-4 py-5">
        <Link to="/" aria-label="Pink Byte, на главную">
          <Logo tone={light ? "dark" : "light"} className="w-36 md:w-40" />
        </Link>
        <nav aria-label="Основная навигация" className="hidden lg:block">
          <ul className={`flex gap-1 xl:gap-2 text-[15px] ${light ? "text-foreground" : "text-ink-foreground"}`}>
            {NAV.map((n) => (
              <li key={n.href} className="group relative">
                {n.children ? (
                  <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" aria-current={isActive(n.href) ? "location" : undefined} className={`h-11 rounded-full px-1 xl:px-5 pb-nav-label [&[data-state=open]>svg]:rotate-180 ${light ? "text-foreground hover:bg-muted hover:text-foreground data-[state=open]:bg-muted" : "text-ink-foreground hover:bg-ink-border hover:text-ink-foreground data-[state=open]:bg-ink-border"} ${isActive(n.href) ? (light ? "bg-muted" : "bg-ink-border") : ""}`}>
                        {n.label}<ChevronDown className="size-4 transition-transform" aria-hidden="true" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" sideOffset={10} className={`w-[310px] max-w-[calc(100vw-32px)] rounded-lg p-2 shadow-lg ${light ? "border-border bg-background text-foreground" : "border-ink-border bg-ink text-ink-foreground"}`}>
                      {n.children.map((c) => (
                        <DropdownMenuItem key={c.href} asChild className={`cursor-pointer rounded-md p-3 ${light ? "focus:bg-muted focus:text-foreground" : "focus:bg-ink-border focus:text-ink-foreground"}`}>
                          <Link to={c.href} className="flex min-h-16 items-center gap-4 text-sm font-semibold">
                            <img {...pic(c.image, "48px")} width={48} height={48} alt="" decoding="async" className="h-12 w-12 shrink-0 object-contain" />
                            <span>{c.label}</span>
                          </Link>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : <Button asChild variant="ghost" className={`h-11 rounded-full px-1 xl:px-5 pb-nav-label ${light ? `text-foreground hover:bg-muted hover:text-foreground ${isActive(n.href) ? "bg-muted" : ""}` : `text-ink-foreground hover:bg-ink-border hover:text-ink-foreground ${isActive(n.href) ? "bg-ink-border" : ""}`} `}>
                  <Link {...navigationTarget(n.href)} activeOptions={{ exact: true, includeHash: true }} aria-current={isActive(n.href) ? "location" : undefined}>
                    {n.label}
                    {n.children && <ChevronDown className="size-4 transition-transform duration-300 group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden="true" />}
                  </Link>
                </Button>}
              </li>
            ))}
          </ul>
        </nav>
        <Button onClick={openBrief} variant="secondary" className={light ? `${btn.ink} hidden h-11 lg:inline-flex` : `${btn.paper} hidden h-11 lg:inline-flex hover:bg-background/90`}>
          Обсудить проект
        </Button>
        <button
          type="button"
          className={`pb-burger lg:hidden ${light ? "text-foreground" : "text-ink-foreground"}`}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label="Открыть меню"
          onPointerDown={() => setMenuUsed(true)}
          onClick={() => { setMenuUsed(true); setOpen(true); }}
        >
          <Menu className="size-9" strokeWidth={2.4} />
        </button>
        <button
          type="button"
          className="pb-burger-float lg:hidden"
          data-show={stuck && !open}
          aria-expanded={false}
          aria-controls="mobile-menu"
          aria-label="Открыть меню"
          onPointerDown={() => setMenuUsed(true)}
          onClick={() => { setMenuUsed(true); setOpen(true); }}
        >
          <Menu className="size-9" strokeWidth={2.4} />
        </button>
      </div>
      <div className="pb-drawer lg:hidden" data-open={open} aria-hidden={!open} inert={!open ? true : undefined}>
        <button type="button" tabIndex={-1} aria-label="Закрыть меню" className="pb-drawer-backdrop" onClick={() => setOpen(false)} />
        <nav id="mobile-menu" aria-label="Мобильная навигация" className="pb-drawer-panel text-ink-foreground">
          <div className="pb-drawer-scroll">
            <div className="flex items-center justify-between pb-5">
              <Link to="/" onClick={() => setOpen(false)} aria-label="Pink Byte, на главную"><Logo tone="light" className="w-36" /></Link>
              <button type="button" onClick={() => setOpen(false)} aria-label="Закрыть меню" className="grid size-12 place-items-center rounded-full border border-ink-border transition-colors hover:bg-ink-border">
                <X className="size-6" />
              </button>
            </div>
            <ul className="border-t border-ink-border">
              {NAV.map((n, i) => (
                <li key={n.href} className="pb-drawer-item border-b border-ink-border" style={{ "--i": i } as CSSProperties}>
                  {n.children ? <>
                    <button type="button" aria-expanded={servicesOpen} aria-controls="mobile-services" onClick={() => setServicesOpen((v) => !v)} className="flex w-full items-center gap-3 py-4 text-left text-xl font-bold">
                      <span className={`size-2 rounded-full bg-primary transition-opacity ${isActive(n.href) || servicesOpen ? "opacity-100" : "opacity-0"}`} />
                      <span className="flex-1">{n.label}</span>
                      <ChevronDown className={`size-5 transition-transform duration-300 ${servicesOpen ? "rotate-180" : ""}`} />
                    </button>
                    <div className="pb-drawer-sub" data-open={servicesOpen}>
                      <ul id="mobile-services" className="overflow-hidden">
                        {n.children.map((c) => <li key={c.href} className="border-t border-ink-border first:border-t-0">
                          <Link to={c.href} onClick={() => { setOpen(false); setServicesOpen(false); }} className="flex min-h-16 items-center gap-4 py-2 pl-5 text-[15px] font-semibold">
                            <img {...menuPic(c.image, "48px")} alt="" width={48} height={48} decoding="async" className="h-12 w-12 shrink-0 object-contain" />
                            <span>{c.label}</span>
                          </Link>
                        </li>)}
                      </ul>
                    </div>
                  </> : <Link {...navigationTarget(n.href)} activeOptions={{ exact: true, includeHash: true }} aria-current={isActive(n.href) ? "location" : undefined} onClick={() => setOpen(false)} className="flex items-center gap-3 py-4 text-xl font-bold">
                    <span className={`size-2 rounded-full bg-primary ${isActive(n.href) ? "opacity-100" : "opacity-0"}`} />
                    {n.label}
                  </Link>}
                </li>
              ))}
            </ul>
            <div className="pb-drawer-contacts" style={{ "--i": NAV.length } as CSSProperties}>
              <a href={PHONE_HREF} className="pb-drawer-phone">
                <Phone className="size-5" aria-hidden="true" />
                {PHONE_LABEL}
              </a>
              <ul className="pb-drawer-channels" aria-label="Мессенджеры и почта">
                {CHANNELS.map((c) => {
                  const img = <img {...menuPic(c.icon.url, "40px")} alt="" width={40} height={40} decoding="async" className="size-10 object-contain" />;
                  return (
                    <li key={c.name}>
                      {c.href
                        ? <a href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" aria-label={c.name} title={c.name} className="inline-flex rounded-full transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">{img}</a>
                        : <span title={`${c.name}: скоро`} className="inline-flex">{img}</span>}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
          <div className="pb-drawer-foot">
            <img {...menuPic(robotSeated, "140px")} alt="" width={768} height={832} decoding="async" className="pb-drawer-robot" />
            <Button onClick={() => { setOpen(false); openBrief(); }} className={`${btn.lime} relative z-10 ml-auto h-12 px-6`}>
              Обсудить проект
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}

function HeroCta() {
  const openBrief = useOpenBrief();
  return <Button onClick={openBrief} className={`${btn.lime} h-auto`}>Обсудить проект</Button>;
}

export function Hero({ winter = false }: { winter?: boolean }) {
  const [snow, setSnow] = useState(true);
  return (
    <div
      id="top"
      className={`relative z-10 bg-ink text-ink-foreground${winter ? " pb-winter-hero" : ""}`}
    >
      {winter && <WinterSnow moving={snow} />}
      <Header />
      <section className="pb-hero-first container-pb relative pb-44 pt-12 md:pb-[10.75rem] md:pt-16">
        <div className="pb-hero-grid grid gap-10 lg:grid-cols-[1fr_340px] lg:gap-8">
          <div className={winter ? "relative self-start" : undefined}>
            <h1 className="display text-[clamp(2.6rem,7.5vw,7rem)] lg:text-[96px] xl:text-[112px] 2xl:text-[128px]">
              <span className="block">Сложное</span>
              <span className="block pl-[1.8em] sm:pl-[2em]">делаем</span>
              <span className="block text-primary">удобным.</span>
            </h1>
            {winter && (
              <button
                type="button"
                className="pb-snow-switch"
                aria-label="Снегопад"
                aria-pressed={snow}
                title={snow ? "Отключить снегопад" : "Включить снегопад"}
                onClick={() => setSnow((value) => !value)}
              >
                <Snowflake aria-hidden="true" strokeWidth={1.4} />
              </button>
            )}
          </div>
          <div className="relative z-10 max-w-[340px] text-ink-foreground lg:pt-1">
            <p className="pb-hero-lead text-lg leading-[1.35] md:text-xl">Проектируем и разрабатываем сайты, <Link to="/uslugi/veb-prilozheniya" preload="intent" className="underline decoration-1 underline-offset-4">веб-сервисы</Link> и CRM для бизнеса. От интерфейса до запуска и поддержки.</p>
            {/* The header button is hidden on phones and tablets, so the first screen gets its own. */}
            <div className="pb-hero-actions mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 lg:hidden">
              <HeroCta />
              <Link to="/portfolio" preload="intent" className="flex min-h-11 items-center text-base font-semibold underline underline-offset-4">Смотреть работы</Link>
            </div>
          </div>
        </div>
        <div className="pb-hero-robot pointer-events-none absolute bottom-0 right-4 w-[clamp(200px,24vw,240px)] translate-y-[14%] lg:w-[clamp(270px,25vw,360px)]">
          <img
            {...pic(winter ? winterRobot : robotLeanSrc, "(min-width: 1024px) 360px, 240px")}
            alt={
              winter
                ? "Робот Pink Byte в красном колпаке опирается на сугроб"
                : "Хромированный робот Pink Byte облокотился на край экрана"
            }
            width={winter ? 1254 : 900}
            height={winter ? 1254 : 862}
            fetchPriority="high"
            className={winter ? "pb-winter-robot block h-auto w-full" : "block h-auto w-full"}
          />
          <div className="pb-gaze" aria-hidden="true">
            <span className={winter ? "pb-winter-eyes" : undefined}>
              {EYES.map((eye) => (
                <img
                  key={eye.src}
                  src={eye.src}
                  alt=""
                  className="pb-eye"
                  style={{ left: eye.left, top: eye.top, width: eye.width, height: eye.height }}
                />
              ))}
            </span>
          </div>
          {winter && (
            <div className="pb-winter-wish">
              С Новым
              <br />
              годом!
              <svg viewBox="0 0 170 28" fill="none" aria-hidden="true">
                <path
                  d="M9 18C35 9 102 2 158 12C132 10 97 14 79 21"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          )}
          <svg aria-hidden="true" viewBox="0 0 210 120" fill="none" className="absolute -left-[43%] bottom-[-13%] h-auto w-[60%] overflow-visible text-primary">
            <path d="M205 17C139-5 55 20 20 104M15 77L20 108L43 93" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </section>
    </div>
  );
}
