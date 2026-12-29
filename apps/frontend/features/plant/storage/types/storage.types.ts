export interface PartitionStorage {
  tableName: string;
  monthLabel: string;
  periodStart: string;
  sizeBytes: number;
  estimatedRows: number;
  inProgress: boolean;
}

export interface DataRetentionStatus {
  retentionMonths: number;
  lastCleanupAt: string | null;
  databaseSizeBytes: number;
  totalSizeBytes: number;
  totalEstimatedRows: number;
  partitions: PartitionStorage[];
}
