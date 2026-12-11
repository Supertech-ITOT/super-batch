export interface CheckParameterOption {
  id: number;
  value: string;
  isAllowed: boolean;
}

export interface CheckParameterMaterial {
  id: number;
  name: string;
}

export interface CheckParameterResponse {
  id: number;
  name: string;
  product: CheckParameterMaterial[];
  type: CheckParameterType;
  min: number;
  max: number;
  isMinMax: boolean;
  options: CheckParameterOption[];
}

export interface CheckParameterRequest {
  name: string;
  materialIds: number[];
  type: CheckParameterType;
  min?: number;
  max?: number;
  isMinMax: boolean;
  allowedOptions?: string[];
  notAllowedOptions?: string[];
}

export enum CheckParameterType {
  QUANTITATIVE = "QUANTITATIVE",
  QUALITATIVE = "QUALITATIVE",
}

export const CheckParameterTypeBadgeStyles = {
  QUANTITATIVE:
    "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800",

  QUALITATIVE:
    "bg-green-100 text-green-800 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800",
} as const;

export const CheckParameterTypePDFBadgeStyles = {
  QUANTITATIVE: {
    backgroundColor: "#DBEAFE",
    color: "#1E40AF",
  },
  QUALITATIVE: {
    backgroundColor: "#DCFCE7",
    color: "#166534",
  },
} as const;