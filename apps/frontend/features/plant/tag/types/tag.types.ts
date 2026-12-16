export enum TagDataType {
  BOOLEAN = "BOOLEAN",
  INTEGER = "INTEGER",
  LONG = "LONG",
  FLOAT = "FLOAT",
  DOUBLE = "DOUBLE",
  STRING = "STRING",
}

export interface TagResponse {
  id: number;
  name: string;
  tagName: string;
  description: string;
  dataType: TagDataType;
  controlModuleId: number;
  controlModuleName: string;
  opcUaServerConfigId: number;
  opcUaServerConfigName: string;
  nodeId: string;
}

export interface TagRequest {
  name: string;
  tagName: string;
  description: string;
  dataType: TagDataType;
  controlModuleId: number;
  opcUaServerConfigId: number;
  nodeId: string;
}

export interface BulkUpdateTagRequest {
  ids: number[];
  tag: TagRequest[];
}
