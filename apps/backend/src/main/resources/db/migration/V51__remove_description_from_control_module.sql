-- Remove description column from control_module table
ALTER TABLE control_module
    DROP COLUMN IF EXISTS description;
