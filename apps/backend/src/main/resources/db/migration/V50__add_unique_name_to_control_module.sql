-- Enforce global case-insensitive uniqueness on active control module names
CREATE UNIQUE INDEX IF NOT EXISTS uk_control_module_name_active
    ON control_module (lower(name))
    WHERE deleted = false;
