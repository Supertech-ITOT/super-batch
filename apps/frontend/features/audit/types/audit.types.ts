import { getColorByText } from "@/common/utils/color.util";

export interface BatchAuditResponse {
  id: number;
  action: string;
  module: string;
  performedBy: BatchAuditUserResponse;
  performedAt: string;
  oldData: string;
  newData: string;
  entity: string;
}

export interface BatchAuditUserResponse {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface BatchAuditSearchRequest {
  search: string | null;
  moduleId: number | null;
  action: string | null;
  userId: number | null;
  fromDate: string | null;
  toDate: string | null;
  page: number;
  size: number;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export enum ActionType {
  CREATED = "CREATED",
  UPDATED = "UPDATED",
  DELETED = "DELETED",
  RECIPE_RELEASED = "RECIPE_RELEASED",
  BATCH_TRANSFERED = "BATCH_TRANSFERED",
  BATCH_START = "BATCH_START",
  BATCH_STOP = "BATCH_STOP",
  BATCH_RESUME = "BATCH_RESUME",
  BATCH_PAUSE = "BATCH_PAUSE",
  BATCH_ABORT = "BATCH_ABORT",
  BATCH_COMPLETE = "BATCH_COMPLETE",
  BATCH_READY = "BATCH_READY",
}

// Only critical actions use fixed semantic colors; all other actions use getColorByText.
export const ActionTypeBadgeStyles: Partial<Record<ActionType, string>> = {
  DELETED:
    "border-red-300 bg-red-50 text-red-700 dark:border-red-700 dark:bg-red-950/40 dark:text-red-300",
  BATCH_ABORT:
    "border-red-300 bg-red-50 text-red-700 dark:border-red-700 dark:bg-red-950/40 dark:text-red-300",
  BATCH_STOP:
    "border-orange-300 bg-orange-50 text-orange-700 dark:border-orange-700 dark:bg-orange-950/40 dark:text-orange-300",
};

export function getActionBadgeStyle(action: string): string {
  return ActionTypeBadgeStyles[action as ActionType] ?? getColorByText(action);
}