"use client";

import { useMemo, useState } from "react";
import { Check, DatabaseZap, Loader2, Search, Sparkles } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import { Input } from "@/common/components/ui/input";
import { Label } from "@/common/components/ui/label";
import { Badge } from "@/common/components/ui/badge";
import { cn } from "@/common/lib/utils";
import { TagDataType, type TagResponse } from "@/features/plant/tag/types/tag.types";

const DEFAULT_ALLOWED_TYPES = new Set<TagDataType>([TagDataType.DOUBLE, TagDataType.FLOAT, TagDataType.INTEGER]);

type Props = {
  tags: TagResponse[];
  isLoading: boolean;
  selectedTagIds: number[];
  onToggle: (id: number) => void;
  onClear: () => void;
  onSeedSample?: () => void;
  isSeeding?: boolean;
  allowedTypes?: TagDataType[];
  disallowedHint?: string;
};

export default function TagMultiSelect({
  tags,
  isLoading,
  selectedTagIds,
  onToggle,
  onClear,
  onSeedSample,
  isSeeding = false,
  allowedTypes,
  disallowedHint = "Only DOUBLE/FLOAT/INTEGER allowed",
}: Props) {
  const [search, setSearch] = useState("");
  const allowedSet = useMemo(() => (allowedTypes ? new Set(allowedTypes) : DEFAULT_ALLOWED_TYPES), [allowedTypes]);

  const filteredTags = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return tags;
    return tags.filter(
      (t) => t.name.toLowerCase().includes(q) || t.tagName.toLowerCase().includes(q) || (t.controlModuleName ?? "").toLowerCase().includes(q),
    );
  }, [tags, search]);

  return (
    <div className="lg:col-span-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-semibold">
          Select Tags <span className="text-xs font-normal text-muted-foreground">({selectedTagIds.length} selected)</span>
        </Label>
        {selectedTagIds.length > 0 && (
          <button type="button" onClick={onClear} className="text-xs text-muted-foreground hover:text-foreground underline">
            Clear
          </button>
        )}
      </div>

      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tags or control module..." className="pl-8 h-9" />
      </div>

      <div className="rounded-xl border bg-muted/20 overflow-hidden">
        <div className="max-h-140 overflow-y-auto divide-y">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> Loading tags...
            </div>
          ) : filteredTags.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted-foreground">No tags found. Create a tag first under Plant Setup.</div>
          ) : (
            filteredTags.map((tag) => {
              const checked = selectedTagIds.includes(tag.id);
              const isAllowed = allowedSet.has(tag.dataType);
              return (
                <button
                  key={tag.id}
                  type="button"
                  disabled={!isAllowed}
                  onClick={() => isAllowed && onToggle(tag.id)}
                  title={!isAllowed ? disallowedHint : undefined}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors",
                    !isAllowed && "opacity-45 cursor-not-allowed",
                    checked ? "bg-primary/10" : isAllowed && "hover:bg-muted/60",
                  )}
                >
                  <div
                    className={cn(
                      "size-4 rounded border flex items-center justify-center shrink-0 transition-colors",
                      checked ? "bg-primary border-primary text-primary-foreground" : "border-input bg-background",
                    )}
                  >
                    {checked && <Check className="size-3" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-medium truncate">{tag.name}</span>
                      <Badge variant={isAllowed ? "outline" : "secondary"} className="text-[10px] px-1.5 py-0 h-4 shrink-0">
                        {tag.dataType}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {tag.tagName}
                      {tag.controlModuleName ? ` • ${tag.controlModuleName}` : ""}
                      {!isAllowed ? ` • ${disallowedHint}` : ""}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {onSeedSample && (
        <div className="rounded-xl border border-dashed bg-muted/30 p-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium flex items-center gap-1.5">
              <Sparkles className="size-3.5 text-primary shrink-0" /> Need test data?
            </p>
            <p className="text-[11px] text-muted-foreground">Seeds 60 days of hourly TagLog readings.</p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={selectedTagIds.length === 0 || isSeeding}
            onClick={onSeedSample}
            className="shrink-0 h-8 text-xs gap-1.5"
          >
            {isSeeding ? <Loader2 className="size-3.5 animate-spin" /> : <DatabaseZap className="size-3.5" />}
            Seed Sample
          </Button>
        </div>
      )}
    </div>
  );
}
