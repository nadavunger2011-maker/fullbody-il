CREATE TABLE public.impact_actions (
  action_id text PRIMARY KEY,
  campaign_name text,
  action_tracker text,
  state text,
  event_date timestamptz,
  locking_date timestamptz,
  clearing_date timestamptz,
  amount numeric,
  payout numeric,
  currency text,
  subid1 text,
  subid2 text,
  subid3 text,
  shared_id text,
  referring_type text,
  referring_url text,
  raw jsonb NOT NULL,
  synced_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.impact_actions TO authenticated;
GRANT ALL ON public.impact_actions TO service_role;
ALTER TABLE public.impact_actions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read Impact actions" ON public.impact_actions
  FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Service role manages Impact actions" ON public.impact_actions
  FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE INDEX impact_actions_event_date_idx ON public.impact_actions (event_date DESC);
CREATE INDEX impact_actions_subid1_idx ON public.impact_actions (subid1);
CREATE INDEX impact_actions_state_idx ON public.impact_actions (state);

CREATE TABLE public.impact_daily (
  date date NOT NULL,
  currency text NOT NULL DEFAULT '',
  clicks integer NOT NULL DEFAULT 0,
  actions integer NOT NULL DEFAULT 0,
  sale_amount numeric NOT NULL DEFAULT 0,
  payout numeric NOT NULL DEFAULT 0,
  synced_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (date, currency)
);
GRANT SELECT ON public.impact_daily TO authenticated;
GRANT ALL ON public.impact_daily TO service_role;
ALTER TABLE public.impact_daily ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read Impact daily" ON public.impact_daily
  FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Service role manages Impact daily" ON public.impact_daily
  FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE TABLE public.impact_clicks_daily (
  date date NOT NULL,
  subid1 text NOT NULL DEFAULT '',
  clicks integer NOT NULL DEFAULT 0,
  synced_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (date, subid1)
);
GRANT SELECT ON public.impact_clicks_daily TO authenticated;
GRANT ALL ON public.impact_clicks_daily TO service_role;
ALTER TABLE public.impact_clicks_daily ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read Impact clicks daily" ON public.impact_clicks_daily
  FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Service role manages Impact clicks daily" ON public.impact_clicks_daily
  FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE INDEX impact_clicks_daily_subid1_idx ON public.impact_clicks_daily (subid1);