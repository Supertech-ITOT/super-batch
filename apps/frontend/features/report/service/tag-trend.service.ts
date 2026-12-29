import { format, subMinutes } from "date-fns";

import { TagLogEntry, TagTrendQuery } from "../types/tag-trend.types";
import { ApiResponse } from "@/common/types/api.types";
import api from "@/common/lib/axios";

const toLocalIso = (d: Date) => format(d, "yyyy-MM-dd'T'HH:mm:ss");

export const getTagTrend = async (query: TagTrendQuery) => {
  const params = new URLSearchParams();
  query.tagIds.forEach((id) => params.append("tagIds", String(id)));

  // When durationMinutes is set (live / preset), compute fresh window on EVERY request
  if (query.durationMinutes) {
    const now = new Date();
    params.set("startDate", toLocalIso(subMinutes(now, query.durationMinutes)));
    params.set("endDate", toLocalIso(now));
  } else {
    if (query.startDate) params.set("startDate", query.startDate);
    if (query.endDate) params.set("endDate", query.endDate);
  }

  params.set("goodQualityOnly", String(query.goodQualityOnly));

  const res = await api.get<ApiResponse<TagLogEntry[]>>(`/reports/tag-trend?${params.toString()}`);
  return res.data;
};
