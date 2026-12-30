"use client";

import { memo, useCallback, useMemo, useState } from "react";
import { ChevronsUpDown, LucideIcon } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/common/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/common/components/ui/popover";
import { cn } from "@/common/lib/utils";
import { Label } from "../ui/label";

type SearchableSelectValue = number | string;

export interface SearchableSelectOption<T extends SearchableSelectValue> {
  value: T;
  label: string;
  description?: string;
  badge?: string;
  badgeClassName?: string;
  keywords?: string;
}

interface SearchableSelectProps<T extends SearchableSelectValue> {
  value?: T | T[];
  emptyValue?: T;
  onChange: (value?: T | T[]) => void;
  options: SearchableSelectOption<T>[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
  icon?: LucideIcon;
  label?: string;
  multiSelect?: boolean;
  compact?: boolean;
}

function SearchableSelect<T extends SearchableSelectValue>({
  icon: Icon,
  value,
  onChange,
  options,
  emptyValue,
  placeholder = "Select",
  searchPlaceholder = "Search...",
  emptyText = "No results found.",
  disabled,
  label,
  className,
  multiSelect = false,
  compact = false,
}: SearchableSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const triggerRef = useCallback((node: HTMLButtonElement | null) => {
    const next = node?.closest<HTMLElement>('[data-slot="dialog-content"]') ?? null;
    setContainer((prev) => (prev === next ? prev : next));
  }, []);
  const selectedValues = useMemo(() => (Array.isArray(value) ? value : value === undefined ? [] : [value]), [value]);

  const selectedLabels = useMemo(
    () => options.filter((option) => selectedValues.some((selected) => String(selected) === String(option.value))).map((option) => option.label),
    [options, selectedValues],
  );

  const isSelected = (optionValue: T) => selectedValues.some((selected) => String(selected) === String(optionValue));

  const handleSelect = (optionValue: T) => {
    if (multiSelect) {
      const nextValues = isSelected(optionValue)
        ? selectedValues.filter((selected) => String(selected) !== String(optionValue))
        : [...selectedValues, optionValue];

      onChange(nextValues);
      return;
    }

    onChange(isSelected(optionValue) ? emptyValue : optionValue);
    setOpen(false);
  };

  return (
    <div className="space-y-1">
      {label && <Label className={cn("font-medium", compact ? "text-xs" : "text-sm")}>{label}</Label>}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            ref={triggerRef}
            type="button"
            variant="outline"
            role="combobox"
            disabled={disabled}
            aria-expanded={open}
            className={cn(
              "w-full justify-between bg-card font-normal",
              compact && "h-8! px-3! text-xs!",
              selectedValues.length === 0 && "text-muted-foreground",
              className,
            )}
          >
            <div className="flex flex-1 items-center gap-2 overflow-hidden">
              {Icon && <Icon className={cn("shrink-0 text-muted-foreground", compact ? "h-3.5 w-3.5" : "h-4 w-4")} />}

              <span className="truncate">
                {multiSelect ? (selectedLabels.length === 0 ? placeholder : selectedLabels.join(", ")) : (selectedLabels[0] ?? placeholder)}
              </span>
            </div>

            <ChevronsUpDown className={cn("ml-2 shrink-0 opacity-50", compact ? "h-3.5 w-3.5" : "h-4 w-4")} />
          </Button>
        </PopoverTrigger>

        <PopoverContent
          container={container}
          align="start"
          className={cn("w-(--radix-popover-trigger-width) min-w-(--radix-popover-trigger-width) p-0", compact && " text-sm")}
        >
          <Command className="overflow-hidden gap-1.5!">
            <CommandInput placeholder={searchPlaceholder} className={compact ? "h-8! text-xs" : undefined} />
            {multiSelect && (
              <div className="flex items-center justify-between border-b bg-muted/30 px-3 py-2">
                <span className="text-xs font-medium text-muted-foreground">
                  {selectedValues.length} of {options.length} selected
                </span>

                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 rounded-md px-2.5 text-xs font-medium text-foreground hover:bg-accent"
                    onClick={() => onChange(options.map((option) => option.value))}
                    disabled={selectedValues.length === options.length}
                  >
                    Select all
                  </Button>
                  <div className="h-4 w-px bg-border" />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className={`h-7 rounded-md px-2.5 text-xs font-medium ${selectedValues.length == 0 ? "text-muted-foreground" : "text-destructive"} hover:bg-accent hover:text-foreground`}
                    onClick={() => onChange([])}
                    disabled={selectedValues.length === 0}
                  >
                    Clear
                  </Button>
                </div>
              </div>
            )}
            <CommandList className={cn("max-h-72 overflow-y-auto overscroll-contain touch-pan-y", compact && "max-h-60")}>
              <CommandEmpty>{emptyText}</CommandEmpty>
              {options.map((option) => {
                const checked = isSelected(option.value);
                const searchValue = [option.label, option.description, option.keywords].filter(Boolean).join(" ");
                return (
                  <CommandItem
                    key={String(option.value)}
                    value={searchValue}
                    data-checked={checked}
                    onSelect={() => handleSelect(option.value)}
                    className={cn(compact && "py-1.5!")}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className={cn("truncate", compact && "text-xs")}>{option.label}</span>
                        {option.badge && (
                          <span
                            className={cn(
                              "inline-flex shrink-0 items-center rounded border px-1 py-0 text-[9px] font-medium h-4",
                              option.badgeClassName,
                            )}
                          >
                            {option.badge}
                          </span>
                        )}
                      </div>
                      {option.description && (
                        <p className="truncate text-[10px] text-muted-foreground">{option.description}</p>
                      )}
                    </div>
                  </CommandItem>
                );
              })}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export default memo(SearchableSelect) as typeof SearchableSelect;
