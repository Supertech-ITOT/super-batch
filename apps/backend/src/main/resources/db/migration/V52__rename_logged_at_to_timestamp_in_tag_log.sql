-- Rename logged_at column and indexes to timestamp in tag_log
ALTER TABLE tag_log
    RENAME COLUMN logged_at TO timestamp;

ALTER INDEX IF EXISTS idx_tag_log_tag_id_logged_at
    RENAME TO idx_tag_log_tag_id_timestamp;

ALTER INDEX IF EXISTS idx_tag_log_logged_at
    RENAME TO idx_tag_log_timestamp;
