import type { ColumnDef } from "@tanstack/react-table";
import { Plus, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Money, Quantity } from "@/ui/erp";
import {
  DataView,
  ErpDataTable,
  FormField,
  PageShell,
  type DataViewSkeletonMode,
} from "@/ui/patterns";
import {
  Badge,
  Button,
  Dialog,
  Input,
  Sheet,
  ToastProvider,
  useToast,
} from "@/ui/primitives";

interface SampleStockRow {
  readonly id: number;
  readonly name: string;
  readonly qty: number;
  readonly unit: string;
  readonly wacCost: number | null;
  readonly deltaPercent: number;
  readonly status: "normal" | "warning" | "danger";
}

const SAMPLE_ROWS: readonly SampleStockRow[] = [
  {
    id: 1,
    name: "طحين زيرو فاخر",
    qty: 425.5,
    unit: "كغ",
    wacCost: 0.685,
    deltaPercent: -1.4,
    status: "normal",
  },
  {
    id: 2,
    name: "سمن حيواني صافي",
    qty: 38,
    unit: "كغ",
    wacCost: 6.45,
    deltaPercent: 3.2,
    status: "warning",
  },
  {
    id: 3,
    name: "فستق حلبي مقشر",
    qty: 12.25,
    unit: "كغ",
    wacCost: null,
    deltaPercent: 8.6,
    status: "danger",
  },
];

const SAMPLE_COLUMNS: readonly ColumnDef<SampleStockRow, unknown>[] = [
  {
    accessorKey: "name",
    header: "الصنف",
    cell: ({ row }) => <bdi>{row.original.name}</bdi>,
  },
  {
    accessorKey: "qty",
    header: "الرصيد الحالي",
    meta: { numeric: true },
    cell: ({ row }) => (
      <Quantity value={row.original.qty} unitSymbol={row.original.unit} />
    ),
  },
  {
    accessorKey: "wacCost",
    header: "متوسط التكلفة",
    meta: { numeric: true, isPriceColumn: true },
    cell: ({ row }) => <Money amount={row.original.wacCost} />,
  },
  {
    accessorKey: "deltaPercent",
    header: "الانحراف",
    meta: { numeric: true },
    cell: ({ row }) => (
      <Quantity value={row.original.deltaPercent} unitSymbol="%" showSign />
    ),
  },
  {
    accessorKey: "status",
    header: "الحالة",
    cell: ({ row }) => {
      if (row.original.status === "danger") {
        return <Badge tone="danger">انحراف فوق 7%</Badge>;
      }
      if (row.original.status === "warning") {
        return <Badge tone="warning">قرب الحد الأدنى</Badge>;
      }
      return <Badge tone="success">طبيعي</Badge>;
    },
  },
];

function DevUiKitContent() {
  const { push } = useToast();
  const [canViewPrices, setCanViewPrices] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [skeletonMode, setSkeletonMode] = useState<DataViewSkeletonMode>("table");

  return (
    <main dir="rtl" className="min-h-screen bg-canvas text-ink">
      <PageShell
        title="كتالوج النظام البصري"
        breadcrumb={["التطوير", "القالب المقفل"]}
        status={{ label: "RTL · 4px · 52px Touch", tone: "neutral" }}
        primaryAction={
          <Button
            variant="primary"
            size="touch"
            onClick={() => setDialogOpen(true)}
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span>فتح نافذة تأكيد</span>
          </Button>
        }
      >
        {/* 1. Buttons & Badges */}
        <section className="space-y-4 rounded-xl border border-border-default bg-surface p-6">
          <h2 className="text-lg font-semibold text-ink">الأزرار والشارات</h2>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" size="touch">
              حفظ السند
            </Button>
            <Button variant="secondary" size="touch" onClick={() => setSheetOpen(true)}>
              <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span>فتح الدرج الجانبي</span>
            </Button>
            <Button
              variant="ghost"
              size="md"
              onClick={() =>
                push({
                  title: "تم حفظ الوحدة بنجاح",
                  description: "أضيفت وحدة كيلوغرام إلى الدليل",
                  tone: "success",
                })
              }
            >
              إشعار نجاح
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={saving}
              loadingLabel="جاري الإلغاء"
              onClick={() => {
                setSaving(true);
                globalThis.setTimeout(() => setSaving(false), 800);
              }}
            >
              حالة التحميل
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Badge tone="neutral">مسودة</Badge>
            <Badge tone="success">معتمد</Badge>
            <Badge tone="warning">بانتظار المدير المالي</Badge>
            <Badge tone="danger">انحراف هدر</Badge>
          </div>
        </section>

        {/* 2. Money & Quantity */}
        <section className="space-y-4 rounded-xl border border-border-default bg-surface p-6">
          <h2 className="text-lg font-semibold text-ink">المبالغ والكميات الآمنة</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="rounded-lg border border-border-default p-4">
              <p className="text-[13px] text-muted">صافي الربح</p>
              <p className="mt-1 text-xl font-medium">
                <Money amount="14285.75" />
              </p>
            </div>
            <div className="rounded-lg border border-border-default p-4">
              <p className="text-[13px] text-muted">تغير التكلفة</p>
              <p className="mt-1 text-xl font-medium text-status-danger">
                <Money amount="-182.4" showSign />
              </p>
            </div>
            <div className="rounded-lg border border-border-default p-4">
              <p className="text-[13px] text-muted">سعر محجوب عن المساعد</p>
              <p className="mt-1 text-xl font-medium">
                <Money amount={null} />
              </p>
            </div>
            <div className="rounded-lg border border-border-default p-4">
              <p className="text-[13px] text-muted">الوزن الصافي</p>
              <p className="mt-1 text-xl font-medium">
                <Quantity value="24.500" unitSymbol="كغ" />
              </p>
            </div>
          </div>
        </section>

        {/* 3. FormField & Touch Inputs */}
        <section className="space-y-4 rounded-xl border border-border-default bg-surface p-6">
          <h2 className="text-lg font-semibold text-ink">الحقول اللمسية</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField
              htmlFor="uikit-unit-name"
              label="اسم وحدة القياس"
              required
              helperText="يُطبَّع النص العربي تلقائياً لمنع التكرار"
            >
              <Input id="uikit-unit-name" placeholder="مثال: كيلوغرام" />
            </FormField>
            <FormField
              htmlFor="uikit-unit-code"
              label="معامل التحويل"
              error="يجب أن تكون القيمة أكبر من صفر"
            >
              <Input
                id="uikit-unit-code"
                dir="ltr"
                className="text-end font-numeric"
                invalid
                defaultValue="0"
              />
            </FormField>
          </div>
        </section>

        {/* 4. ErpDataTable + Price Mask Toggle */}
        <section className="space-y-4 rounded-xl border border-border-default bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-ink">جدول البيانات الموحّد</h2>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setCanViewPrices((prev) => !prev)}
            >
              {canViewPrices ? "محاكاة حجب الأسعار (مساعد)" : "إظهار الأسعار (مدير مالي)"}
            </Button>
          </div>
          <ErpDataTable
            data={SAMPLE_ROWS}
            columns={SAMPLE_COLUMNS}
            searchKey="name"
            searchPlaceholder="بحث في الأصناف"
            canViewPrices={canViewPrices}
          />
        </section>

        {/* 5. DataView Unified Skeleton Modes */}
        <section className="space-y-4 rounded-xl border border-border-default bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-ink">حالات التحميل الموحّدة (DataView)</h2>
            <div className="flex items-center gap-2">
              {(["table", "form", "cards"] as const).map((mode) => (
                <Button
                  key={mode}
                  variant={skeletonMode === mode ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => setSkeletonMode(mode)}
                >
                  {mode}
                </Button>
              ))}
            </div>
          </div>
          <DataView
            query={{ data: undefined, isPending: true, isError: false }}
            skeleton={skeletonMode}
          >
            {() => null}
          </DataView>
        </section>
      </PageShell>

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="تأكيد اعتماد العملية"
        description="تُحفظ جميع التعديلات في سجل التدقيق باسم المستخدم الحالي"
        footer={
          <>
            <Button variant="secondary" size="md" onClick={() => setDialogOpen(false)}>
              إلغاء
            </Button>
            <Button variant="primary" size="md" onClick={() => setDialogOpen(false)}>
              تأكيد
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-secondary">
          هذا نموذج لنافذة التأكيد الموحدة ضمن القالب البصري المقفل.
        </p>
      </Dialog>

      <Sheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        title="القائمة الجانبية"
        description="لوحة منزلقة مضبوطة لاتجاه العربية RTL"
      >
        <p className="text-sm text-ink-secondary">
          تُستخدم هذه اللوحة للتنقل اللمسي على التابلت ولدرج الوكيل الذكي في المرحلة 6.
        </p>
      </Sheet>
    </main>
  );
}

export function DevUiKitPage() {
  return (
    <ToastProvider>
      <DevUiKitContent />
    </ToastProvider>
  );
}
