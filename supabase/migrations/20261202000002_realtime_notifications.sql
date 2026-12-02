BEGIN;

CREATE OR REPLACE FUNCTION public.notify_occurrences_changed()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    PERFORM realtime.send(
        '{"changed": true}'::jsonb,
        'occurrences_changed',
        'viasegura-occurrences',
        false
    );

    RETURN NULL;
END;
$$;

REVOKE EXECUTE ON FUNCTION
    public.notify_occurrences_changed()
FROM PUBLIC, anon, authenticated;

CREATE TRIGGER on_occurrences_changed
AFTER INSERT OR UPDATE OR DELETE
ON public.occurrences
FOR EACH STATEMENT
EXECUTE FUNCTION public.notify_occurrences_changed();

COMMIT;