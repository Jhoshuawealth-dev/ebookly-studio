REVOKE ALL ON public.subscription_plans,public.ai_credit_costs,public.user_subscriptions,public.user_credits,public.credit_transactions,public.billing_invoices,public.ai_project_usage FROM anon,authenticated;
GRANT SELECT ON public.subscription_plans,public.ai_credit_costs TO anon,authenticated;
GRANT SELECT ON public.user_subscriptions,public.user_credits,public.credit_transactions,public.billing_invoices,public.ai_project_usage TO authenticated;
GRANT ALL ON public.subscription_plans,public.ai_credit_costs,public.user_subscriptions,public.user_credits,public.credit_transactions,public.billing_invoices,public.ai_project_usage TO service_role;
CREATE INDEX billing_invoice_owner_date ON public.billing_invoices(user_id,created_at DESC);
CREATE INDEX user_subscription_plan ON public.user_subscriptions(plan);