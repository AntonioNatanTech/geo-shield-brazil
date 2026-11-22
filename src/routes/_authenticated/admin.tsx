import { createFileRoute, redirect } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type ReactNode } from "react";
import { BellRing, Database, LogOut, Map, MapPinned, Plus, Radio, RefreshCw, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { listarDadosAdmin } from "@/lib/admin.functions";
import type { AlertaAdmin, AreaAdmin, RegiaoAdmin, SensorAdmin } from "@/lib/admin-schema";
import { useAuth } from "@/hooks/use-auth";
import { Container, PageHeader } from "@/components/site/PageHeader";
import { AlertaDialog, AreaDialog, RegiaoDialog, SensorDialog } from "@/components/admin/AdminDialogs";
import { AlertasTable, AreasTable, RegioesTable, SensoresTable } from "@/components/admin/AdminTables";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw redirect({ to: "/auth" });
    await supabase.rpc("resgatar_convite_admin");
    const { data: autorizado, error } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
    if (error || autorizado !== true) throw redirect({ to: "/acesso-negado" });
  },
  head: () => ({
    meta: [
      { title: "Administração operacional — GeoRisco Brasil" },
      { name: "description", content: "Cadastre e edite regiões, áreas de risco, sensores e alertas na central administrativa protegida." },
      { property: "og:title", content: "Administração operacional — GeoRisco Brasil" },
      { property: "og:description", content: "Gestão protegida dos dados operacionais do GeoRisco Brasil." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminPage,
});

type Editor =
  | { tipo: "regiao"; registro: RegiaoAdmin | null }
  | { tipo: "area"; registro: AreaAdmin | null }
  | { tipo: "sensor"; registro: SensorAdmin | null }
  | { tipo: "alerta"; registro: AlertaAdmin | null };

function AdminPage() {
  const listar = useServerFn(listarDadosAdmin);
  const { data, isLoading, error, isRefetching, refetch } = useQuery({ queryKey: ["admin-dados"], queryFn: () => listar() });
  const [editor, setEditor] = useState<Editor | null>(null);
  const queryClient = useQueryClient();
  const { user, signOut } = useAuth();

  function salvo() {
    setEditor(null);
    void queryClient.invalidateQueries();
  }

  const cards = data ? [
    { titulo: "Regiões", valor: data.regioes.length, icon: MapPinned },
    { titulo: "Áreas de risco", valor: data.areas.length, icon: Map },
    { titulo: "Sensores", valor: data.sensores.length, icon: Radio },
    { titulo: "Alertas ativos", valor: data.alertas.filter((alerta) => alerta.status_resolucao === "Ativo").length, icon: BellRing },
  ] : [];

  return <>
    <PageHeader numero="ADM" eyebrow="Acesso protegido" titulo="Central administrativa" descricao="Cadastre e atualize os dados que alimentam o mapa, os sensores e a central pública de alertas.">
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-safe/40 bg-safe/10 px-3 py-1 text-xs text-safe"><ShieldCheck className="size-4" /> Administrador verificado</span>
        <span className="text-sm text-navy-muted">{user?.email}</span>
        <Button type="button" variant="heroOutline" size="sm" onClick={() => void signOut()}><LogOut /> Sair</Button>
      </div>
    </PageHeader>

    <section className="min-h-[70vh] bg-surface py-10">
      <Container>
        {isLoading && <div className="flex min-h-72 items-center justify-center"><RefreshCw className="size-7 animate-spin text-tech" /><span className="ml-3 text-muted-foreground">Carregando cadastros...</span></div>}
        {error && <div role="alert" className="rounded-xl border border-danger/30 bg-danger-soft p-6 text-danger"><h2 className="font-semibold">Não foi possível abrir os cadastros</h2><p className="mt-2 text-sm">Confirme sua conexão e tente novamente.</p><Button className="mt-4" variant="outline" onClick={() => void refetch()}>Tentar novamente</Button></div>}
        {data && <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{cards.map((card) => <div key={card.titulo} className="rounded-xl border bg-card p-5 shadow-card"><card.icon className="size-5 text-tech" /><p className="tabular mt-3 text-3xl font-bold">{card.valor}</p><p className="mt-1 text-sm text-muted-foreground">{card.titulo}</p></div>)}</div>
          <div className="mt-6 flex items-center gap-2 rounded-lg border border-tech/30 bg-tech-soft px-4 py-3 text-sm text-accent-foreground"><Database className="size-4 shrink-0" /> As alterações são salvas no Lovable Cloud e refletidas nas páginas públicas.</div>

          <Tabs defaultValue="regioes" className="mt-8">
            <TabsList className="grid h-auto w-full grid-cols-2 gap-1 md:grid-cols-4"><TabsTrigger value="regioes">Regiões</TabsTrigger><TabsTrigger value="areas">Áreas de risco</TabsTrigger><TabsTrigger value="sensores">Sensores</TabsTrigger><TabsTrigger value="alertas">Alertas</TabsTrigger></TabsList>
            <TabsContent value="regioes" className="mt-5"><Secao titulo="Regiões" descricao={`${data.regioes.length} cadastradas`} acao="Nova região" onClick={() => setEditor({ tipo: "regiao", registro: null })}><RegioesTable dados={data.regioes} onEdit={(registro) => setEditor({ tipo: "regiao", registro })} /></Secao></TabsContent>
            <TabsContent value="areas" className="mt-5"><Secao titulo="Áreas de risco" descricao={`${data.areas.length} cadastradas`} acao="Nova área" onClick={() => setEditor({ tipo: "area", registro: null })}><AreasTable dados={data.areas} regioes={data.regioes} onEdit={(registro) => setEditor({ tipo: "area", registro })} /></Secao></TabsContent>
            <TabsContent value="sensores" className="mt-5"><Secao titulo="Sensores" descricao={`${data.sensores.length} cadastrados`} acao="Novo sensor" onClick={() => setEditor({ tipo: "sensor", registro: null })}><SensoresTable dados={data.sensores} areas={data.areas} onEdit={(registro) => setEditor({ tipo: "sensor", registro })} /></Secao></TabsContent>
            <TabsContent value="alertas" className="mt-5"><Secao titulo="Alertas" descricao={`${data.alertas.length} registros, incluindo resolvidos`} acao="Novo alerta" onClick={() => setEditor({ tipo: "alerta", registro: null })}><AlertasTable dados={data.alertas} areas={data.areas} onEdit={(registro) => setEditor({ tipo: "alerta", registro })} /></Secao></TabsContent>
          </Tabs>
        </>}
      </Container>
    </section>

    {data && <>
      <RegiaoDialog key={`regiao-${editor?.tipo === "regiao" ? editor.registro?.id ?? "nova" : "fechada"}`} open={editor?.tipo === "regiao"} onOpenChange={(open) => { if (!open) setEditor(null); }} registro={editor?.tipo === "regiao" ? editor.registro : null} onSaved={salvo} />
      <AreaDialog key={`area-${editor?.tipo === "area" ? editor.registro?.id ?? "nova" : "fechada"}`} open={editor?.tipo === "area"} onOpenChange={(open) => { if (!open) setEditor(null); }} registro={editor?.tipo === "area" ? editor.registro : null} regioes={data.regioes} onSaved={salvo} />
      <SensorDialog key={`sensor-${editor?.tipo === "sensor" ? editor.registro?.id ?? "novo" : "fechado"}`} open={editor?.tipo === "sensor"} onOpenChange={(open) => { if (!open) setEditor(null); }} registro={editor?.tipo === "sensor" ? editor.registro : null} areas={data.areas} onSaved={salvo} />
      <AlertaDialog key={`alerta-${editor?.tipo === "alerta" ? editor.registro?.id ?? "novo" : "fechado"}`} open={editor?.tipo === "alerta"} onOpenChange={(open) => { if (!open) setEditor(null); }} registro={editor?.tipo === "alerta" ? editor.registro : null} areas={data.areas} onSaved={salvo} />
    </>}
  </>;
}

function Secao({ titulo, descricao, acao, onClick, children }: { titulo: string; descricao: string; acao: string; onClick: () => void; children: ReactNode }) {
  return <section className="rounded-xl border bg-card p-4 shadow-card sm:p-5"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">{titulo}</h2><p className="mt-1 text-sm text-muted-foreground">{descricao}</p></div><Button type="button" variant="navy" onClick={onClick}><Plus /> {acao}</Button></div>{children}</section>;
}
