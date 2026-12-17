import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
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
import { rememberLeadChannel } from "@/components/pinkbyte/lead-channel";
import { trackPage, watchMessengerClicks } from "@/lib/metrika";
import { TooltipProvider } from "@/components/ui/tooltip";
import { isChunkLoadError, recoverFromStaleChunk, watchStaleChunks } from "@/lib/chunk-recovery";
import { LoadErrorScreen } from "@/components/pinkbyte/LoadErrorScreen";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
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
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Pink Byte · разработка сайтов и веб-сервисов" },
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

  useEffect(() => {
    rememberLeadChannel(window.location.search);
  }, []);

  const router = useRouter();
  useEffect(() => {
    trackPage();
    const stopViews = router.subscribe("onResolved", () => trackPage());
    const stopClicks = watchMessengerClicks();
    const stopChunks = watchStaleChunks(() => router.state.status === "pending");
    return () => { stopViews(); stopClicks(); stopChunks(); };
  }, [router]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <TooltipProvider><BriefProvider><Outlet /></BriefProvider></TooltipProvider>
    </QueryClientProvider>
  );
}
