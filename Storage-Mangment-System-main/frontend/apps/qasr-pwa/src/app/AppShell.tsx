import {
  Calendar,
  FileText,
  LayoutDashboard,
  Menu,
  PanelRight,
  Scale,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { NavLink, Outlet } from "react-router";
import { useSystemSettings } from "@/app/SettingsContext";
import {
  filterNavByPermissions,
  getNavSections,
} from "@/app/navigation";
import { brandConfig } from "@/brand/brand-config";
import { Sheet } from "@/ui/primitives/Sheet";
import { cn } from "@/ui/primitives/cn";

interface AppShellProps {
  readonly children?: ReactNode;
  readonly permissions?: readonly string[];
}

export function AppShell({ children, permissions }: AppShellProps) {
  const { settings, sdk } = useSystemSettings();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const allSections = useMemo(() => getNavSections(settings), [settings]);
  const allowedSections = useMemo(
    () => filterNavByPermissions(allSections, permissions),
    [allSections, permissions],
  );

  const todayAmman = sdk.clock.todayAmman();

  return (
    <div className="flex h-screen w-full flex-col bg-canvas text-ink" dir="rtl">
      {/* Top Header Bar */}
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-border-default bg-surface px-4 lg:px-6">
        <div className="flex items-center gap-3">
          {/* Desktop Sidebar Toggle */}
          <button
            type="button"
            onClick={() => setIsCollapsed((prev) => !prev)}
            aria-label={
              isCollapsed ? "توسيع القائمة الجانبية" : "طي القائمة الجانبية"
            }
            className="hidden h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-surface-subtle hover:text-ink lg:inline-flex cursor-pointer transition-colors"
          >
            <PanelRight className="h-5 w-5" />
          </button>

          {/* Company Branding */}
          <div className="flex items-center gap-2">
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.companyName}
                className="h-8 w-8 rounded object-contain"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-primary text-white font-bold text-sm">
                {settings.companyName.charAt(0) || "ق"}
              </div>
            )}
            <span className="font-semibold text-ink text-base tracking-tight">
              {settings.companyName}
            </span>
          </div>
        </div>

        {/* Header Metadata */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted">
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            <span className="font-numeric" dir="ltr">
              {todayAmman}
            </span>
            <span className="text-[11px] font-sans">(عمان)</span>
          </div>

          <span className="inline-flex items-center rounded-md bg-surface-subtle px-2.5 py-1 text-xs font-medium text-ink">
            {brandConfig.appNameAr}
          </span>
        </div>
      </header>

      {/* Workspace Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar (>= 1024px) */}
        <aside
          className={cn(
            "hidden lg:flex flex-col border-e border-border-default bg-surface transition-all duration-200 shrink-0",
            isCollapsed ? "w-[72px]" : "w-[260px]",
          )}
          aria-label="القائمة الجانبية"
        >
          <nav className="flex-1 overflow-y-auto p-3 space-y-6">
            {allowedSections.map((section) => (
              <div key={section.id} className="space-y-1">
                {!isCollapsed ? (
                  <div className="px-3 py-1 text-xs font-semibold text-muted uppercase tracking-wider">
                    {section.title}
                  </div>
                ) : (
                  <div className="h-px bg-border-subtle my-2" />
                )}
                <div className="space-y-1">
                  {section.items.map((item) => (
                    <NavLink
                      key={item.id}
                      to={item.href}
                      title={isCollapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer",
                          isActive
                            ? "bg-brand-primary text-white"
                            : "text-ink hover:bg-surface-subtle hover:text-ink",
                        )
                      }
                    >
                      <item.icon className="h-5 w-5 shrink-0" />
                      {!isCollapsed && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 pb-20 lg:p-6 lg:pb-6">
          {children ?? <Outlet />}
        </main>
      </div>

      {/* Mobile / Portrait Tablet Bottom Bar (< 1024px) */}
      <nav
        aria-label="شريط التنقل السفلي"
        className="fixed bottom-0 inset-x-0 z-40 flex h-[60px] items-center justify-around border-t border-border-default bg-surface px-2 lg:hidden"
      >
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            cn(
              "flex flex-col items-center justify-center min-h-[52px] min-w-[52px] px-2 py-1 text-xs font-medium transition-colors cursor-pointer",
              isActive ? "text-brand-primary" : "text-muted hover:text-ink",
            )
          }
        >
          <LayoutDashboard className="h-5 w-5" />
          <span className="mt-1 text-[11px]">الرئيسية</span>
        </NavLink>

        <NavLink
          to="/warehouse/purchases"
          className={({ isActive }) =>
            cn(
              "flex flex-col items-center justify-center min-h-[52px] min-w-[52px] px-2 py-1 text-xs font-medium transition-colors cursor-pointer",
              isActive ? "text-brand-primary" : "text-muted hover:text-ink",
            )
          }
        >
          <FileText className="h-5 w-5" />
          <span className="mt-1 text-[11px]">المشتريات</span>
        </NavLink>

        <NavLink
          to="/settings/units"
          className={({ isActive }) =>
            cn(
              "flex flex-col items-center justify-center min-h-[52px] min-w-[52px] px-2 py-1 text-xs font-medium transition-colors cursor-pointer",
              isActive ? "text-brand-primary" : "text-muted hover:text-ink",
            )
          }
        >
          <Scale className="h-5 w-5" />
          <span className="mt-1 text-[11px]">الوحدات</span>
        </NavLink>

        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(true)}
          aria-label="فتح القائمة الكاملة"
          className="flex flex-col items-center justify-center min-h-[52px] min-w-[52px] px-2 py-1 text-xs font-medium text-muted hover:text-ink transition-colors cursor-pointer"
        >
          <Menu className="h-5 w-5" />
          <span className="mt-1 text-[11px]">القائمة</span>
        </button>
      </nav>

      {/* Mobile Full Menu Drawer */}
      <Sheet
        open={isMobileMenuOpen}
        onOpenChange={setIsMobileMenuOpen}
        title="القائمة الكاملة"
        description={settings.companyName}
        side="start"
      >
        <div className="space-y-6 pb-8">
          {allowedSections.map((section) => (
            <div key={section.id} className="space-y-2">
              <div className="text-xs font-semibold text-muted uppercase tracking-wider">
                {section.title}
              </div>
              <div className="space-y-1">
                {section.items.map((item) => (
                  <NavLink
                    key={item.id}
                    to={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors min-h-[52px] cursor-pointer",
                        isActive
                          ? "bg-brand-primary text-white"
                          : "text-ink hover:bg-surface-subtle",
                      )
                    }
                  >
                    <item.icon className="h-5 w-5 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Sheet>
    </div>
  );
}
