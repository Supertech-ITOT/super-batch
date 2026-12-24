import api from "@/common/lib/axios";
import { ApiResponse } from "@/common/types/api.types";
import { ConsumptionSampleSeedResponse } from "../types/consumption-report.types";
import { OnOffReportRequest, OnOffReportResponse, OnOffSampleSeedRequest } from "../types/on-off-report.types";

export const generateOnOffReport = async (request: OnOffReportRequest) => {
  const res = await api.post<ApiResponse<OnOffReportResponse>>("/reports/on-off", request);
  return res.data;
};

export const seedOnOffSampleTagLogs = async (request: OnOffSampleSeedRequest) => {
  const res = await api.post<ApiResponse<ConsumptionSampleSeedResponse>>("/reports/on-off/seed-sample", request);
  return res.data;
};
