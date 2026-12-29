-- Add auto_archive flag to data_retention_config (defaults to true for safety)
ALTER TABLE data_retention_config
    ADD COLUMN IF NOT EXISTS auto_archive boolean NOT NULL DEFAULT true;
