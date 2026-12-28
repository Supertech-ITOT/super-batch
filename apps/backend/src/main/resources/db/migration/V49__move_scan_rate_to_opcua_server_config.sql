-- Move scan_rate from tag to opcua_server_config with default 1000ms
ALTER TABLE tag
    DROP COLUMN IF EXISTS scan_rate;

ALTER TABLE opcua_server_config
    ADD COLUMN IF NOT EXISTS scan_rate integer NOT NULL DEFAULT 1000;
