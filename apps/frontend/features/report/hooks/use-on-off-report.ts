import { useMutation, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/features/common/hooks/query-keys";
import { generateOnOffReport, seedOnOffSampleTagLogs } from "../service/on-off-report.service";
import { OnOffReportRequest } from "../types/on-off-report.types";

export const useOnOffReport = (request: OnOffReportRequest | null) => {
  return useQuery({
    queryKey: queryKeys.reports.onOff(request),
    queryFn: async () => {
      const res = await generateOnOffReport(request!);
      return res.data;
    },
    enabled: Boolean(request && request.tagIds.length > 0 && request.startDate && request.endDate),
    staleTime: 0,
  });
};

export const useSeedOnOffSampleTagLogs = () => {
  return useMutation({
    mutationFn: seedOnOffSampleTagLogs,
  });
};
