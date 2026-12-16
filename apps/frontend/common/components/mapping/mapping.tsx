"use client";

import { memo, useCallback, useMemo } from "react";
import { ArrowRight } from "lucide-react";

import MappingRow from "./mapping-row";
import { MappingProps } from "./mapping.types";

const Mapping = memo(function Mapping({
  value,
  onChange,
  options,
  sourceLabel = "Source",
  targetLabel = "Target",
  placeholder = "Select",
  searchPlaceholder = "Search...",
  loading,
}: MappingProps) {
  const sortedMappings = useMemo(
    () =>
      [...value].sort((a, b) => {
        if (a.autoMapped !== b.autoMapped) {
          return a.autoMapped ? -1 : 1;
        }

        return a.sourceName.localeCompare(b.sourceName);
      }),
    [value],
  );

  const handleUpdate = useCallback(
    (id: number, targetId: number) => {
      onChange(value.map((item) => (item.sourceId === id ? { ...item, targetId } : item)));
    },
    [value, onChange],
  );

  return (
    <div className="min-w-0 space-y-1">
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 border-b pb-2">
        <span className="truncate text-xs font-semibold">{sourceLabel}</span>

        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />

        <span className="truncate text-xs font-semibold">{targetLabel}</span>
      </div>

      {sortedMappings.map((item) => (
        <MappingRow
          key={item.sourceId}
          item={item}
          allMappings={value}
          options={options}
          loading={loading}
          placeholder={placeholder}
          searchPlaceholder={searchPlaceholder}
          onUpdate={handleUpdate}
        />
      ))}
    </div>
  );
});

export default Mapping;
