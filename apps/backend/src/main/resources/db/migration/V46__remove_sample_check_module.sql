-- Reassign any existing audit logs from SAMPLE_CHECK (6) to BATCH (7)
UPDATE batch_audit
SET module_id = 7
WHERE module_id = 6
  AND EXISTS (SELECT 1 FROM module WHERE id = 7);

-- Remove permissions for the deprecated SAMPLE_CHECK (6) module
DELETE FROM permission
WHERE module_id = 6;

-- Remove the SAMPLE_CHECK (6) module
DELETE FROM module
WHERE id = 6;
