-- Remove description column from tag table
ALTER TABLE tag
    DROP COLUMN IF EXISTS description;
