import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router";
import { AppShell } from "@/app/AppShell";
import { UnitsPage } from "@/features/units/UnitsPage";
import { PageShell } from "@/ui/patterns/PageShell";

const DevUiKitPage = import.meta.env.DEV
  ? lazy(() =>
      import("./DevUiKitPage").then((mod) => ({ default: mod.DevUiKitPage })),
    )
  : null;

function GenericPlaceholderPage({ title }: { readonly title: string }) {
  return (
    <PageShell title={title}>
      <div className="rounded-xl border border-border-default bg-surface p-6 text-center text-muted">
        هذه الصفحة قيد التطوير وفق خارطة الطريق.
      </div>
    </PageShell>
  );
}

export function AppRouter() {
  return (
    <Routes>
      {DevUiKitPage ? (
        <Route
          path="/dev/ui-kit"
          element={
            <Suspense fallback={null}>
              <DevUiKitPage />
            </Suspense>
          }
        />
      ) : null}

      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/settings/units" replace />} />
        <Route path="/settings/units" element={<UnitsPage />} />
        <Route
          path="/admin/units"
          element={<Navigate to="/settings/units" replace />}
        />
        <Route
          path="/dashboard"
          element={<GenericPlaceholderPage title="لوحة التحكم" />}
        />
        <Route
          path="/warehouse/purchases"
          element={<GenericPlaceholderPage title="فواتير الشراء" />}
        />
        <Route path="*" element={<Navigate to="/settings/units" replace />} />
      </Route>
    </Routes>
  );
}
