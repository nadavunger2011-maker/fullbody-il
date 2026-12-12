CREATE TABLE public.cookbook_subscribers (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text NOT NULL, first_name text, marketing_consent boolean NOT NULL DEFAULT false, consent_text text NOT NULL DEFAULT 'אשמח לקבל במייל מתכונים חדשים וקודי הנחה (אפשר להסיר בכל רגע)', source text NOT NULL DEFAULT 'protein-cookbook', utm_source text, utm_medium text, utm_campaign text, utm_content text, created_at timestamptz NOT NULL DEFAULT now());
GRANT INSERT ON public.cookbook_subscribers TO anon, authenticated;
GRANT ALL ON public.cookbook_subscribers TO service_role;
ALTER TABLE public.cookbook_subscribers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors submit cookbook subscriptions" ON public.cookbook_subscribers FOR INSERT TO anon, authenticated WITH CHECK (source = 'protein-cookbook');
CREATE UNIQUE INDEX cookbook_subscribers_email_lower_idx ON public.cookbook_subscribers (lower(email));
CREATE FUNCTION public.validate_cookbook_subscriber() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
 NEW.email := lower(btrim(NEW.email));
 IF length(NEW.email)>254 OR NEW.email !~ '^[A-Za-z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$' THEN RAISE EXCEPTION 'Invalid email'; END IF;
 IF length(coalesce(NEW.first_name,''))>80 OR greatest(length(coalesce(NEW.utm_source,'')),length(coalesce(NEW.utm_medium,'')),length(coalesce(NEW.utm_campaign,'')),length(coalesce(NEW.utm_content,'')))>200 THEN RAISE EXCEPTION 'Input too long'; END IF;
 NEW.first_name := nullif(btrim(NEW.first_name),''); NEW.source := 'protein-cookbook'; NEW.consent_text := 'אשמח לקבל במייל מתכונים חדשים וקודי הנחה (אפשר להסיר בכל רגע)'; NEW.created_at := now(); RETURN NEW;
END $$;
CREATE TRIGGER validate_cookbook_subscriber BEFORE INSERT ON public.cookbook_subscribers FOR EACH ROW EXECUTE FUNCTION public.validate_cookbook_subscriber();
CREATE FUNCTION public.ignore_duplicate_cookbook_subscriber() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended(lower(NEW.email),0));
 IF EXISTS (SELECT 1 FROM public.cookbook_subscribers WHERE lower(email)=lower(NEW.email)) THEN RETURN NULL; END IF; RETURN NEW;
END $$;
CREATE TRIGGER zz_ignore_duplicate_cookbook_subscriber BEFORE INSERT ON public.cookbook_subscribers FOR EACH ROW EXECUTE FUNCTION public.ignore_duplicate_cookbook_subscriber();
REVOKE ALL ON FUNCTION public.ignore_duplicate_cookbook_subscriber() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.validate_cookbook_subscriber() FROM PUBLIC, anon, authenticated;