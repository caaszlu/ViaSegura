BEGIN;

-- Validação das ocorrências
ALTER TABLE public.occurrences
    ALTER COLUMN created_at SET NOT NULL,

    ADD CONSTRAINT occurrences_latitude_check
        CHECK (latitude BETWEEN -90 AND 90),

    ADD CONSTRAINT occurrences_longitude_check
        CHECK (longitude BETWEEN -180 AND 180),

    ADD CONSTRAINT occurrences_expiration_check
        CHECK (expires_at > created_at);

-- Validação dos contatos de emergência
ALTER TABLE public.emergency_contacts
    ADD CONSTRAINT emergency_contacts_name_check
        CHECK (TRIM(name) <> ''),

    ADD CONSTRAINT emergency_contacts_phone_check
        CHECK (TRIM(phone) <> '');

COMMIT;