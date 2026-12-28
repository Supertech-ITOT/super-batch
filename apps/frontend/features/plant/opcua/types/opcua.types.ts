export enum OpcUaAuthenticationType {
  ANONYMOUS = "ANONYMOUS",
  USERNAME_PASSWORD = "USERNAME_PASSWORD",
}

export enum OpcUaSecurityPolicy {
  NONE = "NONE",
  BASIC128RSA15 = "BASIC128RSA15",
  BASIC256 = "BASIC256",
  BASIC256SHA256 = "BASIC256SHA256",
  AES128_SHA256_RSAOAEP = "AES128_SHA256_RSAOAEP",
  AES256_SHA256_RSAPSS = "AES256_SHA256_RSAPSS",
}

export interface OpcUaServerConfigResponse {
  id: number;
  name: string;
  endpointUrl: string;
  authenticationType: OpcUaAuthenticationType;
  username: string | null;
  securityPolicy: OpcUaSecurityPolicy;
  scanRate: number;
  createdAt: string;
  updatedAt: string;
}

export interface OpcUaServerConfigRequest {
  name: string;
  endpointUrl: string;
  authenticationType: OpcUaAuthenticationType;
  username?: string | null;
  password?: string | null;
  securityPolicy: OpcUaSecurityPolicy;
  scanRate: number;
}

export interface OpcUaServerStatusResponse {
  serverConfigId: number;
  connected: boolean;
}
