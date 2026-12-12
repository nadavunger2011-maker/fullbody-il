REVOKE SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.cookbook_subscribers FROM anon, authenticated;
GRANT INSERT ON public.cookbook_subscribers TO anon, authenticated;