BEGIN;

ALTER TABLE public.occurrences
ADD COLUMN IF NOT EXISTS neighborhood TEXT;

ALTER TABLE public.occurrences
ADD CONSTRAINT occurrences_neighborhood_check
CHECK (
    neighborhood IS NULL
    OR char_length(btrim(neighborhood)) BETWEEN 1 AND 100
);

CREATE INDEX IF NOT EXISTS idx_occurrences_neighborhood
ON public.occurrences (neighborhood);

GRANT SELECT (neighborhood)
ON public.occurrences
TO anon, authenticated;

COMMIT;