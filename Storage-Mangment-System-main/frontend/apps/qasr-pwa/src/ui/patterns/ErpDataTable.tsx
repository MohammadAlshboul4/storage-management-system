import { normalizeArabic } from "@erp/sdk";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "@/ui/primitives/cn";
import { Input } from "@/ui/primitives/Input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/primitives/Table";

interface ErpColumnMeta {
  readonly isPriceColumn?: boolean;
  readonly numeric?: boolean;
}

interface ErpDataTableProps<TData extends object> {
  readonly data: readonly TData[];
  readonly columns: readonly ColumnDef<TData, unknown>[];
  readonly searchKey?: keyof TData & string;
  readonly searchPlaceholder?: string;
  readonly canViewPrices?: boolean;
  readonly emptySearchMessage?: string;
}

export function ErpDataTable<TData extends object>({
  data,
  columns,
  searchKey,
  searchPlaceholder = "بحث",
  canViewPrices = true,
  emptySearchMessage = "لا توجد نتائج مطابقة للبحث",
}: ErpDataTableProps<TData>) {
  const [searchTerm, setSearchTerm] = useState("");

  const visibleColumns = useMemo(() => {
    return columns.filter((column) => {
      const meta = column.meta as ErpColumnMeta | undefined;
      if (meta?.isPriceColumn && !canViewPrices) {
        return false;
      }
      return true;
    });
  }, [columns, canViewPrices]);

  const filteredData = useMemo(() => {
    const normalizedQuery = normalizeArabic(searchTerm);
    if (!searchKey || normalizedQuery.length === 0) {
      return [...data];
    }

    return data.filter((row) => {
      const rawValue = row[searchKey];
      if (rawValue === null || rawValue === undefined) {
        return false;
      }
      return normalizeArabic(String(rawValue)).includes(normalizedQuery);
    });
  }, [data, searchKey, searchTerm]);

  const table = useReactTable({
    data: filteredData,
    columns: visibleColumns as ColumnDef<TData, unknown>[],
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="flex flex-col gap-4">
      {searchKey ? (
        <div className="relative max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-muted"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <Input
            type="search"
            inputSize="md"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="ps-10"
          />
        </div>
      ) : null}

      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="hover:bg-transparent">
              {headerGroup.headers.map((header) => {
                const meta = header.column.columnDef.meta as
                  | ErpColumnMeta
                  | undefined;
                return (
                  <TableHead
                    key={header.id}
                    className={cn(meta?.numeric && "text-end")}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell
                colSpan={Math.max(visibleColumns.length, 1)}
                className="py-8 text-center text-muted"
              >
                {emptySearchMessage}
              </TableCell>
            </TableRow>
          ) : (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => {
                  const meta = cell.column.columnDef.meta as
                    | ErpColumnMeta
                    | undefined;
                  return (
                    <TableCell
                      key={cell.id}
                      className={cn(meta?.numeric && "text-end font-numeric")}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
