import api from "@/common/lib/axios";
import { ApiResponse } from "@/common/types/api.types";
import {
  ConsumptionReportRequest,
  ConsumptionReportResponse,
  ConsumptionSampleSeedRequest,
  ConsumptionSampleSeedResponse,
} from "../types/consumption-report.types";

export const generateConsumptionReport = async (request: ConsumptionReportRequest) => {
  const res = await api.post<ApiResponse<ConsumptionReportResponse>>("/reports/consumption", request);
  return res.data;
};

export const seedSampleTagLogs = async (request: ConsumptionSampleSeedRequest) => {
  const res = await api.post<ApiResponse<ConsumptionSampleSeedResponse>>("/reports/consumption/seed-sample", request);
  return res.data;
};
