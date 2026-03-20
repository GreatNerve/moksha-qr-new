import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  EyeOffIcon,
} from "lucide-react";

interface DataTableColumnHeaderProps {
  column: {
    getCanSort: () => boolean;
    getIsSorted: () => boolean | "asc" | "desc" | null;
    toggleSorting: (desc: boolean) => void;
    toggleVisibility: (visible: boolean) => void;
  };
  title: string;
  className?: string;
  shortable?: boolean;
}

export function DataTableColumnHeader({
  column,
  title,
  className,
  shortable = false,
}: DataTableColumnHeaderProps) {
  const canSort =
    typeof shortable === "boolean" ? shortable : column.getCanSort();
  const isSorted = canSort ? column.getIsSorted() : null;

  return (
    <div className={cn("ms-1 flex items-center space-x-2", className)}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="data-[state=open]:bg-accent -ml-3 h-8"
          >
            <span>{title}</span>
            {canSort &&
              (isSorted === "desc" ? (
                <ArrowDownIcon className="ml-2 h-4 w-4" />
              ) : isSorted === "asc" ? (
                <ArrowUpIcon className="ml-2 h-4 w-4" />
              ) : (
                <ArrowUpDownIcon className="ml-2 h-4 w-4" />
              ))}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {canSort && (
            <>
              <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
                <ArrowUpIcon className="text-muted-foreground/70 mr-2 h-3.5 w-3.5" />
                Asc
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
                <ArrowDownIcon className="text-muted-foreground/70 mr-2 h-3.5 w-3.5" />
                Desc
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          )}
          <DropdownMenuItem onClick={() => column.toggleVisibility(false)}>
            <EyeOffIcon className="text-muted-foreground/70 mr-2 h-3.5 w-3.5" />
            Hide
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
