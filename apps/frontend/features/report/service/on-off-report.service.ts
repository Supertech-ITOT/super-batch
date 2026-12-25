import api from "@/common/lib/axios";
import { ApiResponse } from "@/common/types/api.types";
import { OnOffReportRequest, OnOffReportResponse } from "../types/on-off-report.types";

export const generateOnOffReport = async (request: OnOffReportRequest) => {
  const res = await api.post<ApiResponse<OnOffReportResponse>>("/reports/on-off", request);
  return res.data;
};
