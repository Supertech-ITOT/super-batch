
import { ApiResponse } from "@/common/types/api.types";
import { DataRetentionStatus } from "../types/storage.types";
import api from "@/common/lib/axios";

export const getDataRetentionStatus = async () => {
  const res = await api.get<ApiResponse<DataRetentionStatus>>("/data-retention");
  return res.data;
};

export const updateDataRetention = async (payload: { retentionMonths: number }) => {
  const res = await api.put<ApiResponse<DataRetentionStatus>>("/data-retention", payload);
  return res.data;
};

export const createDbBackup = async () => {
  const res = await api.post<ApiResponse<DataRetentionStatus>>("/data-retention/db-backups");
  return res.data;
};

export const downloadDbBackupFile = async (fileName: string) => {
  const res = await api.get(`/data-retention/db-backups/${encodeURIComponent(fileName)}`, {
    responseType: "blob",
  });
  const url = URL.createObjectURL(res.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
};

export const deleteDbBackupFile = async (fileName: string) => {
  const res = await api.delete<ApiResponse<DataRetentionStatus>>(
    `/data-retention/db-backups/${encodeURIComponent(fileName)}`
  );
  return res.data;
};
