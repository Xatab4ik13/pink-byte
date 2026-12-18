import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { BriefProvider } from "@/components/pinkbyte/BriefProvider";
import { forgetLeadChannel, rememberLeadChannel } from "@/components/pinkbyte/lead-channel";
import { noteEntry, stopAnalytics, trackPage, watchMessengerClicks } from "@/lib/metrika";
import { analyticsAllowed, onConsentChange } from "@/lib/cookie-consent";
import { CookieConsent } from "@/components/pinkbyte/CookieConsent";
import { TooltipProvider } from "@/components/ui/tooltip";
import { isChunkLoadError, recoverFromStaleChunk, watchStaleChunks } from "@/lib/chunk-recovery";
import { LoadErrorScreen } from "@/components/pinkbyte/LoadErrorScreen";
import { NotFoundPage } from "@/components/pinkbyte/NotFoundPage";

function NotFoundComponent() {
  return <NotFoundPage />;
}

function ErrorComponent({ error }: ErrorComponentProps) {
  console.error(error);
  const outdated = isChunkLoadError(error);
  // An outdated module is first retried by one reload; the screen appears only when that is not possible.
  const [shown, setShown] = useState(!outdated);
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
    if (outdated && !recoverFromStaleChunk()) setShown(true);
  }, [error, outdated]);

  return <LoadErrorScreen shown={shown} />;
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: ({ match }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      ...(match._notFound ? [
        { title: "Ошибка 404: страница не найдена · Pink Byte" },
        { name: "description", content: "Страница не найдена. Перейдите на главную Pink Byte или посмотрите портфолио веб-студии." },
        { name: "robots", content: "noindex, nofollow" },
        { property: "og:title", content: "Ошибка 404: страница не найдена · Pink Byte" },
        { property: "og:description", content: "Страница не найдена. Перейдите на главную Pink Byte или посмотрите портфолио веб-студии." },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ] : [
        { title: "Pink Byte · разработка сайтов и веб-сервисов" },
      ]),
      { name: "theme-color", content: "#121613" },
      { name: "yandex-verification", content: "99f6bd4ccf68f38b" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  headers: ({ match }) => match._notFound ? { "x-robots-tag": "noindex, nofollow" } : undefined,
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  const router = useRouter();
  useEffect(() => {
    // The address the visit started with: its campaign marker is stored only once analytics is allowed.
    const entry = window.location.search;
    noteEntry(entry);
    const apply = () => {
      if (analyticsAllowed()) { rememberLeadChannel(entry); trackPage(); }
      else { stopAnalytics(); forgetLeadChannel(); }
    };
    apply();
    const stopConsent = onConsentChange(apply);
    // Every finished navigation re-reads the choice, so an expired or withdrawn permission is applied before the view.
    const stopViews = router.subscribe("onResolved", apply);
    const stopClicks = watchMessengerClicks();
    const stopChunks = watchStaleChunks(() => router.state.status === "pending");
    return () => { stopConsent(); stopViews(); stopClicks(); stopChunks(); };
  }, [router]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <TooltipProvider><BriefProvider><Outlet /></BriefProvider></TooltipProvider>
      <CookieConsent />
    </QueryClientProvider>
  );
}
