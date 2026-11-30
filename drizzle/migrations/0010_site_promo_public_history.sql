ALTER TABLE public.site_promo ADD COLUMN status_note text;
ALTER POLICY "Public reads active promos" ON public.site_promo USING (true);
ALTER POLICY "Public reads active promos" ON public.site_promo RENAME TO "Public reads all promos";
UPDATE public.site_promo SET status_note = 'נבדק בעגלה במשלוח לישראל – עובד' WHERE code = 'BFCMSALE30';