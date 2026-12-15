CREATE TABLE public.vendor_profiles (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  username text NOT NULL UNIQUE CHECK (username ~ '^[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])$'),
  store_name text NOT NULL CHECK (char_length(store_name) BETWEEN 2 AND 80),
  bio text NOT NULL DEFAULT '' CHECK (char_length(bio) <= 1500),
  website text NOT NULL DEFAULT '' CHECK (char_length(website) <= 200),
  instagram text NOT NULL DEFAULT '' CHECK (char_length(instagram) <= 60),
  x_handle text NOT NULL DEFAULT '' CHECK (char_length(x_handle) <= 60),
  banner_hue integer NOT NULL DEFAULT 262 CHECK (banner_hue BETWEEN 0 AND 359),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.vendor_profiles TO anon;
GRANT SELECT, INSERT, UPDATE ON public.vendor_profiles TO authenticated;
GRANT ALL ON public.vendor_profiles TO service_role;
ALTER TABLE public.vendor_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Storefront profiles are public" ON public.vendor_profiles FOR SELECT TO anon USING (true);
CREATE POLICY "Signed-in people view storefront profiles" ON public.vendor_profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authors create their own storefront" ON public.vendor_profiles FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Authors edit their own storefront" ON public.vendor_profiles FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.guard_vendor_username()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.username <> OLD.username THEN
    RAISE EXCEPTION 'Store handles cannot be changed once claimed';
  END IF;
  IF TG_OP = 'INSERT' AND EXISTS (SELECT 1 FROM public.marketplace_listings WHERE vendor_username = NEW.username AND (owner_id IS NULL OR owner_id <> NEW.user_id)) THEN
    RAISE EXCEPTION 'This store handle is already taken';
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.guard_vendor_username() FROM public, anon, authenticated;
CREATE TRIGGER vendor_profiles_guard BEFORE INSERT OR UPDATE ON public.vendor_profiles FOR EACH ROW EXECUTE FUNCTION public.guard_vendor_username();

CREATE TABLE public.vendor_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.vendor_profiles(user_id) ON DELETE CASCADE,
  source_project_id text NOT NULL DEFAULT '',
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 160),
  subtitle text NOT NULL DEFAULT '' CHECK (char_length(subtitle) <= 200),
  author_name text NOT NULL CHECK (char_length(author_name) BETWEEN 1 AND 120),
  description text NOT NULL CHECK (char_length(description) BETWEEN 40 AND 4000),
  category_slug text NOT NULL REFERENCES public.marketplace_categories(slug),
  price_cents integer NOT NULL DEFAULT 0 CHECK (price_cents BETWEEN 0 AND 100000),
  cover_image text CHECK (cover_image IS NULL OR char_length(cover_image) <= 3000000),
  preview_markdown text NOT NULL DEFAULT '' CHECK (char_length(preview_markdown) <= 20000),
  manuscript_markdown text NOT NULL DEFAULT '' CHECK (char_length(manuscript_markdown) <= 2000000),
  word_count integer NOT NULL DEFAULT 0,
  rights_confirmed boolean NOT NULL DEFAULT false CHECK (rights_confirmed),
  status text NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review','changes_requested','approved','rejected','withdrawn')),
  reviewer_notes text NOT NULL DEFAULT '',
  listing_id uuid REFERENCES public.marketplace_listings(id) ON DELETE SET NULL,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX vendor_submissions_user_idx ON public.vendor_submissions (user_id, submitted_at DESC);
CREATE INDEX vendor_submissions_category_idx ON public.vendor_submissions (category_slug);
CREATE INDEX vendor_submissions_listing_idx ON public.vendor_submissions (listing_id);
GRANT SELECT, INSERT, UPDATE ON public.vendor_submissions TO authenticated;
GRANT ALL ON public.vendor_submissions TO service_role;
ALTER TABLE public.vendor_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Vendors see their own submissions" ON public.vendor_submissions FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Vendors submit their own books" ON public.vendor_submissions FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Vendors revise their own submissions" ON public.vendor_submissions FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.guard_vendor_submission()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_user = 'service_role' THEN NEW.updated_at := now(); RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.status := 'pending_review'; NEW.reviewer_notes := ''; NEW.listing_id := NULL; NEW.reviewed_at := NULL; NEW.submitted_at := now();
  ELSE
    IF OLD.status NOT IN ('pending_review','changes_requested') THEN
      RAISE EXCEPTION 'This submission can no longer be changed';
    END IF;
    IF NEW.status NOT IN ('pending_review','withdrawn') THEN
      RAISE EXCEPTION 'Only Eboookly editorial review can approve or reject books';
    END IF;
    NEW.reviewer_notes := OLD.reviewer_notes; NEW.listing_id := OLD.listing_id; NEW.reviewed_at := OLD.reviewed_at; NEW.user_id := OLD.user_id;
    IF NEW.status = 'pending_review' THEN NEW.submitted_at := now(); END IF;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER vendor_submissions_guard BEFORE INSERT OR UPDATE ON public.vendor_submissions FOR EACH ROW EXECUTE FUNCTION public.guard_vendor_submission();