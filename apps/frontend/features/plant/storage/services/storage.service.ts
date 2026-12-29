
import { ApiResponse } from "@/common/types/api.types";
import { DataRetentionStatus } from "../types/storage.types";
import api from "@/common/lib/axios";

export const getDataRetentionStatus = async () => {
  const res = await api.get<ApiResponse<DataRetentionStatus>>("/data-retention");
  return res.data;
};

export const updateDataRetention = async (retentionMonths: number) => {
  const res = await api.put<ApiResponse<DataRetentionStatus>>("/data-retention", { retentionMonths });
  return res.data;
};
