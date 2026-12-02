import type { UnitDto } from "@erp/sdk";
import { createErpQueries } from "@erp/sdk/react";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { useSystemSettings } from "@/app/SettingsContext";
import { DataView, ErpDataTable, PageShell } from "@/ui/patterns";
import { Badge, Button } from "@/ui/primitives";
import { CreateUnitDialog } from "./CreateUnitDialog";

const unitColumns: readonly ColumnDef<UnitDto, unknown>[] = [
  {
    accessorKey: "id",
    header: "الرقم",
    meta: { numeric: true },
    cell: ({ row }) => (
      <span className="font-numeric text-muted" dir="ltr">
        {row.original.id}
      </span>
    ),
  },
  {
    accessorKey: "name",
    header: "اسم الوحدة",
    cell: ({ row }) => (
      <span className="font-medium text-ink">{row.original.name}</span>
    ),
  },
  {
    accessorKey: "symbol",
    header: "الرمز",
    cell: ({ row }) => (
      <span className="rounded-md bg-surface-subtle px-2 py-0.5 text-sm text-ink-secondary">
        {row.original.symbol}
      </span>
    ),
  },
  {
    accessorKey: "isActive",
    header: "الحالة",
    cell: ({ row }) => (
      <Badge tone={row.original.isActive ? "success" : "neutral"}>
        {row.original.isActive ? "نشط" : "غير نشط"}
      </Badge>
    ),
  },
];

export function UnitsPage() {
  const { sdk } = useSystemSettings();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const queries = useMemo(() => createErpQueries(sdk), [sdk]);
  const unitsQuery = useQuery(queries.units.list());

  return (
    <PageShell
      title="وحدات القياس"
      breadcrumb={["الإدارة والإعدادات", "وحدات القياس"]}
      status={
        unitsQuery.data
          ? { label: `${unitsQuery.data.length} وحدة`, tone: "neutral" }
          : undefined
      }
      primaryAction={
        <Button
          type="button"
          variant="primary"
          size="touch"
          onClick={() => setIsCreateOpen(true)}
        >
          <Plus className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          <span>إضافة وحدة</span>
        </Button>
      }
    >
      <DataView
        query={unitsQuery}
        skeleton="table"
        isEmpty={(rows) => rows.length === 0}
        emptyTitle="لا توجد وحدات قياس مسجلة"
        emptyDescription="أضف أول وحدة قياس للبدء في تعريف الأصناف والفواتير."
        emptyAction={
          <Button
            type="button"
            variant="primary"
            size="touch"
            onClick={() => setIsCreateOpen(true)}
          >
            <Plus className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            <span>إضافة وحدة</span>
          </Button>
        }
      >
        {(units) => (
          <ErpDataTable
            data={units}
            columns={unitColumns}
            searchKey="name"
            searchPlaceholder="ابحث باسم الوحدة (مثال: اوقيه أو كيلوغرام)..."
            emptySearchMessage="لا توجد وحدات مطابقة لبحثك"
          />
        )}
      </DataView>

      <CreateUnitDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
      />
    </PageShell>
  );
}
