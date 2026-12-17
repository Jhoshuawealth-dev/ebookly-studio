CREATE TABLE public.vendor_review_history (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 submission_id uuid NOT NULL REFERENCES public.vendor_submissions(id) ON DELETE CASCADE,
 user_id uuid NOT NULL REFERENCES public.vendor_profiles(user_id) ON DELETE CASCADE,
 decision text NOT NULL CHECK (decision IN ('approved','changes_requested','rejected')),
 notes text NOT NULL DEFAULT '',
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX vendor_review_history_owner_idx ON public.vendor_review_history(user_id, created_at DESC);
CREATE INDEX vendor_review_history_submission_idx ON public.vendor_review_history(submission_id);
GRANT SELECT ON public.vendor_review_history TO authenticated;
GRANT ALL ON public.vendor_review_history TO service_role;
ALTER TABLE public.vendor_review_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authors see their editorial decisions" ON public.vendor_review_history FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.decide_vendor_submission(_submission_id uuid, _decision text, _notes text)
RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE s public.vendor_submissions; v public.vendor_profiles; new_listing uuid;
BEGIN
 IF _decision NOT IN ('approved','changes_requested','rejected') THEN RAISE EXCEPTION 'Invalid editorial decision'; END IF;
 SELECT * INTO s FROM public.vendor_submissions WHERE id = _submission_id FOR UPDATE;
 IF NOT FOUND OR s.status <> 'pending_review' THEN RAISE EXCEPTION 'Submission is not awaiting review'; END IF;
 SELECT * INTO v FROM public.vendor_profiles WHERE user_id = s.user_id;
 IF _decision = 'approved' THEN
   IF s.cover_image IS NULL OR (s.file_path IS NULL AND length(trim(s.manuscript_markdown)) < 100) THEN RAISE EXCEPTION 'Complete book and cover required'; END IF;
   INSERT INTO public.marketplace_listings (slug,title,subtitle,author,vendor_username,description,category_slug,price_cents,cover_url,preview_markdown,pages,status,owner_id,published_at)
   VALUES (coalesce(nullif(trim(both '-' from regexp_replace(lower(s.title),'[^a-z0-9]+','-','g')),''),'book') || '-' || substr(s.id::text,1,8),s.title,s.subtitle,s.author_name,v.username,s.description,s.category_slug,s.price_cents,s.cover_image,s.preview_markdown,ceil(s.word_count/250.0)::integer,'published',s.user_id,now()) RETURNING id INTO new_listing;
 END IF;
 UPDATE public.vendor_submissions SET status=_decision,reviewer_notes=left(coalesce(_notes,''),4000),reviewed_at=now(),listing_id=new_listing WHERE id=s.id;
 INSERT INTO public.vendor_review_history (submission_id,user_id,decision,notes) VALUES (s.id,s.user_id,_decision,left(coalesce(_notes,''),4000));
 RETURN new_listing;
END $$;
REVOKE EXECUTE ON FUNCTION public.decide_vendor_submission(uuid,text,text) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.decide_vendor_submission(uuid,text,text) TO service_role;

CREATE OR REPLACE FUNCTION public.set_vendor_listing_visibility(_listing_id uuid, _visible boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF (select auth.uid()) IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.vendor_submissions WHERE listing_id=_listing_id AND user_id=(select auth.uid()) AND status='approved') THEN RAISE EXCEPTION 'Only your approved books can be managed'; END IF;
 UPDATE public.marketplace_listings SET status=CASE WHEN _visible THEN 'published' ELSE 'archived' END,updated_at=now() WHERE id=_listing_id AND owner_id=(select auth.uid()) AND status IN ('published','archived');
 IF NOT FOUND THEN RAISE EXCEPTION 'Book could not be updated'; END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.set_vendor_listing_visibility(uuid,boolean) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.set_vendor_listing_visibility(uuid,boolean) TO authenticated,service_role;