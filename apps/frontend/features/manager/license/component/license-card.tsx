"use client";

import { useState } from "react";
import { Check, Copy, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/common/components/ui/button";
import { getLicenseInfo, LicenseResponse, LicenseStatusConfig } from "../types/license.types";
import LicenseActions from "./license-actions";
import LicenseSummary from "./license-summary";

interface LicenseCardProps {
  license: LicenseResponse;
}

function maskValue(value: string | number | null): string {
  if (value === null || value === undefined || value === "") return "-";
  const str = String(value);
  if (str.length <= 4) return "•".repeat(str.length);
  return `${"•".repeat(Math.min(str.length - 4, 12))}${str.slice(-4)}`;
}

export default function LicenseCard({ license }: LicenseCardProps) {
  const [showAllSensitive, setShowAllSensitive] = useState(false);
  const [revealedFields, setRevealedFields] = useState<Record<string, boolean>>({});
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const licenseInfo = getLicenseInfo(license);
  const statusConfig = LicenseStatusConfig[license.status];
  const StatusIcon = statusConfig.icon;

  const isFieldVisible = (label: string, sensitive?: boolean) =>
    !sensitive || showAllSensitive || !!revealedFields[label];

  const toggleField = (label: string) => {
    setRevealedFields((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const handleToggleAll = () => {
    const next = !showAllSensitive;
    setShowAllSensitive(next);
    if (!next) setRevealedFields({});
  };

  const handleCopy = async (label: string, value: string | number | null) => {
    if (value === null || value === undefined || value === "") return;
    try {
      await navigator.clipboard.writeText(String(value));
      setCopiedField(label);
      toast.success(`${label} copied to clipboard.`);
      setTimeout(() => setCopiedField((curr) => (curr === label ? null : curr)), 2000);
    } catch {
      toast.error(`Unable to copy ${label}.`);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-4">
      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        {/* License Overview */}
        <div className="min-w-0 overflow-hidden rounded-2xl border bg-card shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b p-4">
            <div>
              <h2 className="text-base font-semibold">License Overview</h2>
              <p className="text-xs text-muted-foreground">
                Sensitive license details are hidden by default.
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={handleToggleAll}
            >
              {showAllSensitive ? (
                <>
                  <EyeOff className="size-3.5" />
                  Hide Details
                </>
              ) : (
                <>
                  <Eye className="size-3.5" />
                  Show Details
                </>
              )}
            </Button>
          </div>

          <div className="min-w-0 p-4">
            {/* Status Banner */}
            <div className={`mb-4 flex min-w-0 items-center justify-between gap-3 rounded-xl border p-3.5 ${statusConfig.bgClass}`}>
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-background/70">
                  <StatusIcon className={`size-5 ${statusConfig.iconClass}`} />
                </div>

                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">License Status</p>
                  <p className={`text-sm font-semibold ${statusConfig.iconClass}`}>{statusConfig.label}</p>
                </div>
              </div>

              {license.planName && (
                <div className="hidden shrink-0 text-right sm:block">
                  <p className="text-[11px] text-muted-foreground">Active Plan</p>
                  <p className="text-sm font-semibold">{license.planName}</p>
                </div>
              )}
            </div>

            {/* License Details */}
            <div className="divide-y rounded-xl border">
              {licenseInfo.map(({ label, value, icon: Icon, mono, copy, sensitive }) => {
                const hasValue = value !== null && value !== undefined && value !== "";
                const visible = isFieldVisible(label, sensitive);
                const displayValue = hasValue ? (visible ? String(value) : maskValue(value)) : "-";

                return (
                  <div
                    key={label}
                    className="grid min-w-0 grid-cols-1 items-center gap-2 px-3.5 py-3 transition-colors hover:bg-muted/30 sm:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]"
                  >
                    {/* Label */}
                    <div className="flex min-w-0 items-center gap-2">
                      <Icon className="size-4 shrink-0 text-muted-foreground" />
                      <p className="min-w-0 wrap-break-word text-sm text-muted-foreground">{label}</p>
                    </div>

                    {/* Value + Controls */}
                    <div className="flex min-w-0 items-center justify-between gap-2 sm:justify-end">
                      <p
                        className={`min-w-0 whitespace-normal wrap-break-word text-left text-xs font-medium sm:text-right ${
                          mono ? "font-mono wrap-anywhere" : ""
                        } ${!visible && hasValue ? "tracking-wider text-muted-foreground" : ""}`}
                        title={visible ? String(value ?? "-") : "Hidden sensitive value"}
                      >
                        {displayValue}
                      </p>

                      {hasValue && (sensitive || copy) && (
                        <div className="flex shrink-0 items-center gap-1">
                          {sensitive && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-7 text-muted-foreground hover:text-foreground"
                              aria-label={visible ? `Hide ${label}` : `Show ${label}`}
                              title={visible ? `Hide ${label}` : `Show ${label}`}
                              onClick={() => toggleField(label)}
                            >
                              {visible ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                            </Button>
                          )}

                          {copy && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-7 text-muted-foreground hover:text-foreground"
                              aria-label={`Copy ${label}`}
                              title={`Copy ${label}`}
                              onClick={() => handleCopy(label, value)}
                            >
                              {copiedField === label ? (
                                <Check className="size-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="size-3.5" />
                              )}
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side */}
        <div className="min-w-0 space-y-4">
          <LicenseActions />
          <LicenseSummary license={license} />
        </div>
      </div>
    </div>
  );
}
