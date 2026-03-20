import { useDebounce } from "@/hooks/useDebounce";
import React, { useMemo, useState, useEffect, ReactNode } from "react";
import { DataTable } from "./DataTable";

interface ServerDataTableProps {
  columns: any[];
  fetchQuery: any;
  filterableColumns?: any[];
  searchableColumns?: { id: string; label: string }[];
  searchPlaceholder?: string;
  emptyMessage?: string;
  onRowClick?: (row: any) => void;
  initialPageSize?: number;
  manualSorting?: boolean;
  manualFiltering?: boolean;
  manualPagination?: boolean;
  toolbarContent?: ReactNode;
  footerContent?: ReactNode;
  renderCard?: (row: any) => ReactNode;
  selectedRows?: any[];
  setSelectedRows?: (rows: any[]) => void;
  getRowId?: (row: any) => string;
  getCardTitle?: ((row: any, rowObj: any, rows: any[]) => string) | string;
  children?: ReactNode;
}

export function ServerDataTable({
  columns,
  fetchQuery,
  filterableColumns = [],
  searchableColumns = [],
  searchPlaceholder = "Search...",
  emptyMessage = "No records found.",
  onRowClick,
  initialPageSize = 20,
  manualSorting = false,
  manualFiltering = true,
  manualPagination = true,
  toolbarContent,
  footerContent,
  renderCard = undefined,
  selectedRows,
  setSelectedRows,
  getRowId,
  getCardTitle,
  children,
}: ServerDataTableProps) {
  const [sorting, setSorting] = useState<any[]>([]);
  const [pagination, setPagination] = useState<any>({
    pageIndex: 0,
    pageSize: initialPageSize,
  });
  const [columnFilters, setColumnFilters] = useState<any[]>([]);
  const [globalFilter, setGlobalFilter] = useState<string>("");
  const [searchType, setSearchType] = useState(
    searchableColumns.length > 0 ? searchableColumns[0].id : ""
  );

  const debouncedGlobalFilter = useDebounce(globalFilter, 400);

  const fetchParams = useMemo(
    () => ({
      pageIndex: pagination.pageIndex,
      pageSize: pagination.pageSize,
      sortBy: sorting,
      filters: columnFilters,
      search: debouncedGlobalFilter,
      searchType,
    }),
    [
      pagination.pageIndex,
      pagination.pageSize,
      sorting,
      columnFilters,
      debouncedGlobalFilter,
      searchType,
    ]
  );

  const fetchResult = fetchQuery(fetchParams);

  const resolvedData = fetchResult.data?.data ?? [];
  const resolvedRowCount = fetchResult.data?.totalCount ?? 0;
  const resolvedLoading = fetchResult.isLoading;
  const resolvedFetching = fetchResult.isFetching;

  useEffect(() => {
    if (
      selectedRows &&
      setSelectedRows &&
      getRowId &&
      Array.isArray(resolvedData)
    ) {
      const validIds = new Set(resolvedData.map(getRowId));
      const filteredSelectedRows = selectedRows.filter((item: any) =>
        validIds.has(getRowId(item))
      );
      if (filteredSelectedRows.length !== selectedRows.length) {
        setSelectedRows(filteredSelectedRows);
      }
    }
  }, [resolvedData, selectedRows, setSelectedRows, getRowId]);

  return (
    <DataTable
      columns={columns}
      data={resolvedData}
      filterableColumns={filterableColumns}
      searchableColumns={searchableColumns}
      searchPlaceholder={searchPlaceholder}
      emptyMessage={emptyMessage}
      onRowClick={onRowClick}
      rowCount={resolvedRowCount}
      sorting={sorting}
      onSortingChange={setSorting}
      pagination={pagination}
      onPaginationChange={setPagination}
      columnFilters={columnFilters}
      onColumnFiltersChange={setColumnFilters}
      globalFilter={globalFilter}
      onGlobalFilterChange={setGlobalFilter}
      manualPagination={manualPagination}
      manualFiltering={manualFiltering}
      manualSorting={manualSorting}
      isLoading={resolvedLoading}
      isFetching={resolvedFetching}
      searchType={searchType}
      onSearchTypeChange={setSearchType}
      toolbarContent={<div>{toolbarContent}</div>}
      footerContent={footerContent}
      renderCard={renderCard}
      selectedRows={selectedRows}
      setSelectedRows={setSelectedRows}
      getRowId={getRowId}
      getCardTitle={getCardTitle}
    >
      {children}
    </DataTable>
  );
}