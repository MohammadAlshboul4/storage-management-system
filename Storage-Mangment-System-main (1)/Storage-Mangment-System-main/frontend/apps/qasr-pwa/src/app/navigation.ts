import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  CheckSquare,
  Factory,
  FileText,
  History,
  Layers,
  LayoutDashboard,
  Package,
  Scale,
  Settings,
  SlidersHorizontal,
  Store,
  TrendingUp,
  Utensils,
  Warehouse,
  type LucideIcon,
} from "lucide-react";
import type { SystemSettingsDto } from "@erp/sdk";

interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly icon: LucideIcon;
  readonly permission?: string;
}

interface NavSection {
  readonly id: string;
  readonly title: string;
  readonly icon: LucideIcon;
  readonly permission?: string;
  readonly items: readonly NavItem[];
}

export function getNavSections(settings: SystemSettingsDto): NavSection[] {
  const workshopTitle = settings.workshopLabel?.trim() || "المشاغل";
  const showroomTitle = settings.showroomLabel?.trim() || "المعارض";
  const hasTrayCustody = settings.featureFlags?.trayCustody ?? true;

  const showroomItems: NavItem[] = [
    {
      id: "showroom-receipts",
      label: `استلامات ${showroomTitle}`,
      href: "/showrooms/receipts",
      icon: Store,
      permission: "showrooms.receipts",
    },
  ];

  if (hasTrayCustody) {
    showroomItems.push({
      id: "showroom-trays",
      label: "عهدة واسترداد الصواني",
      href: "/showrooms/trays",
      icon: Layers,
      permission: "showrooms.trays",
    });
  }

  return [
    {
      id: "core",
      title: "القيادة والموافقات",
      icon: LayoutDashboard,
      permission: "core.view",
      items: [
        {
          id: "dashboard",
          label: "لوحة التحكم",
          href: "/dashboard",
          icon: LayoutDashboard,
          permission: "dashboard.view",
        },
        {
          id: "approvals",
          label: "طلبات الموافقة",
          href: "/approvals",
          icon: CheckSquare,
          permission: "approvals.view",
        },
        {
          id: "notifications",
          label: "الإشعارات وطلباتي",
          href: "/notifications",
          icon: Bell,
          permission: "notifications.view",
        },
      ],
    },
    {
      id: "warehouse",
      title: "المخزن الرئيسي",
      icon: Warehouse,
      permission: "warehouse.view",
      items: [
        {
          id: "warehouse-items",
          label: "الأصناف والأرصدة",
          href: "/warehouse/items",
          icon: Package,
          permission: "warehouse.items",
        },
        {
          id: "warehouse-purchases",
          label: "فواتير الشراء",
          href: "/warehouse/purchases",
          icon: FileText,
          permission: "warehouse.purchases",
        },
        {
          id: "warehouse-issues",
          label: "أذون الصرف",
          href: "/warehouse/issues",
          icon: ArrowUpRight,
          permission: "warehouse.issues",
        },
        {
          id: "warehouse-stock-counts",
          label: "الجرد والتسويات",
          href: "/warehouse/stock-counts",
          icon: History,
          permission: "warehouse.stock-counts",
        },
      ],
    },
    {
      id: "workshops",
      title: workshopTitle,
      icon: Factory,
      permission: "workshops.view",
      items: [
        {
          id: "workshop-production",
          label: `تسجيل إنتاج ${workshopTitle}`,
          href: "/workshops/production",
          icon: Utensils,
          permission: "workshops.production",
        },
        {
          id: "workshop-custody",
          label: `عهدة ${workshopTitle}`,
          href: "/workshops/custody",
          icon: Package,
          permission: "workshops.custody",
        },
        {
          id: "workshop-recipes",
          label: "بطاقات الوصفات (BOM)",
          href: "/workshops/recipes",
          icon: Layers,
          permission: "workshops.recipes",
        },
        {
          id: "workshop-waste",
          label: `تالف ${workshopTitle}`,
          href: "/workshops/waste",
          icon: AlertTriangle,
          permission: "workshops.waste",
        },
        {
          id: "workshop-stock-counts",
          label: "الجرد العشوائي (قاعدة 7%)",
          href: "/workshops/stock-counts",
          icon: History,
          permission: "workshops.stock-counts",
        },
      ],
    },
    {
      id: "showrooms",
      title: showroomTitle,
      icon: Store,
      permission: "showrooms.view",
      items: showroomItems,
    },
    {
      id: "finance",
      title: "المالية والتقارير",
      icon: TrendingUp,
      permission: "finance.view",
      items: [
        {
          id: "finance-profitability",
          label: "الربحية (مستوى 1 و 2)",
          href: "/finance/profitability",
          icon: TrendingUp,
          permission: "finance.profitability",
        },
        {
          id: "finance-expenses",
          label: "المصاريف التشغيلية",
          href: "/finance/expenses",
          icon: FileText,
          permission: "finance.expenses",
        },
        {
          id: "finance-manual-costs",
          label: "التكاليف اليدوية",
          href: "/finance/manual-costs",
          icon: SlidersHorizontal,
          permission: "finance.manual-costs",
        },
        {
          id: "finance-reports",
          label: "التقارير الإلزامية",
          href: "/finance/reports",
          icon: FileText,
          permission: "finance.reports",
        },
      ],
    },
    {
      id: "admin",
      title: "الإدارة والإعدادات",
      icon: Settings,
      permission: "admin.view",
      items: [
        {
          id: "admin-units",
          label: "وحدات القياس",
          href: "/settings/units",
          icon: Scale,
          permission: "units.manage",
        },
        {
          id: "admin-settings",
          label: "إعدادات النظام",
          href: "/admin/settings",
          icon: Settings,
          permission: "settings.manage",
        },
        {
          id: "admin-places",
          label: `تعريف ${workshopTitle} و${showroomTitle}`,
          href: "/admin/places",
          icon: Store,
          permission: "places.manage",
        },
      ],
    },
  ];
}

/**
 * Filters navigation sections and items by the current user's active permissions.
 * Defaults to ["*"] in Milestone 1 (all permitted).
 */
export function filterNavByPermissions(
  sections: readonly NavSection[],
  permissions: readonly string[] = ["*"],
): NavSection[] {
  const permSet = new Set(permissions);
  const isSuperUser = permSet.has("*");

  const results: NavSection[] = [];
  for (const section of sections) {
    if (!isSuperUser && section.permission && !permSet.has(section.permission)) {
      continue;
    }
    const allowedItems: readonly NavItem[] = section.items.filter((item) => {
      if (isSuperUser || !item.permission) {
        return true;
      }
      return permSet.has(item.permission);
    });
    if (allowedItems.length === 0) {
      continue;
    }
    results.push({
      ...section,
      items: allowedItems,
    });
  }
  return results;
}
