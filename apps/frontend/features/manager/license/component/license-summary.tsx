"use client";

import { Info } from "lucide-react";
import { differenceInCalendarDays, format } from "date-fns";
import { LicenseResponse, LicenseStatusConfig } from "../types/license.types";
import { Badge } from "@/common/components/ui/badge";

interface LicenseSummaryProps {
  license: LicenseResponse;
}

export default function LicenseSummary({ license }: LicenseSummaryProps) {
  const expiryDate = license.expiryDate ? new Date(license.expiryDate) : null;
  const daysRemaining = expiryDate ? differenceInCalendarDays(expiryDate, new Date()) : null;
  const clampedDays = daysRemaining !== null ? Math.max(daysRemaining, 0) : null;
  const usedUnits = license.unitCount ?? 0;
  const maxUnits = license.planMaxUnits ?? 0;
  const usagePercent = maxUnits > 0 ? Math.min(Math.round((usedUnits / maxUnits) * 100), 100) : 0;

  const daysColorClass =
    clampedDays === null
      ? ""
      : clampedDays <= 0
        ? "text-red-600 dark:text-red-400"
        : clampedDays <= 15
          ? "text-amber-600 dark:text-amber-400"
          : "text-emerald-600 dark:text-emerald-400";

  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-xs">
      <div className="border-b p-4">
        <h2 className="text-base font-semibold">License Summary</h2>
        <p className="text-xs text-muted-foreground">Plan capacity, validity, and equipment usage.</p>
      </div>

      <div className="space-y-3 p-4">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border bg-muted/15 p-3">
            <p className="text-xs text-muted-foreground">Plan</p>
            <p className="mt-1 truncate text-sm font-semibold" title={license.planName}>
              {license.planName || "-"}
            </p>
          </div>

          <div className="rounded-xl border bg-muted/15 p-3">
            <p className="text-xs text-muted-foreground">Status</p>
            <div className="mt-1">
              <Badge variant="outline" className={LicenseStatusConfig[license.status as keyof typeof LicenseStatusConfig]?.badgeClass}>
                {LicenseStatusConfig[license.status as keyof typeof LicenseStatusConfig]?.label ?? license.status}
              </Badge>
            </div>
          </div>

          <div className="rounded-xl border bg-muted/15 p-3">
            <p className="text-xs text-muted-foreground">Expiry</p>
            <p className="mt-1 text-sm font-semibold">
              {expiryDate ? format(expiryDate, "dd MMM yyyy") : "-"}
            </p>
          </div>

          <div className="rounded-xl border bg-muted/15 p-3">
            <p className="text-xs text-muted-foreground">Main Equipments</p>
            <p className="mt-1 text-sm font-semibold">{usedUnits}</p>
          </div>

          <div className="rounded-xl border bg-muted/15 p-3">
            <p className="text-xs text-muted-foreground">Max Main Equipments</p>
            <p className="mt-1 text-sm font-semibold">{maxUnits}</p>
          </div>

          <div className="rounded-xl border bg-muted/15 p-3">
            <p className="text-xs text-muted-foreground">Days Left</p>
            <p className={`mt-1 text-sm font-semibold ${daysColorClass}`}>
              {clampedDays !== null ? `${clampedDays} ${clampedDays === 1 ? "Day" : "Days"}` : "-"}
            </p>
          </div>
        </div>

        {/* Equipment Usage Bar */}
        {maxUnits > 0 && (
          <div className="rounded-xl border bg-muted/15 p-3">
            <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-muted-foreground">Equipment Capacity Used</span>
              <span className="font-semibold">
                {usedUnits} / {maxUnits} ({usagePercent}%)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full rounded-full transition-all ${
                  usagePercent >= 90 ? "bg-red-500" : usagePercent >= 75 ? "bg-amber-500" : "bg-emerald-500"
                }`}
                style={{ width: `${usagePercent}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex gap-2.5 rounded-xl border bg-muted/20 p-3">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" />
          <p className="text-xs leading-5 text-muted-foreground">
            License validation occurs automatically. Ensure the server has internet connectivity and contact your administrator for license related
            queries.
          </p>
        </div>
      </div>
    </div>
  );
}
