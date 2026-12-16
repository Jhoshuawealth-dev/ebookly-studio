ALTER TABLE public.vendor_profiles ADD COLUMN logo_image text, ADD COLUMN banner_image text;
ALTER TABLE public.vendor_profiles ADD CONSTRAINT vendor_logo_size CHECK (logo_image IS NULL OR (char_length(logo_image) <= 1000000 AND logo_image ~ '^data:image/(jpeg|png|webp);base64,')), ADD CONSTRAINT vendor_banner_size CHECK (banner_image IS NULL OR (char_length(banner_image) <= 2000000 AND banner_image ~ '^data:image/(jpeg|png|webp);base64,')), ADD CONSTRAINT vendor_reserved_handles CHECK (username NOT IN ('admin','eboookly','support','help','store','vendor','marketplace','studio','factory','api')), ADD CONSTRAINT vendor_website_protocol CHECK (website = '' OR website ~ '^https://[^[:space:]]+$'), ADD CONSTRAINT vendor_social_handles CHECK (instagram ~ '^[a-zA-Z0-9_.]*$' AND x_handle ~ '^[a-zA-Z0-9_]*$');
ALTER TABLE public.vendor_submissions ADD COLUMN file_path text, ADD COLUMN file_name text NOT NULL DEFAULT '';
ALTER TABLE public.vendor_submissions ADD CONSTRAINT vendor_file_owner CHECK (file_path IS NULL OR (split_part(file_path, '/', 1) = user_id::text AND file_path ~ '\.(pdf|epub)$')), ADD CONSTRAINT vendor_cover_type CHECK (cover_image IS NULL OR cover_image ~ '^data:image/(jpeg|png|webp);base64,'), ADD CONSTRAINT vendor_book_content CHECK (file_path IS NOT NULL OR char_length(trim(manuscript_markdown)) >= 100);
CREATE POLICY "Vendors read their own private book files" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'vendor-books' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Vendors upload their own private book files" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'vendor-books' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Vendors remove their own private book files" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'vendor-books' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE OR REPLACE FUNCTION public.guard_vendor_submission()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_user = 'service_role' THEN NEW.updated_at := now(); RETURN NEW; END IF;
  IF NEW.source_project_id <> '' AND NOT EXISTS (
    SELECT 1 FROM public.user_subscriptions s WHERE s.user_id = NEW.user_id AND s.plan IN ('business','creator') AND s.status = 'active' AND s.verified_at IS NOT NULL AND s.provider_subscription_id IS NOT NULL AND s.payment_environment = 'live' AND s.period_start <= now() AND s.period_end > now()
  ) THEN RAISE EXCEPTION 'Studio books require verified commercial-use export rights'; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.status := 'pending_review'; NEW.reviewer_notes := ''; NEW.listing_id := NULL; NEW.reviewed_at := NULL; NEW.submitted_at := now();
  ELSE
    IF OLD.status NOT IN ('pending_review','changes_requested') THEN RAISE EXCEPTION 'This submission can no longer be changed'; END IF;
    IF NEW.status NOT IN ('pending_review','withdrawn') THEN RAISE EXCEPTION 'Only Eboookly editorial review can approve or reject books'; END IF;
    NEW.reviewer_notes := OLD.reviewer_notes; NEW.listing_id := OLD.listing_id; NEW.reviewed_at := OLD.reviewed_at; NEW.user_id := OLD.user_id;
    IF NEW.status = 'pending_review' THEN NEW.submitted_at := now(); END IF;
  END IF;
  NEW.updated_at := now(); RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.vendor_dashboard_counts()
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'submitted', (SELECT count(*) FROM public.vendor_submissions WHERE user_id = (select auth.uid())),
    'pending', (SELECT count(*) FROM public.vendor_submissions WHERE user_id = (select auth.uid()) AND status = 'pending_review'),
    'published', (SELECT count(*) FROM public.marketplace_listings WHERE owner_id = (select auth.uid()) AND status = 'published'),
    'sales', (SELECT coalesce(sum(sales_count),0) FROM public.marketplace_listings WHERE owner_id = (select auth.uid()) AND status = 'published')
  )
$$;
REVOKE EXECUTE ON FUNCTION public.vendor_dashboard_counts() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.vendor_dashboard_counts() TO authenticated, service_role;