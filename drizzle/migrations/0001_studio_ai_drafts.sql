CREATE TABLE public.studio_ai_drafts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 project_id uuid NOT NULL,
 brief jsonb NOT NULL DEFAULT '{}'::jsonb,
 outline jsonb NOT NULL DEFAULT '[]'::jsonb,
 approved boolean NOT NULL DEFAULT false,
 results jsonb NOT NULL DEFAULT '{}'::jsonb,
 state text NOT NULL DEFAULT 'idle' CHECK (state IN ('idle', 'running', 'failed')),
 operation text NOT NULL DEFAULT '',
 request_id uuid,
 error_message text NOT NULL DEFAULT '',
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(user_id, project_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.studio_ai_drafts TO authenticated;
GRANT ALL ON public.studio_ai_drafts TO service_role;
ALTER TABLE public.studio_ai_drafts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authors manage own AI drafts" ON public.studio_ai_drafts FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);