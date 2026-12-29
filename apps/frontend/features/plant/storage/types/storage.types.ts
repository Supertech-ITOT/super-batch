export interface PartitionStorage {
  tableName: string;
  monthLabel: string;
  periodStart: string;
  sizeBytes: number;
  estimatedRows: number;
  inProgress: boolean;
}

export interface ArchiveFile {
  fileName: string;
  sizeBytes: number;
  archivedAt: string;
}

export interface DataRetentionStatus {
  retentionMonths: number;
  dbBackupDirectory: string;
  lastCleanupAt: string | null;
  databaseSizeBytes: number;
  totalSizeBytes: number;
  totalEstimatedRows: number;
  partitions: PartitionStorage[];
  dbBackups: ArchiveFile[];
}
