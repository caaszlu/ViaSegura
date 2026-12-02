-- Fix search_path for clean_expired_occurrences function
CREATE OR REPLACE FUNCTION public.clean_expired_occurrences()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  DELETE FROM public.occurrences WHERE expires_at < NOW();
$$;