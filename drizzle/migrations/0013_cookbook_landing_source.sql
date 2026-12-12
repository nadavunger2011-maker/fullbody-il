CREATE OR REPLACE FUNCTION public.validate_cookbook_subscriber() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
 NEW.email := lower(btrim(NEW.email));
 IF length(NEW.email)>254 OR NEW.email !~ '^[A-Za-z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$' THEN RAISE EXCEPTION 'Invalid email'; END IF;
 IF length(coalesce(NEW.first_name,''))>80 OR greatest(length(coalesce(NEW.utm_source,'')),length(coalesce(NEW.utm_medium,'')),length(coalesce(NEW.utm_campaign,'')),length(coalesce(NEW.utm_content,'')))>200 THEN RAISE EXCEPTION 'Input too long'; END IF;
 IF NEW.source NOT IN ('protein-cookbook','protein-desserts') OR NEW.source IS NULL THEN RAISE EXCEPTION 'Invalid source'; END IF;
 NEW.first_name := nullif(btrim(NEW.first_name),''); NEW.consent_text := 'אשמח לקבל במייל מתכונים חדשים וקודי הנחה (אפשר להסיר בכל רגע)'; NEW.created_at := now(); RETURN NEW;
END $$;
ALTER POLICY "Visitors submit cookbook subscriptions" ON public.cookbook_subscribers WITH CHECK (source IN ('protein-cookbook','protein-desserts'));
REVOKE ALL ON FUNCTION public.validate_cookbook_subscriber() FROM PUBLIC,anon,authenticated;