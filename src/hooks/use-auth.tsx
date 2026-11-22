import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate, useRouter } from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface AuthValue {
  user: User | null;
  carregando: boolean;
  isAdmin: boolean;
  atualizarPapel: (user: User | null) => Promise<boolean>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children, queryClient }: { children: ReactNode; queryClient: QueryClient }) {
  const [user, setUser] = useState<User | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const router = useRouter();
  const navigate = useNavigate();

  const atualizarPapel = useCallback(async (usuario: User | null) => {
    if (!usuario) {
      setIsAdmin(false);
      return false;
    }
    // Also covers accounts created before their administrator invitation was added.
    await supabase.rpc("resgatar_convite_admin");
    const { data, error } = await supabase.rpc("has_role", { _user_id: usuario.id, _role: "admin" });
    const autorizado = !error && data === true;
    setIsAdmin(autorizado);
    return autorizado;
  }, []);

  useEffect(() => {
    let ativo = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      if (!ativo) return;
      const usuario = session?.user ?? null;
      setUser(usuario);
      setCarregando(false);
      void atualizarPapel(usuario);
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    void supabase.auth.getSession().then(({ data }) => {
      if (!ativo) return;
      const usuario = data.session?.user ?? null;
      setUser(usuario);
      setCarregando(false);
      void atualizarPapel(usuario);
    });
    return () => {
      ativo = false;
      subscription.unsubscribe();
    };
  }, [atualizarPapel, queryClient, router]);

  const signOut = useCallback(async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    setUser(null);
    setIsAdmin(false);
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }, [navigate, queryClient]);

  const value = useMemo(() => ({ user, carregando, isAdmin, atualizarPapel, signOut }), [user, carregando, isAdmin, atualizarPapel, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  return context;
}
