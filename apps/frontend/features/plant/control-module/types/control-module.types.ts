export enum ControlModuleType {
  PUMP = "PUMP",
  MOTOR = "MOTOR",
  VALVE = "VALVE",
  AGITATOR = "AGITATOR",
  PID = "PID",
  OTHER = "OTHER",
}

export interface ControlModuleResponse {
  id: number;
  name: string;
  description: string;
  controlModuleType: ControlModuleType;
  equipmentId: number;
  equipmentName: string;
}

export interface ControlModuleRequest {
  name: string;
  description: string;
  controlModuleType: ControlModuleType;
  equipmentId: number;
}

export interface BulkUpdateControlModuleRequest {
  ids: number[];
  controlModules: ControlModuleRequest[];
}
