import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createTag,
  createBulkTag,
  deleteBulkTag,
  deleteTag,
  getTagById,
  getTags,
  getTagsByControlModuleId,
  updateTag,
  updateBulkTag,
} from "../services/tag.service";
import { queryKeys } from "../../../common/hooks/query-keys";
import { invalidateQueries, queryDeps } from "@/features/common/hooks/query-deps";

export const useGetTags = () => {
  return useQuery({
    queryKey: queryKeys.tags.list(),
    queryFn: async () => {
      const res = await getTags();
      return res.data;
    },
    staleTime: 0,
  });
};

export const useGetTagById = (id?: number) => {
  return useQuery({
    queryKey: queryKeys.tags.detail(id ?? 0),
    queryFn: async () => {
      const res = await getTagById(id!);
      return res.data;
    },
    staleTime: 0,
    enabled: !!id,
  });
};

export const useGetTagsByControlModuleId = (controlModuleId?: number) => {
  return useQuery({
    queryKey: queryKeys.tags.byControlModule(controlModuleId ?? 0),
    queryFn: async () => {
      const res = await getTagsByControlModuleId(controlModuleId!);
      return res.data;
    },
    staleTime: 0,
    enabled: !!controlModuleId,
  });
};

export const useCreateTag = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTag,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.tags);
    },
  });
};

export const useCreateBulkTag = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createBulkTag,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.tags);
    },
  });
};

export const useUpdateTag = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateTag,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.tags);
    },
  });
};

export const useUpdateBulkTag = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateBulkTag,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.tags);
    },
  });
};

export const useDeleteTag = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTag,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.tags);
    },
  });
};

export const useDeleteBulkTag = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteBulkTag,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.tags);
    },
  });
};
