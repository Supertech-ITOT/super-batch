import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getTagTrend } from "../service/tag-trend.service";
import { TagTrendQuery } from "../types/tag-trend.types";

export const useTagTrend = (query: TagTrendQuery | null, liveRefresh: boolean) => {
  return useQuery({
    queryKey: ["tagTrend", query] as const,
    queryFn: async () => {
      const res = await getTagTrend(query!);
      return res.data;
    },
    enabled: Boolean(query && query.tagIds.length > 0),
    staleTime: 0,
    placeholderData: keepPreviousData,
    refetchInterval: liveRefresh ? 5000 : false,
    refetchIntervalInBackground: false,
  });
};
