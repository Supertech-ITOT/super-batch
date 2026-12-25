import api from "@/common/lib/axios";
import { ApiResponse } from "@/common/types/api.types";
import {
  ConsumptionReportRequest,
  ConsumptionReportResponse,
} from "../types/consumption-report.types";

export const generateConsumptionReport = async (request: ConsumptionReportRequest) => {
  const res = await api.post<ApiResponse<ConsumptionReportResponse>>("/reports/consumption", request);
  return res.data;
};
