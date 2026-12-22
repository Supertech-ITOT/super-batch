"use client";

import { useMemo, useState } from "react";
import { useGetBatchAudits } from "../hook/use-batch-audit";
import { useDebounce } from "../hook/use-debaounce-audit";
import columns from "./columns";
import AuditFilter, { AuditFilterValue } from "./audit-filter";
import AuditSkeleton from "./audit-skeleton";
import AuditDetailCard from "./audit-detail-card";
import FeedbackState from "@/common/components/feedback-state";
import { DataTable } from "@/common/components/data-table/data-table";
import { Dialog, DialogContent, DialogTitle } from "@/common/components/ui/dialog";
import { useIsMobile } from "@/common/hooks/use-mobile";
import { INITIAL_AUDIT_FILTER, toBatchAuditSearchRequest } from "./audit-filter.constants";

const PAGE_SIZE = 10;
export default function AuditView() {
  const [page, setPage] = useState(0);
  const [selectedAuditId, setSelectedAuditId] = useState<number | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [filter, setFilter] = useState<AuditFilterValue>(INITIAL_AUDIT_FILTER);
  const isStackedView = useIsMobile(1535);
  const debouncedFilter = useDebounce(filter, 500);
  const searchRequest = useMemo(() => toBatchAuditSearchRequest(debouncedFilter, page, PAGE_SIZE), [debouncedFilter, page]);
  const { data: audits, isLoading, isError } = useGetBatchAudits(searchRequest);

  const selectedAuditExists = audits?.content?.some((audit) => audit.id === selectedAuditId);
  const activeAuditId = selectedAuditExists ? selectedAuditId : (audits?.content?.[0]?.id ?? null);

  const handleFilterChange = (nextFilter: AuditFilterValue) => {
    setPage(0);
    setFilter(nextFilter);
  };
  const resetFilter = () => {
    setFilter(INITIAL_AUDIT_FILTER);
    setPage(0);
  };

  const handleRowClick = (auditId: number) => {
    setSelectedAuditId(auditId);
    if (isStackedView) {
      setDetailDialogOpen(true);
    }
  };

  if (isLoading) {
    return <AuditSkeleton />;
  }
  if (isError) {
    return <FeedbackState variant="error" />;
  }
  if (!audits) {
    return <FeedbackState variant="empty" />;
  }

  return (
    <div className="grid min-h-0 w-full grid-cols-1 gap-2 overflow-hidden h-full flex-1 2xl:grid-cols-[minmax(0,7fr)_minmax(320px,3fr)]">
      <DataTable
        pageSize={PAGE_SIZE}
        columns={columns}
        onRowClick={(audit) => handleRowClick(audit.id)}
        isRowSelected={(audit) => audit.id === activeAuditId}
        toolbar={() => <AuditFilter filter={filter} onFilterChange={handleFilterChange} onReset={resetFilter} />}
        data={audits.content}
        serverPagination={{
          pageIndex: audits.number,
          pageCount: audits.totalPages,
          onPageChange: setPage,
        }}
        rowClassName="h-12"
      />

      <div className="hidden min-h-0 min-w-0 overflow-hidden 2xl:block">
        <AuditDetailCard id={activeAuditId} />
      </div>

      <Dialog open={isStackedView && detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="flex h-[85vh] max-h-[85vh] w-[calc(100%-1.5rem)] max-w-2xl flex-col overflow-hidden p-0">
          <DialogTitle className="sr-only">Audit Details</DialogTitle>
          <div className="min-h-0 flex-1 overflow-hidden">
            <AuditDetailCard id={activeAuditId} />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
