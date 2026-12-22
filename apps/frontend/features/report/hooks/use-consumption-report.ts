import { useMutation, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/features/common/hooks/query-keys";
import { generateConsumptionReport, seedSampleTagLogs } from "../service/consumption-report.service";
import { ConsumptionReportRequest } from "../types/consumption-report.types";

export const useConsumptionReport = (request: ConsumptionReportRequest | null) => {
  return useQuery({
    queryKey: queryKeys.reports.consumption(request),
    queryFn: async () => {
      const res = await generateConsumptionReport(request!);
      return res.data;
    },
    enabled: Boolean(request && request.tagIds.length > 0 && request.startDate && request.endDate),
    staleTime: 0,
  });
};

export const useSeedSampleTagLogs = () => {
  return useMutation({
    mutationFn: seedSampleTagLogs,
  });
};
