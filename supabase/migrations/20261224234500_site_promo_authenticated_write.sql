-- Allow the signed-in admin to manage promo codes from the dashboard
-- (AdminPromoCodes tab). Public read stays as-is: the coupon page and
-- prerender read site_promo anonymously and filter active + unexpired.
-- Follows the existing admin-table pattern (ad_spend, recipes).

ALTER TABLE public.site_promo ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can manage site_promo" ON public.site_promo;

CREATE POLICY "Authenticated users can manage site_promo" ON public.site_promo
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
