import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { KeyRound, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Container } from "@/components/site/PageHeader";

export const Route = createFileRoute("/auth")({
  beforeLoad: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) throw redirect({ to: "/admin" });
  },
  head: () => ({
    meta: [
      { title: "Acesso administrativo — GeoRisco Brasil" },
      { name: "description", content: "Entre com uma conta autorizada para gerenciar regiões, áreas de risco, sensores e alertas." },
      { property: "og:title", content: "Acesso administrativo — GeoRisco Brasil" },
      { property: "og:description", content: "Acesso restrito à administração da plataforma GeoRisco Brasil." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AuthPage,
});

type Modo = "entrar" | "cadastrar" | "recuperar";

function GoogleIcon() {
  return (
    <svg aria-hidden="true" className="size-[18px]" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

function AuthPage() {
  const [modo, setModo] = useState<Modo>("entrar");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState<string | null>(null);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const navigate = useNavigate();
  const { atualizarPapel } = useAuth();

  async function entrarSocial(provider: "google" | "lovable") {
    setErro("");
    setAviso("");
    setCarregando(provider);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` });
      if (result.error) throw result.error;
      if (result.redirected) return;
      const { data: { user } } = await supabase.auth.getUser();
      await atualizarPapel(user);
      await navigate({ to: "/admin" });
    } catch {
      setErro("Não foi possível concluir o acesso. Tente novamente.");
      setCarregando(null);
    }
  }

  async function enviar(event: FormEvent) {
    event.preventDefault();
    setErro("");
    setAviso("");
    setCarregando("email");
    try {
      if (modo === "recuperar") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        setAviso("Se houver uma conta com esse e-mail, enviamos o link para redefinir a senha.");
        return;
      }
      if (modo === "cadastrar") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: senha,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (error) throw error;
        if (!data.session) {
          setAviso("Cadastro criado. Confirme o e-mail recebido e depois entre na administração.");
          setModo("entrar");
          return;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
        if (error) throw error;
      }
      const { data: { user } } = await supabase.auth.getUser();
      await atualizarPapel(user);
      await navigate({ to: "/admin" });
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : "";
      if (mensagem.includes("Invalid login")) setErro("E-mail ou senha incorretos.");
      else if (mensagem.includes("Email not confirmed")) setErro("Confirme seu e-mail antes de entrar.");
      else if (mensagem.includes("already registered")) setErro("Esse e-mail já possui uma conta. Entre com sua senha.");
      else setErro("Não foi possível concluir. Confira os dados e tente novamente.");
    } finally {
      setCarregando(null);
    }
  }

  return (
    <section className="min-h-[80vh] bg-surface pb-20 pt-16">
      <Container className="grid min-h-[680px] items-stretch py-10 lg:grid-cols-[0.9fr_1.1fr] lg:py-16">
        <div className="relative hidden overflow-hidden rounded-l-2xl bg-navy-gradient p-10 lg:flex lg:flex-col lg:justify-between">
          <div className="grid-lines absolute inset-0 opacity-60" aria-hidden />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-tech/40 bg-tech/10 px-3 py-1 font-mono text-xs text-tech">
              <LockKeyhole className="size-3.5" /> Acesso restrito
            </span>
            <h1 className="mt-8 text-4xl font-bold leading-tight text-navy-foreground">Gestão operacional do GeoRisco</h1>
            <p className="mt-5 max-w-md leading-relaxed text-navy-muted">Cadastre territórios, mantenha sensores atualizados e gerencie alertas em uma única central protegida.</p>
          </div>
          <div className="relative space-y-4 text-sm text-navy-muted">
            <p className="flex items-center gap-3"><ShieldCheck className="size-5 text-safe" /> Permissão validada em todas as gravações</p>
            <p className="flex items-center gap-3"><KeyRound className="size-5 text-tech" /> Somente e-mails autorizados recebem acesso</p>
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-6 shadow-card sm:p-10 lg:rounded-l-none lg:rounded-r-2xl">
          <div className="mx-auto max-w-md">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent-foreground">Administração</p>
            <h2 className="mt-3 text-2xl font-bold">{modo === "cadastrar" ? "Criar sua conta" : modo === "recuperar" ? "Recuperar senha" : "Entrar na central"}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">O acesso administrativo é concedido apenas aos e-mails autorizados pelo responsável do projeto.</p>

            {modo !== "recuperar" && (
              <div className="mt-7 space-y-3">
                <Button type="button" variant="outline" className="h-11 w-full" disabled={carregando !== null} onClick={() => void entrarSocial("google")}>
                  <GoogleIcon /> {carregando === "google" ? "Conectando..." : "Continuar com Google"}
                </Button>
                <Button type="button" variant="outline" className="h-11 w-full" disabled={carregando !== null} onClick={() => void entrarSocial("lovable")}>
                  <LovableMark className="size-[18px]" /> {carregando === "lovable" ? "Conectando..." : "Continuar com Lovable"}
                </Button>
                <div className="flex items-center gap-3 py-2 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" /> ou use seu e-mail <span className="h-px flex-1 bg-border" /></div>
              </div>
            )}

            <form className="mt-6 space-y-4" onSubmit={(event) => void enviar(event)}>
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <div className="relative"><Mail className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" /><Input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="pl-9" placeholder="seu@email.com" /></div>
              </div>
              {modo !== "recuperar" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between"><Label htmlFor="senha">Senha</Label>{modo === "entrar" && <button type="button" className="text-xs text-accent-foreground hover:underline" onClick={() => { setModo("recuperar"); setErro(""); setAviso(""); }}>Esqueci minha senha</button>}</div>
                  <Input id="senha" type="password" autoComplete={modo === "cadastrar" ? "new-password" : "current-password"} minLength={6} required value={senha} onChange={(event) => setSenha(event.target.value)} />
                </div>
              )}
              {erro && <p role="alert" className="rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger">{erro}</p>}
              {aviso && <p role="status" className="rounded-md border border-safe/30 bg-safe-soft px-3 py-2 text-sm text-safe-foreground">{aviso}</p>}
              <Button type="submit" variant="navy" className="h-11 w-full" disabled={carregando !== null}>
                {carregando === "email" ? "Aguarde..." : modo === "cadastrar" ? "Criar conta" : modo === "recuperar" ? "Enviar link de recuperação" : "Entrar"}
              </Button>
            </form>

            <div className="mt-6 text-center text-sm text-muted-foreground">
              {modo === "recuperar" ? (
                <button type="button" className="text-accent-foreground hover:underline" onClick={() => { setModo("entrar"); setAviso(""); setErro(""); }}>Voltar para o login</button>
              ) : (
                <button type="button" className="text-accent-foreground hover:underline" onClick={() => { setModo(modo === "entrar" ? "cadastrar" : "entrar"); setAviso(""); setErro(""); }}>
                  {modo === "entrar" ? "Ainda não tem conta? Cadastre-se" : "Já tem conta? Entre aqui"}
                </button>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
