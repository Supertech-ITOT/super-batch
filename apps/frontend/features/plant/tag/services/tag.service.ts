import { ApiResponse } from "@/common/types/api.types";
import { BulkUpdateTagRequest, TagRequest, TagResponse } from "../types/tag.types";
import api from "@/common/lib/axios";

export const getTags = async () => {
  const res = await api.get<ApiResponse<TagResponse[]>>("/tags");
  return res.data;
};

export const getTagById = async (id: number) => {
  const res = await api.get<ApiResponse<TagResponse>>(`/tags/${id}`);
  return res.data;
};

export const getTagsByControlModuleId = async (controlModuleId: number) => {
  const res = await api.get<ApiResponse<TagResponse[]>>(`/tag/control-Module/${controlModuleId}`);
  return res.data;
};

export const createTag = async (data: TagRequest) => {
  const res = await api.post<ApiResponse<null>>("/tags", data);
  return res.data;
};

export const createBulkTag = async (data: TagRequest[]) => {
  const res = await api.post<ApiResponse<null>>("/tags/bulk", data);
  return res.data;
};

export const updateTag = async ({ id, data }: { id: number; data: TagRequest }) => {
  const res = await api.put<ApiResponse<null>>(`/tags/${id}`, data);
  return res.data;
};

export const updateBulkTag = async (data: BulkUpdateTagRequest) => {
  const res = await api.put<ApiResponse<null>>("/tags/bulk", data);
  return res.data;
};

export const deleteTag = async ({ id }: { id: number }) => {
  const res = await api.delete<ApiResponse<null>>(`/tags/${id}`);
  return res.data;
};

export const deleteBulkTag = async (ids: number[]) => {
  const res = await api.delete<ApiResponse<null>>("/tags/bulk", { data: ids });
  return res.data;
};
