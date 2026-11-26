CREATE TABLE public.site_promo (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  active boolean NOT NULL DEFAULT true,
  code text NOT NULL,
  headline text NOT NULL,
  detail text,
  expires_at timestamptz NOT NULL,
  target_url text NOT NULL,
  sub_id text NOT NULL DEFAULT 'site-dealbox',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_promo TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_promo TO authenticated;
GRANT ALL ON public.site_promo TO service_role;
ALTER TABLE public.site_promo ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads active promos" ON public.site_promo FOR SELECT TO anon, authenticated USING (active = true AND expires_at > now());
CREATE POLICY "Admins manage promos" ON public.site_promo FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Service role manages promos" ON public.site_promo FOR ALL TO service_role USING (true) WITH CHECK (true);