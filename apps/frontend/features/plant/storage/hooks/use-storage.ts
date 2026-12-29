import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getDataRetentionStatus, updateDataRetention } from "../services/storage.service";

const QUERY_KEY = ["dataRetention"] as const;

export const useStorageStatus = () => {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const res = await getDataRetentionStatus();
      return res.data;
    },
    staleTime: 0,
  });
};

export const useUpdateStorageRetention = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateDataRetention,
    onSuccess: (res) => {
      queryClient.setQueryData(QUERY_KEY, res.data);
    },
  });
};
