"use client";

import { memo, useMemo } from "react";
import { ArrowRight } from "lucide-react";

import { Label } from "@/common/components/ui/label";
import SearchableSelect from "@/common/components/form/searchable-select";
import { MappingRowProps } from "./mapping.types";

const MappingRow = memo(function MappingRow({ item, allMappings, options, loading, placeholder, searchPlaceholder, onUpdate }: MappingRowProps) {
  const availableOptions = useMemo(() => {
    const selectedIds = new Set(
      allMappings.filter((mapping) => mapping.sourceId !== item.sourceId && mapping.targetId != null).map((mapping) => mapping.targetId),
    );

    return options.filter((option) => option.value === item.targetId || !selectedIds.has(option.value));
  }, [allMappings, item.sourceId, item.targetId, options]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 py-1">
      <div className="min-w-0">
        <Label title={item.sourceName} className={`block truncate text-xs ${item.autoMapped ? "font-semibold text-primary" : "font-medium"}`}>
          {item.sourceName}
        </Label>
      </div>

      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />

      <div className="min-w-0">
        <SearchableSelect
          value={item.targetId ?? undefined}
          onChange={(v) => onUpdate(item.sourceId, Number(v))}
          options={availableOptions}
          placeholder={placeholder}
          searchPlaceholder={searchPlaceholder}
          disabled={loading || item.autoMapped}
          compact
        />
      </div>
    </div>
  );
});

export default MappingRow;
