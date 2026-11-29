import { Suspense } from "react";
import { Outlet } from "react-router";

import { isFeatureEnabled, isMaterialEnabled } from "@/config/features";
import pathsRouter from "@/router/paths.router";
import Header from "@ui/Header";
import { Spinner } from "@ui/Spinner";

import { ThemeProvider } from "./ThemeProvider";

export const navItems = [
  ...(isFeatureEnabled("settings")
    ? [{ link: pathsRouter.settings, name: "Настройки" }]
    : []),
  ...(isMaterialEnabled()
    ? [{ link: pathsRouter.material, name: "Материалы" }]
    : []),
  ...(isMaterialEnabled() && isFeatureEnabled("productTemplate")
    ? [{ link: pathsRouter.products, name: "Шаблоны" }]
    : []),
];

export default function AppLayout() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <Header className="mx-auto max-w-4xl" navItems={navItems} />
      <main className="mx-auto flex max-w-4xl flex-col gap-8 px-4 pt-6 pb-16 sm:px-6">
        <Suspense
          fallback={
            <div className="flex justify-center py-8">
              <Spinner className="size-6" />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
    </ThemeProvider>
  );
}
