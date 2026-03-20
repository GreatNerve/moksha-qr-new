"use client";

import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ReactNode, useCallback, useMemo, useState } from "react";
import { DataTablePagination } from "./DataTablePagination";
import { DataTableToolbar } from "./DataTableToolbar";
import { DataTableViewOptions } from "./DataTableViewOptions";

export interface DataTableProps {
  columns: any[];
  data: any[];
  meta?: any;
  manualPagination?: boolean;
  manualSorting?: boolean;
  manualFiltering?: boolean;
  pageCount?: number;
  rowCount?: number;
  pagination?: {
    pageIndex: number | string;
    pageSize: number | string;
  };
  onPaginationChange?: (updater: { pageIndex: number; pageSize: number }) => void;
  sorting?: any;
  onSortingChange?: (updater: any) => void;
  columnFilters?: any;
  onColumnFiltersChange?: (updater: any) => void;
  globalFilter?: string;
  onGlobalFilterChange?: (value: string) => void;
  filterableColumns?: any[];
  searchableColumns?: { id: string; label: string }[];
  searchPlaceholder?: string;
  onRowClick?: (row: any) => void;
  isLoading?: boolean;
  isFetching?: boolean;
  emptyMessage?: string;
  showColumnToggle?: boolean;
  showGlobalSearch?: boolean;
  showToolbar?: boolean;
  showPagination?: boolean;
  showSelectionText?: boolean;
  toolbarContent?: ReactNode;
  footerContent?: ReactNode;
  searchType?: string;
  onSearchTypeChange?: (searchType: string) => void;
  renderCard?: (row: any) => ReactNode;
  selectedRows?: any[];
  setSelectedRows?: (rows: any[]) => void;
  getRowId?: (row: any) => string;
  getCardTitle?: ((row: any, rowObj: any, rows: any[]) => string) | string;
  children?: ReactNode;
}

export function DataTable({
  columns,
  data,
  meta = {},
  manualPagination = false,
  manualSorting = false,
  manualFiltering = false,
  pageCount,
  rowCount,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  columnFilters,
  onColumnFiltersChange,
  globalFilter,
  onGlobalFilterChange,
  filterableColumns = [],
  searchableColumns = [],
  searchPlaceholder = "Search...",
  onRowClick,
  isLoading = false,
  isFetching = false,
  emptyMessage = "No results found.",
  showColumnToggle = true,
  showGlobalSearch = true,
  showToolbar = true,
  showPagination = true,
  showSelectionText = true,
  toolbarContent,
  footerContent,
  searchType,
  onSearchTypeChange,
  renderCard,
  selectedRows,
  setSelectedRows,
  getRowId,
  getCardTitle,
  children,
}: DataTableProps) {
  const [internalSorting, setInternalSorting] = useState<any>([]);
  const [internalFilters, setInternalFilters] = useState<any>([]);
  const [internalGlobalFilter, setInternalGlobalFilter] = useState<string>("");
  const [columnVisibility, setColumnVisibility] = useState<any>({});
  const [rowSelection, setRowSelection] = useState<any>({});
  const [internalPagination, setInternalPagination] = useState<any>({
    pageIndex: 0,
    pageSize: 10,
  });

  const safePagination = pagination
    ? {
        pageIndex:
          typeof pagination.pageIndex === "string"
            ? Number(pagination.pageIndex)
            : pagination.pageIndex ?? 0,
        pageSize:
          typeof pagination.pageSize === "string"
            ? Number(pagination.pageSize)
            : pagination.pageSize ?? 10,
      }
    : internalPagination;

  const paginationState = safePagination;
  const setPaginationState =
    onPaginationChange ??
    ((updater: any) => {
      setInternalPagination({
        pageIndex: updater.pageIndex,
        pageSize: updater.pageSize,
      });
    });
  const sortingState = sorting ?? internalSorting;
  const setSortingState = onSortingChange ?? setInternalSorting;
  const columnFiltersState = columnFilters ?? internalFilters;
  const setColumnFiltersState = onColumnFiltersChange ?? setInternalFilters;
  const globalFilterState = globalFilter ?? internalGlobalFilter;
  const setGlobalFilterState = onGlobalFilterChange ?? setInternalGlobalFilter;

  const table = useReactTable({
    data,
    columns,
    pageCount,
    rowCount,
    state: {
      sorting: sortingState,
      columnFilters: columnFiltersState,
      columnVisibility,
      rowSelection,
      pagination: paginationState,
      globalFilter: globalFilterState,
    },
    initialState: {
      pagination: paginationState,
    },
    enableRowSelection: true,
    manualPagination,
    manualSorting,
    manualFiltering,
    onSortingChange: setSortingState,
    onColumnFiltersChange: setColumnFiltersState,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPaginationState as any,
    onGlobalFilterChange: setGlobalFilterState,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    meta,
  });

  const rows = table.getRowModel().rows;
  const hasRows = rows?.length > 0;

  const handleRowClick = useCallback(
    (row: any) => {
      if (onRowClick) onRowClick(row);
    },
    [onRowClick]
  );

  const tableLoadingSkeleton = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => (
        <TableRow key={`loading-${i}`}>
          {Array.from(
            { length: columns.length + (selectedRows ? 1 : 0) },
            (_, j) => (
              <TableCell key={`loading-cell-${i}-${j}`}>
                <div className="bg-muted h-4 w-full animate-pulse rounded" />
              </TableCell>
            )
          )}
        </TableRow>
      )),
    [columns.length, selectedRows]
  );

  return (
    <div className="w-full space-y-4">
      {showToolbar && (
        <DataTableToolbar
          table={table}
          filterableColumns={filterableColumns}
          searchableColumns={searchableColumns}
          showGlobalSearch={showGlobalSearch}
          searchPlaceholder={searchPlaceholder}
          searchType={searchType}
          onSearchTypeChange={onSearchTypeChange}
        >
          {toolbarContent}
          {showColumnToggle && (
            <DataTableViewOptions table={table} isFetching={isFetching} />
          )}
        </DataTableToolbar>
      )}

      <div className="rounded-md border bg-white dark:bg-gray-950">
        <Table>
          <TableHeader>
            <TableRow>
              {table.getHeaderGroups()[0].headers.map((header: any) => (
                <TableHead key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              tableLoadingSkeleton
            ) : hasRows ? (
              rows.map((row: any) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className={
                    onRowClick ? "hover:bg-muted/50 cursor-pointer" : undefined
                  }
                  onClick={onRowClick ? () => handleRowClick(row) : undefined}
                >
                  {row.getVisibleCells().map((cell: any) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length + (selectedRows ? 1 : 0)}
                  className="h-24 text-center"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
        {showSelectionText && !footerContent && (
          <div className="text-muted-foreground flex-1 text-sm">
            {selectedRows && selectedRows.length > 0 && (
              <span>
                {selectedRows.length} of {rows.length} row(s) selected.
              </span>
            )}
          </div>
        )}
        {footerContent}
        {showPagination && <DataTablePagination table={table} />}
      </div>
    </div>
  );
}
