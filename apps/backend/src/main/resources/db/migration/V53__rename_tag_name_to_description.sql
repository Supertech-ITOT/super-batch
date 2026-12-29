-- Rename tag.name column to tag.description
ALTER TABLE tag
    RENAME COLUMN name TO description;
