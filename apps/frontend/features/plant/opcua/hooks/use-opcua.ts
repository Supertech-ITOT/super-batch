import { queryKeys } from "@/features/common/hooks/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createOpcUaServerConfig,
  deleteOpcUaServerConfig,
  getOpcUaServerConfigById,
  getOpcUaServerConfigs,
  getOpcUaServerStatuses,
  updateOpcUaServerConfig,
} from "../services/opcua.service";
import { invalidateQueries, queryDeps } from "@/features/common/hooks/query-deps";

export const useGetOpcUaServerConfigs = () => {
  return useQuery({
    queryKey: queryKeys.opcuaServerConfigs.list(),
    queryFn: async () => {
      const res = await getOpcUaServerConfigs();
      return res.data;
    },
  });
};

export const useGetOpcUaServerConfigById = (id?: number) => {
  return useQuery({
    queryKey: queryKeys.opcuaServerConfigs.detail(id ?? 0),
    queryFn: async () => {
      const res = await getOpcUaServerConfigById(id!);
      return res.data;
    },
    enabled: !!id,
  });
};

export const useCreateOpcUaServerConfig = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createOpcUaServerConfig,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.opcuaServerConfigs);
    },
  });
};

export const useUpdateOpcUaServerConfig = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateOpcUaServerConfig,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.opcuaServerConfigs);
    },
  });
};

export const useDeleteOpcUaServerConfig = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteOpcUaServerConfig,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.opcuaServerConfigs);
    },
  });
};

export const useGetOpcUaServerStatuses = (ids: number[]) => {
  return useQuery({
    queryKey: queryKeys.opcuaServerConfigs.status(ids),
    queryFn: async () => {
      const res = await getOpcUaServerStatuses(ids);
      return res.data;
    },
    enabled: ids.length > 0,
    refetchInterval: 3000,
    refetchIntervalInBackground: false,
    select: (data) =>
      data.reduce<Record<number, boolean>>((acc, item) => {
        acc[item.serverConfigId] = item.connected;
        return acc;
      }, {}),
  });
};
