import { OpcUaAuthenticationType, OpcUaSecurityPolicy } from "@/features/plant/opcua/types/opcua.types";

export interface OpcUaConnectionTestResponse {
  message: string;
  connected: Boolean;
}

export interface OpcUaConnectionTestRequest {
  endpointUrl: string;
  username: string;
  password: string;
  authenticationType: OpcUaAuthenticationType;
  securityPolicy: OpcUaSecurityPolicy;
}

export interface OpcUaBrowseNode {
  nodeId: string;
  browseName: string;
  nodeClass: string;
  children?: OpcUaBrowseNode[] | null;
}
