CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- Regression checks use an existing assignment without changing account data.
DO $$
DECLARE
  target_user uuid;
  target_role public.app_role;
  original_role text := current_user;
  original_claims text := current_setting('request.jwt.claims', true);
  original_subject text := current_setting('request.jwt.claim.sub', true);
BEGIN
  IF has_function_privilege('anon', 'public.has_role(uuid,public.app_role)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Signed-out callers must not execute role checks';
  END IF;
  SELECT user_id, role INTO target_user, target_role FROM public.user_roles LIMIT 1;
  IF target_user IS NULL THEN
    RAISE EXCEPTION 'An existing role assignment is required for regression checks';
  END IF;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', target_user, 'role', 'authenticated')::text, true);
  PERFORM set_config('request.jwt.claim.sub', target_user::text, true);
  PERFORM set_config('role', 'authenticated', true);
  IF public.has_role(target_user, target_role) IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Signed-in callers must retain access to their own roles';
  END IF;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-8000-000000000000', 'role', 'authenticated')::text, true);
  PERFORM set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000000', true);
  IF public.has_role(target_user, target_role) IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'Signed-in callers must not discover another account role';
  END IF;
  PERFORM set_config('role', original_role, true);
  PERFORM set_config('request.jwt.claims', coalesce(original_claims, ''), true);
  PERFORM set_config('request.jwt.claim.sub', coalesce(original_subject, ''), true);
END
$$;