import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Redefinir senha — GeoRisco Brasil" },
      { name: "description", content: "Defina uma nova senha para sua conta administrativa no GeoRisco Brasil." },
      { property: "og:title", content: "Redefinir senha — GeoRisco Brasil" },
      { property: "og:description", content: "Recuperação segura da conta administrativa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [recuperacao, setRecuperacao] = useState(false);
  const [verificado, setVerificado] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const parametros = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    setRecuperacao(parametros.get("type") === "recovery");
    setVerificado(true);
  }, []);

  async function redefinir(event: FormEvent) {
    event.preventDefault();
    setErro("");
    if (!recuperacao) {
      setErro("Abra esta página pelo link de recuperação enviado ao seu e-mail.");
      return;
    }
    if (senha !== confirmacao) {
      setErro("As senhas não coincidem.");
      return;
    }
    setCarregando(true);
    const { error } = await supabase.auth.updateUser({ password: senha });
    setCarregando(false);
    if (error) {
      setErro("Não foi possível redefinir a senha. Solicite um novo link.");
      return;
    }
    toast.success("Senha redefinida com sucesso.");
    await navigate({ to: "/admin" });
  }

  return (
    <section className="flex min-h-[75vh] items-center justify-center bg-surface px-4 pb-16 pt-28">
      <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-card">
        <KeyRound className="size-8 text-tech" />
        <h1 className="mt-5 text-2xl font-bold">Defina uma nova senha</h1>
        <p className="mt-2 text-sm text-muted-foreground">Use pelo menos seis caracteres e não compartilhe sua senha.</p>
        {verificado && !recuperacao && <p role="alert" className="mt-5 rounded-md bg-warning-soft p-3 text-sm text-warning-foreground">O link de recuperação é inválido ou expirou. Solicite outro na página de acesso.</p>}
        <form className="mt-6 space-y-4" onSubmit={(event) => void redefinir(event)}>
          <div className="space-y-2"><Label htmlFor="nova-senha">Nova senha</Label><Input id="nova-senha" type="password" autoComplete="new-password" minLength={6} required value={senha} onChange={(event) => setSenha(event.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="confirmar-senha">Repita a nova senha</Label><Input id="confirmar-senha" type="password" autoComplete="new-password" minLength={6} required value={confirmacao} onChange={(event) => setConfirmacao(event.target.value)} /></div>
          {erro && <p role="alert" className="rounded-md bg-danger-soft p-3 text-sm text-danger">{erro}</p>}
          <Button type="submit" variant="navy" className="h-11 w-full" disabled={carregando || !verificado || !recuperacao}>{carregando ? "Salvando..." : "Salvar nova senha"}</Button>
        </form>
      </div>
    </section>
  );
}
