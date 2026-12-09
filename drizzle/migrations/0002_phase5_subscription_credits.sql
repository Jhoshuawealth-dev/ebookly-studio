CREATE TABLE public.subscription_plans (
 plan text PRIMARY KEY CHECK (plan IN ('free','personal','business','creator')),
 monthly_price_cents integer NOT NULL CHECK (monthly_price_cents >= 0),
 monthly_credits integer NOT NULL CHECK (monthly_credits >= 0),
 monthly_projects integer NOT NULL CHECK (monthly_projects > 0),
 full_exports boolean NOT NULL DEFAULT false,
 export_rights text NOT NULL DEFAULT 'preview',
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.subscription_plans TO anon, authenticated;
GRANT ALL ON public.subscription_plans TO service_role;
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published plan allowances" ON public.subscription_plans FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.subscription_plans (plan,monthly_price_cents,monthly_credits,monthly_projects,full_exports,export_rights) VALUES
 ('free',0,50,3,false,'preview'),('personal',999,500,15,true,'personal'),('business',1599,1500,50,true,'commercial'),('creator',2999,4000,150,true,'commercial');
COMMENT ON TABLE public.subscription_plans IS 'Configurable initial allowances, not unlimited AI. Official prices remain fixed. Monthly project limit governs AI-enabled projects while manuscripts remain browser-local.';
CREATE TABLE public.ai_credit_costs (
 operation text PRIMARY KEY CHECK (operation IN ('ideas','titles','research','outline','chapter','edit','cover')),
 credits integer NOT NULL CHECK (credits > 0)
);
GRANT SELECT ON public.ai_credit_costs TO anon, authenticated;
GRANT ALL ON public.ai_credit_costs TO service_role;
ALTER TABLE public.ai_credit_costs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published AI credit costs" ON public.ai_credit_costs FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.ai_credit_costs VALUES ('ideas',2),('titles',2),('research',5),('outline',2),('chapter',10),('edit',3),('cover',25);
CREATE TABLE public.user_subscriptions (
 user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
 plan text NOT NULL DEFAULT 'free' REFERENCES public.subscription_plans(plan),
 status text NOT NULL DEFAULT 'free' CHECK (status IN ('free','active','past_due','canceled','expired')),
 provider text,
 provider_subscription_id text UNIQUE,
 payment_environment text CHECK (payment_environment IN ('sandbox','live')),
 verified_at timestamptz,
 period_start timestamptz,
 period_end timestamptz,
 cancel_at_period_end boolean NOT NULL DEFAULT false,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.user_subscriptions TO authenticated;
GRANT ALL ON public.user_subscriptions TO service_role;
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own subscription read" ON public.user_subscriptions FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE TABLE public.user_credits (
 user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
 balance integer NOT NULL DEFAULT 0 CHECK (balance >= 0),
 allowance integer NOT NULL DEFAULT 0 CHECK (allowance >= 0),
 period_start timestamptz NOT NULL,
 period_end timestamptz NOT NULL,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.user_credits TO authenticated;
GRANT ALL ON public.user_credits TO service_role;
ALTER TABLE public.user_credits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own credits read" ON public.user_credits FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE TABLE public.credit_transactions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 request_id uuid UNIQUE,
 project_id uuid,
 operation text NOT NULL,
 amount integer NOT NULL,
 balance_after integer NOT NULL CHECK (balance_after >= 0),
 state text NOT NULL DEFAULT 'completed' CHECK (state IN ('reserved','completed','failed','unknown','refunded')),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.credit_transactions TO authenticated;
GRANT ALL ON public.credit_transactions TO service_role;
ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own credit history" ON public.credit_transactions FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE INDEX credit_history_owner ON public.credit_transactions(user_id,created_at DESC);
CREATE TABLE public.billing_invoices (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 provider_invoice_id text NOT NULL UNIQUE,
 amount_cents integer NOT NULL CHECK (amount_cents >= 0),
 currency text NOT NULL DEFAULT 'USD',
 status text NOT NULL,
 receipt_url text,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.billing_invoices TO authenticated;
GRANT ALL ON public.billing_invoices TO service_role;
ALTER TABLE public.billing_invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own invoice read" ON public.billing_invoices FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE TABLE public.ai_project_usage (
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 project_id uuid NOT NULL,
 period_start timestamptz NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (user_id,project_id,period_start)
);
GRANT SELECT ON public.ai_project_usage TO authenticated;
GRANT ALL ON public.ai_project_usage TO service_role;
ALTER TABLE public.ai_project_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own project usage" ON public.ai_project_usage FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE OR REPLACE FUNCTION public.ensure_billing_account(_user_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s public.user_subscriptions; p public.subscription_plans; c public.user_credits; chosen text := 'free'; start_at timestamptz; end_at timestamptz; delta integer;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended(_user_id::text, 5));
 INSERT INTO public.user_subscriptions(user_id) VALUES (_user_id) ON CONFLICT DO NOTHING;
 SELECT * INTO s FROM public.user_subscriptions WHERE user_id = _user_id;
 IF s.plan <> 'free' AND s.status = 'active' AND s.verified_at IS NOT NULL AND s.provider_subscription_id IS NOT NULL AND s.payment_environment = 'live' AND s.period_start <= now() AND s.period_end > now() THEN chosen := s.plan; END IF;
 SELECT * INTO p FROM public.subscription_plans WHERE plan = chosen;
 start_at := date_trunc('month',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'; end_at := start_at + interval '1 month';
 IF chosen <> 'free' THEN start_at := s.period_start; end_at := s.period_end; END IF;
 SELECT * INTO c FROM public.user_credits WHERE user_id = _user_id FOR UPDATE;
 IF NOT FOUND OR c.period_start <> start_at OR c.period_end <> end_at THEN
  INSERT INTO public.user_credits(user_id,balance,allowance,period_start,period_end) VALUES (_user_id,p.monthly_credits,p.monthly_credits,start_at,end_at)
  ON CONFLICT (user_id) DO UPDATE SET balance = EXCLUDED.balance, allowance = EXCLUDED.allowance, period_start = EXCLUDED.period_start, period_end = EXCLUDED.period_end, updated_at = now() RETURNING * INTO c;
  INSERT INTO public.credit_transactions(user_id,operation,amount,balance_after) VALUES (_user_id,'monthly_allowance',p.monthly_credits,c.balance);
 ELSIF c.allowance <> p.monthly_credits THEN
  delta := p.monthly_credits - c.allowance;
  UPDATE public.user_credits SET balance = greatest(0,balance + delta), allowance = p.monthly_credits, updated_at = now() WHERE user_id = _user_id RETURNING * INTO c;
  INSERT INTO public.credit_transactions(user_id,operation,amount,balance_after) VALUES (_user_id,'allowance_adjustment',delta,c.balance);
 END IF;
 RETURN jsonb_build_object('plan',chosen,'status',s.status,'balance',c.balance,'allowance',c.allowance,'periodStart',c.period_start,'periodEnd',c.period_end,'projectLimit',p.monthly_projects,'projectsUsed',(SELECT count(*) FROM public.ai_project_usage WHERE user_id = _user_id AND period_start = c.period_start),'fullExports',p.full_exports,'rights',p.export_rights,'cancelAtPeriodEnd',s.cancel_at_period_end);
END; $$;
REVOKE ALL ON FUNCTION public.ensure_billing_account(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.ensure_billing_account(uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.reserve_ai_credits(_user_id uuid,_project_id uuid,_request_id uuid,_operation text) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE account jsonb; cost integer; c public.user_credits; used integer;
BEGIN
 account := public.ensure_billing_account(_user_id);
 SELECT * INTO c FROM public.user_credits WHERE user_id = _user_id FOR UPDATE;
 IF EXISTS (SELECT 1 FROM public.credit_transactions WHERE request_id = _request_id) THEN RAISE EXCEPTION 'This AI attempt was already charged. Check its saved results.'; END IF;
 SELECT credits INTO cost FROM public.ai_credit_costs WHERE operation = _operation;
 IF cost IS NULL THEN RAISE EXCEPTION 'Unknown AI operation.'; END IF;
 IF c.balance < cost THEN RAISE EXCEPTION 'Not enough AI credits. View your subscription or wait for your monthly reset.'; END IF;
 IF NOT EXISTS (SELECT 1 FROM public.ai_project_usage WHERE user_id = _user_id AND project_id = _project_id AND period_start = c.period_start) THEN
  SELECT count(*) INTO used FROM public.ai_project_usage WHERE user_id = _user_id AND period_start = c.period_start;
  IF used >= (account->>'projectLimit')::integer THEN RAISE EXCEPTION 'Monthly AI project allowance reached. Existing writing remains available.'; END IF;
  INSERT INTO public.ai_project_usage(user_id,project_id,period_start) VALUES (_user_id,_project_id,c.period_start);
 END IF;
 UPDATE public.user_credits SET balance = balance - cost, updated_at = now() WHERE user_id = _user_id RETURNING * INTO c;
 INSERT INTO public.credit_transactions(user_id,request_id,project_id,operation,amount,balance_after,state) VALUES (_user_id,_request_id,_project_id,_operation,-cost,c.balance,'reserved');
 RETURN c.balance;
END; $$;
REVOKE ALL ON FUNCTION public.reserve_ai_credits(uuid,uuid,uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_ai_credits(uuid,uuid,uuid,text) TO service_role;
CREATE OR REPLACE FUNCTION public.refund_ai_reservation(_user_id uuid,_request_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t public.credit_transactions; c public.user_credits;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended(_user_id::text,5));
 SELECT * INTO t FROM public.credit_transactions WHERE user_id = _user_id AND request_id = _request_id FOR UPDATE;
 IF NOT FOUND OR t.state <> 'reserved' THEN RETURN; END IF;
 SELECT * INTO c FROM public.user_credits WHERE user_id = _user_id FOR UPDATE;
 IF t.created_at >= c.period_start AND t.created_at < c.period_end THEN
  UPDATE public.user_credits SET balance = balance - t.amount, updated_at = now() WHERE user_id = _user_id RETURNING * INTO c;
  INSERT INTO public.credit_transactions(user_id,project_id,operation,amount,balance_after) VALUES (_user_id,t.project_id,'refund',-t.amount,c.balance);
 END IF;
 UPDATE public.credit_transactions SET state = 'refunded' WHERE id = t.id;
END; $$;
REVOKE ALL ON FUNCTION public.refund_ai_reservation(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.refund_ai_reservation(uuid,uuid) TO service_role;