import { Trash2 } from "lucide-react";
import { Button } from "@/common/components/ui/button";

type Props = {
  totalCount: number;
  activeCount: number;
  onClear: () => void;
};

export function DownloadHeader({ totalCount, activeCount, onClear }: Props) {
  return (
    <div className="flex items-center justify-between border-b px-3 py-2.5">
      <div>
        <h3 className="text-sm font-semibold">Downloads</h3>

        <p className="text-[11px] text-muted-foreground">
          {totalCount} files · {activeCount} active
        </p>
      </div>

      {totalCount > activeCount && (
        <Button variant="ghost" size="sm" className="h-7 gap-1 px-2 text-xs" onClick={onClear}>
          <Trash2 className="h-3.5 w-3.5" />
          Clear
        </Button>
      )}
    </div>
  );
}
