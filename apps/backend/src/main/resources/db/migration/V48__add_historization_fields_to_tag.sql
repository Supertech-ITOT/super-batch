-- Add optional engineering unit and historization configuration fields to tag table
ALTER TABLE tag
    ADD COLUMN IF NOT EXISTS engineering_unit varchar(100),
    ADD COLUMN IF NOT EXISTS is_historized boolean NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS logging_mode varchar(50),
    ADD COLUMN IF NOT EXISTS logging_interval integer,
    ADD COLUMN IF NOT EXISTS deadband_value double precision,
    ADD COLUMN IF NOT EXISTS deadband_type varchar(50),
    ADD COLUMN IF NOT EXISTS scan_rate integer,
    ADD COLUMN IF NOT EXISTS true_state_text varchar(255),
    ADD COLUMN IF NOT EXISTS false_state_text varchar(255);
