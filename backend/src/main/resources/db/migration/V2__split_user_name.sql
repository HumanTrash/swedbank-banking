ALTER TABLE app_user ADD COLUMN first_name VARCHAR(255);
ALTER TABLE app_user ADD COLUMN last_name VARCHAR(255);

UPDATE app_user
SET first_name = split_part(name, ' ', 1),
    last_name = CASE
                    WHEN position(' ' IN name) > 0
                        THEN substring(name FROM position(' ' IN name) + 1)
                    ELSE ''
                END;

ALTER TABLE app_user ALTER COLUMN first_name SET NOT NULL;
ALTER TABLE app_user ALTER COLUMN last_name SET NOT NULL;

ALTER TABLE app_user DROP COLUMN name;
