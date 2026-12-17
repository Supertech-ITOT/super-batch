import { useMutation, useQueryClient } from "@tanstack/react-query";
import { OpcUaConnectionTestRequest } from "../types/opcua-connection.types";
import { testOpcUaConnection } from "../service/opcua-connection.service";
import { invalidateQueries, queryDeps } from "@/features/common/hooks/query-deps";

export const useTestOpcUaConnection = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: testOpcUaConnection,
    onSuccess: async () => {
      await invalidateQueries(queryClient, queryDeps.opcuaTestConnection);
    },
  });
};
