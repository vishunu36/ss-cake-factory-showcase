CREATE OR REPLACE FUNCTION public.sscf_is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.sscf_admin_members AS member
    JOIN auth.users AS auth_user
      ON auth_user.id = member.user_id
    WHERE member.user_id = auth.uid()
      AND member.is_active
      AND auth_user.email_confirmed_at IS NOT NULL
      AND lower(btrim(auth_user.email)) IN (
        'vishwavrp201@gmail.com',
        'sainaidusainaidu@gmail.com'
      )
  );
$$;

REVOKE ALL ON FUNCTION public.sscf_is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sscf_is_admin() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.sscf_enforce_admin_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  member_email text;
  email_confirmed boolean;
  active_count integer;
BEGIN
  IF NEW.is_active THEN
    SELECT lower(btrim(auth_user.email)), auth_user.email_confirmed_at IS NOT NULL
    INTO member_email, email_confirmed
    FROM auth.users AS auth_user
    WHERE auth_user.id = NEW.user_id;

    IF member_email IS NULL
      OR member_email NOT IN (
        'vishwavrp201@gmail.com',
        'sainaidusainaidu@gmail.com'
      )
      OR NOT email_confirmed THEN
      RAISE EXCEPTION 'Only the two authorized, email-confirmed accounts may be active administrators.';
    END IF;

    PERFORM pg_advisory_xact_lock(161803, 5);

    SELECT count(*)
    INTO active_count
    FROM public.sscf_admin_members
    WHERE is_active
      AND user_id <> NEW.user_id;

    IF active_count >= 2 THEN
      RAISE EXCEPTION 'The maximum of two active administrators has been reached.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS sscf_admin_member_limit ON public.sscf_admin_members;
CREATE TRIGGER sscf_admin_member_limit
BEFORE INSERT OR UPDATE OF user_id, is_active ON public.sscf_admin_members
FOR EACH ROW
EXECUTE FUNCTION public.sscf_enforce_admin_limit();

UPDATE public.sscf_admin_members AS member
SET is_active = false
WHERE member.is_active
  AND NOT EXISTS (
    SELECT 1
    FROM auth.users AS auth_user
    WHERE auth_user.id = member.user_id
      AND auth_user.email_confirmed_at IS NOT NULL
      AND lower(btrim(auth_user.email)) IN (
        'vishwavrp201@gmail.com',
        'sainaidusainaidu@gmail.com'
      )
  );

INSERT INTO public.sscf_admin_members (user_id, is_active)
SELECT auth_user.id, true
FROM auth.users AS auth_user
WHERE auth_user.email_confirmed_at IS NOT NULL
  AND lower(btrim(auth_user.email)) IN (
    'vishwavrp201@gmail.com',
    'sainaidusainaidu@gmail.com'
  )
ON CONFLICT (user_id)
DO UPDATE SET is_active = true;
