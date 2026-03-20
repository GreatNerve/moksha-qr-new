import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { Loader, SlidersHorizontal } from "lucide-react";

interface DataTableViewOptionsProps {
  table: {
    getAllColumns: () => any[];
  };
  isFetching?: boolean;
}

export function DataTableViewOptions({ table, isFetching }: DataTableViewOptionsProps) {
  return (
    <div className="flex items-center space-x-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            role="combobox"
            size="sm"
            className={cn(
              "group flex h-6 items-center gap-1.5 rounded-sm text-xs transition",
            )}
          >
            <SlidersHorizontal className="text-muted-foreground group-hover:text-primary size-4 shrink-0 transition-all" />
            View
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[180px]">
          <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {table
            .getAllColumns()
            .filter(
              (column: any) =>
                typeof column.accessorFn !== "undefined" && column.getCanHide(),
            )
            .map((column: any) => (
              <DropdownMenuCheckboxItem
                key={column.id}
                className="capitalize"
                checked={column.getIsVisible()}
                onCheckedChange={(value: boolean) => column.toggleVisibility(!!value)}
              >
                {typeof column.columnDef.meta?.title === "string"
                  ? column.columnDef.meta.title
                  : column.id}
              </DropdownMenuCheckboxItem>
            ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {isFetching && (
        <div className="border-border-muted flex items-center rounded-md border-2 p-1.5">
          <Loader className="text-muted-foreground h-4 w-4 animate-spin" />
          <span className="sr-only">Loading...</span>
        </div>
      )}
    </div>
  );
}
