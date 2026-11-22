import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldX } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/acesso-negado")({
  head: () => ({
    meta: [
      { title: "Acesso não autorizado — GeoRisco Brasil" },
      { name: "description", content: "Esta conta não possui autorização para acessar a administração do GeoRisco Brasil." },
      { property: "og:title", content: "Acesso não autorizado — GeoRisco Brasil" },
      { property: "og:description", content: "A administração é restrita a contas autorizadas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AcessoNegadoPage,
});

function AcessoNegadoPage() {
  const { user, signOut } = useAuth();
  return (
    <section className="flex min-h-[70vh] items-center justify-center bg-surface px-4 pb-16 pt-28 text-center">
      <div className="max-w-lg rounded-2xl border bg-card p-8 shadow-card sm:p-10">
        <ShieldX className="mx-auto size-12 text-warning" />
        <h1 className="mt-5 text-2xl font-bold">Esta conta ainda não é administradora</h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">O login foi concluído, mas o e-mail {user?.email ? <strong>{user.email}</strong> : "informado"} não possui autorização para alterar os dados.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild variant="navy"><Link to="/">Voltar ao site</Link></Button>
          {user ? <Button variant="outline" onClick={() => void signOut()}>Sair desta conta</Button> : <Button asChild variant="outline"><Link to="/auth">Ir para o login</Link></Button>}
        </div>
      </div>
    </section>
  );
}
