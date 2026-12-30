import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { AnimatedCounter } from "@/common/components/animated-counter";
import { cn } from "@/common/lib/utils";

type ReportKpiCardProps = {
  label: string;
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  unit?: string;
  formatValue?: (current: number) => string;
  subtitle?: ReactNode;
  subtitleTitle?: string;
  icon: LucideIcon;
  iconClassName?: string;
  iconContainerClassName?: string;
};

export function ReportKpiCard({
  label,
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  unit,
  formatValue,
  subtitle,
  subtitleTitle,
  icon: Icon,
  iconClassName = "text-primary",
  iconContainerClassName = "bg-primary/10 border-primary/20",
}: ReportKpiCardProps) {
  return (
    <div className="flex items-center gap-3.5 rounded-2xl border bg-card p-3.5 sm:p-4 shadow-xs min-w-0">
      <div
        className={cn(
          "flex size-12 shrink-0 items-center justify-center rounded-xl border sm:size-13",
          iconContainerClassName,
        )}
      >
        <Icon className={cn("size-6", iconClassName)} strokeWidth={2} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-xl font-bold leading-tight tracking-tight tabular-nums sm:text-2xl truncate">
          <AnimatedCounter
            value={value}
            decimals={decimals}
            prefix={prefix}
            suffix={suffix}
            formatValue={formatValue}
          />
          {unit && <span className="ml-1 text-xs font-medium text-muted-foreground">{unit}</span>}
        </p>
        {subtitle && (
          <div className="mt-1 truncate text-[11px] text-muted-foreground" title={subtitleTitle}>
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}
