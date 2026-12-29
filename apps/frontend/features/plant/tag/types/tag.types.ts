export enum TagDataType {
  BOOLEAN = "BOOLEAN",
  INTEGER = "INTEGER",
  LONG = "LONG",
  FLOAT = "FLOAT",
  DOUBLE = "DOUBLE",
  STRING = "STRING",
}

export enum LoggingMode {
  PERIODIC = "PERIODIC",
  ON_CHANGE = "ON_CHANGE",
}

export enum DeadbandType {
  ABSOLUTE = "ABSOLUTE",
  PERCENTAGE = "PERCENTAGE",
}

export interface TagResponse {
  id: number;
  description: string;
  tagName: string;
  dataType: TagDataType;
  controlModuleId: number;
  controlModuleName: string;
  opcUaServerConfigId: number;
  opcUaServerConfigName: string;
  nodeId: string;
  engineeringUnit?: string | null;
  isHistorized: boolean;
  loggingMode?: LoggingMode | null;
  loggingInterval?: number | null;
  deadbandValue?: number | null;
  deadbandType?: DeadbandType | null;
  trueStateText?: string | null;
  falseStateText?: string | null;
}

export interface TagRequest {
  description: string;
  tagName: string;
  dataType: TagDataType;
  controlModuleId: number;
  opcUaServerConfigId: number;
  nodeId: string;
  engineeringUnit?: string | null;
  isHistorized: boolean;
  loggingMode?: LoggingMode | null;
  loggingInterval?: number | null;
  deadbandValue?: number | null;
  deadbandType?: DeadbandType | null;
  trueStateText?: string | null;
  falseStateText?: string | null;
}

export interface BulkUpdateTagRequest {
  ids: number[];
  tag: TagRequest[];
}
