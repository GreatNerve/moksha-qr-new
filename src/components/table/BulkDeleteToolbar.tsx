import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

export function BulkDeleteToolbar({
  children,
  show,
  count,
  onDelete,
}: {
  children?: React.ReactNode;
  show: boolean;
  count: number;
  onDelete: () => void;
}) {
  if (!show || count === 0) return children || null;
  return (
    <div className="flex w-full items-center justify-end gap-2">
      {children}
      {/* Desktop */}
      <Button
        variant="outline"
        onClick={onDelete}
        className="hidden items-center gap-2 border-red-200 text-red-600 transition-colors hover:border-red-400 hover:bg-red-50 lg:inline-flex"
        size="sm"
      >
        <Trash2 className="h-4 w-4" />
        <span>Delete</span>
        <span className="ml-2 flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-red-600 px-2 text-xs font-bold text-white">
          {count}
        </span>
      </Button>
      {/* Mobile */}
      <div className="relative lg:hidden">
        <Button
          variant="destructive"
          onClick={onDelete}
          size="icon"
          className="h-10 w-10 p-0"
        >
          <Trash2 className="h-5 w-5" />
        </Button>
        <span
          className="absolute top-0 right-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-red-600 px-1 text-xs font-bold text-white shadow"
          style={{
            transform: "translate(35%, -35%)",
          }}
        >
          {count}
        </span>
      </div>
    </div>
  );
}