-- ViaSegura - Reforço de segurança e privacidade
-- Impede a exposição do identificador dos autores
-- das ocorrências nas consultas públicas.

BEGIN;

REVOKE SELECT ON TABLE public.occurrences
FROM anon, authenticated;

REVOKE SELECT (user_id) ON public.occurrences
FROM anon, authenticated;

GRANT SELECT (
    id,
    type,
    description,
    latitude,
    longitude,
    created_at,
    expires_at
)
ON public.occurrences
TO anon, authenticated;

COMMIT;