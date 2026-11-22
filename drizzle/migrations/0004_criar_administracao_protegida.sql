CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Usuário consulta próprio acesso" ON public.user_roles
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;

CREATE TABLE public.admin_convites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE CHECK (email = lower(email)),
  created_at timestamptz NOT NULL DEFAULT now(),
  usado_em timestamptz,
  usado_por uuid
);
GRANT ALL ON public.admin_convites TO service_role;
ALTER TABLE public.admin_convites ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.resgatar_convite_admin()
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_email text;
  v_convite_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RETURN false; END IF;
  v_email := lower(coalesce(auth.jwt() ->> 'email', ''));
  SELECT id INTO v_convite_id FROM public.admin_convites
    WHERE email = v_email AND usado_em IS NULL FOR UPDATE;
  IF v_convite_id IS NULL THEN RETURN false; END IF;
  INSERT INTO public.user_roles (user_id, role) VALUES (auth.uid(), 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  UPDATE public.admin_convites SET usado_em = now(), usado_por = auth.uid() WHERE id = v_convite_id;
  RETURN true;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.resgatar_convite_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.resgatar_convite_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.fn_conceder_admin_por_convite()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.admin_convites
    SET usado_em = now(), usado_por = NEW.id
    WHERE email = lower(coalesce(NEW.email, '')) AND usado_em IS NULL;
  IF FOUND THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin')
      ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.fn_conceder_admin_por_convite() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER trg_conceder_admin_por_convite
  AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.fn_conceder_admin_por_convite();

GRANT INSERT, UPDATE ON public.regiao, public.arearisco, public.sensor, public.alertadefesacivil TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.regiao_id_seq, public.arearisco_id_seq, public.sensor_id_seq, public.alertadefesacivil_id_seq TO authenticated;

CREATE POLICY "Administradores cadastram regiões" ON public.regiao FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Administradores editam regiões" ON public.regiao FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Administradores cadastram áreas" ON public.arearisco FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Administradores editam áreas" ON public.arearisco FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Administradores cadastram sensores" ON public.sensor FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Administradores editam sensores" ON public.sensor FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Administradores cadastram alertas" ON public.alertadefesacivil FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Administradores editam alertas" ON public.alertadefesacivil FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));