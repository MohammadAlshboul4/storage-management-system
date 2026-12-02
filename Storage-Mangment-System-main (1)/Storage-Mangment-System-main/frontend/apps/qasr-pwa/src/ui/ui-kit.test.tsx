import "@testing-library/jest-dom/vitest";
import type { ColumnDef } from "@tanstack/react-table";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DevUiKitPage } from "@/app/DevUiKitPage";
import { Money, Quantity } from "@/ui/erp";
import { DataView, ErpDataTable } from "@/ui/patterns";
import { Button } from "@/ui/primitives";

afterEach(cleanup);

describe("Locked RTL UI Kit (Ticket 03)", () => {
  it("renders Money safely when masked (null) and wraps signed figures in <bdi dir='ltr'>", () => {
    const { rerender } = render(<Money amount={null} />);
    expect(screen.getByText("—")).toBeInTheDocument();

    rerender(<Money amount="1250.5" currencyCode="JOD" decimals={3} />);
    expect(screen.getByText("1,250.500")).toBeInTheDocument();
    expect(screen.getByText("د.أ")).toBeInTheDocument();

    rerender(<Money amount="-42.125" showSign />);
    const bdi = screen.getByText("-42.125");
    expect(bdi.tagName.toLowerCase()).toBe("bdi");
    expect(bdi).toHaveAttribute("dir", "ltr");
  });

  it("renders Quantity with trimmed decimals and signed <bdi dir='ltr'>", () => {
    render(<Quantity value="-3.500" unitSymbol="كغ" showSign />);
    const bdi = screen.getByText("-3.5");
    expect(bdi.tagName.toLowerCase()).toBe("bdi");
    expect(bdi).toHaveAttribute("dir", "ltr");
    expect(screen.getByText("كغ")).toBeInTheDocument();
  });

  it("enforces 52px touch target and blocks double-clicks while Button isLoading", () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <Button size="touch" onClick={onClick}>
        حفظ
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "حفظ" });
    expect(btn.className).toContain("min-h-[52px]");
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button size="touch" isLoading loadingLabel="جاري الحفظ" onClick={onClick}>
        حفظ
      </Button>,
    );
    const loadingBtn = screen.getByRole("button", { name: "جاري الحفظ" });
    expect(loadingBtn).toBeDisabled();
    fireEvent.click(loadingBtn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("handles loading, empty, and retryable error states in DataView", () => {
    const refetch = vi.fn();

    const { rerender } = render(
      <DataView
        query={{ data: undefined, isPending: true, isError: false }}
        skeleton="table"
      >
        {() => <div>loaded</div>}
      </DataView>,
    );
    expect(screen.getByRole("status", { name: "جاري تحميل الجدول" })).toBeInTheDocument();

    rerender(
      <DataView
        query={{ data: [], isPending: false, isError: false }}
        skeleton="cards"
        emptyTitle="لا توجد وحدات"
      >
        {() => <div>loaded</div>}
      </DataView>,
    );
    expect(screen.getByText("لا توجد وحدات")).toBeInTheDocument();

    rerender(
      <DataView
        query={{
          data: undefined,
          isPending: false,
          isError: true,
          error: new Error("فشل الاتصال بالخادم"),
          refetch,
        }}
        skeleton="form"
      >
        {() => <div>loaded</div>}
      </DataView>,
    );
    expect(screen.getByText("فشل الاتصال بالخادم")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "إعادة المحاولة" }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it("hides price columns when canViewPrices=false and filters with normalized Arabic search", () => {
    interface Row {
      name: string;
      cost: number | null;
    }
    const cols: ColumnDef<Row, unknown>[] = [
      { accessorKey: "name", header: "الاسم" },
      {
        accessorKey: "cost",
        header: "التكلفة",
        meta: { isPriceColumn: true, numeric: true },
        cell: ({ row }) => <Money amount={row.original.cost} />,
      },
    ];
    const rows: Row[] = [
      { name: "أوقية فستق", cost: 4.5 },
      { name: "كيلو سكر", cost: 0.7 },
    ];

    render(
      <ErpDataTable
        data={rows}
        columns={cols}
        searchKey="name"
        canViewPrices={false}
      />,
    );

    expect(screen.queryByText("التكلفة")).not.toBeInTheDocument();

    const searchInput = screen.getByRole("searchbox");
    fireEvent.change(searchInput, { target: { value: "اوقيه" } });
    expect(screen.getByText("أوقية فستق")).toBeInTheDocument();
    expect(screen.queryByText("كيلو سكر")).not.toBeInTheDocument();
  });

  it("renders the /dev/ui-kit living gallery cleanly", () => {
    render(<DevUiKitPage />);
    expect(screen.getByText("كتالوج النظام البصري")).toBeInTheDocument();
  });
});
