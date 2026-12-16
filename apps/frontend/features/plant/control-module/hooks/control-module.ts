import { queryKeys } from "@/features/common/hooks/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createBulkControlModule,
  createControlModules,
  deleteBulkControlModule,
  deleteControlModule,
  getControlModuleById,
  getControlModules,
  getControlModulesByEquipmentId,
  updateBulkControlModule,
  updateControlModule,
} from "../services/control-module.service";
import { invalidateQueries, queryDeps } from "@/features/common/hooks/query-deps";

export const useGetControlModules = () => {
  return useQuery({
    queryKey: queryKeys.controlModules.list(),
    queryFn: async () => {
      const res = await getControlModules();
      return res.data;
    },
    staleTime: 0,
  });
};

export const useGetControlModuleById = (id: number) => {
  return useQuery({
    queryKey: queryKeys.controlModules.detail(id),
    queryFn: async () => {
      const res = await getControlModuleById(id);
      return res.data;
    },
    staleTime: 0,
    enabled: !!id,
  });
};

export const useGetControlModuleByEquipmentId = (equipmentId?: number) => {
  return useQuery({
    queryKey: queryKeys.controlModules.byEquipment(equipmentId ?? 0),
    queryFn: async () => {
      const res = await getControlModulesByEquipmentId(equipmentId!);
      return res.data;
    },
    staleTime: 0,
    enabled: !!equipmentId,
  });
};

export const useCreateControlModule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createControlModules,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.controlModules);
    },
  });
};

export const useCreateBulkControlModule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBulkControlModule,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.controlModules);
    },
  });
};

export const useUpdateControlModule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateControlModule,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.controlModules);
    },
  });
};

export const useUpdateBulkControlModule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateBulkControlModule,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.controlModules);
    },
  });
};

export const useDeleteControlModule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteControlModule,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.controlModules);
    },
  });
};

export const useDeleteBulkControlModule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteBulkControlModule,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.controlModules);
    },
  });
};
