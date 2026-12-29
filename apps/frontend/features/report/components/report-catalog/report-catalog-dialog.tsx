"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/common/components/ui/dialog";
import { Input } from "@/common/components/ui/input";
import { ScrollArea } from "@/common/components/ui/scroll-area";
import { cn } from "@/common/lib/utils";
import { REPORT_CATALOG, REPORT_CATALOG_CATEGORIES, type ReportCatalogCategory } from "./report-catalog.config";
import ReportCatalogCard from "./report-catalog-card";
import ConsumptionReportConfig from "./consumption-report-config";
import OnOffReportConfig from "./on-off-report-config";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function ReportCatalogDialog({ open, onOpenChange }: Props) {
  const router = useRouter();
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [category, setCategory] = useState<ReportCatalogCategory>("All");
  const [search, setSearch] = useState("");

  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen);
    if (!nextOpen) setSelectedReportId(null);
  };

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return REPORT_CATALOG.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.highlights.some((h) => h.toLowerCase().includes(q))
      );
    });
  }, [category, search]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="h-[86vh]! max-h-225! w-[95vw]! max-w-5xl! overflow-hidden p-0 flex flex-col">
        <DialogTitle className="sr-only">Reports Hub</DialogTitle>

        {selectedReportId === "consumption" ? (
          <ConsumptionReportConfig onBack={() => setSelectedReportId(null)} onClose={() => handleOpenChange(false)} />
        ) : selectedReportId === "on-off" ? (
          <OnOffReportConfig onBack={() => setSelectedReportId(null)} onClose={() => handleOpenChange(false)} />
        ) : (
          <div className="flex flex-col h-full min-h-0">
            <div className="border-b px-5 py-4 pr-12 shrink-0 space-y-3">
              <div>
                <h2 className="text-lg font-semibold">Reports Hub</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Select a report to configure parameters, view analytics, and export or print PDF.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {REPORT_CATALOG_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                        category === cat
                          ? "border-primary bg-primary text-primary-foreground"
                          : "bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search reports..."
                    className="pl-8 h-8 text-xs"
                  />
                </div>
              </div>
            </div>

            <ScrollArea className="flex-1 min-h-0">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
                {filteredReports.map((report) => (
                  <ReportCatalogCard
                    key={report.id}
                    report={report}
                    onSelect={(id) => {
                      if (id === "tag-trend") {
                        handleOpenChange(false);
                        router.push("/Report/TagTrend");
                        return;
                      }
                      setSelectedReportId(id);
                    }}
                  />
                ))}
                {filteredReports.length === 0 && (
                  <div className="col-span-full py-12 text-center text-sm text-muted-foreground">
                    No reports match your search.
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
