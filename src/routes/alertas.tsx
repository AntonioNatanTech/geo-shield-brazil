import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, BellRing, Megaphone, Mountain, Radio, ShieldAlert, Siren, Waves } from "lucide-react";
import { Container, PageHeader } from "@/components/site/PageHeader";
import { Badge } from "@/components/ui/badge";
import { alertasQuery, API_CONFIGURADA, assinarAlertas } from "@/lib/api";
import type { Alerta, NivelAlerta } from "@/lib/domain";
import { NIVEIS_ALERTA, NIVEL_LABEL, ordenarAlertas } from "@/lib/rules";
import { formatMinutos } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/alertas")({
  head: () => ({
    meta: [
      { title: "Central de Alertas e Telemetria — GeoRisco Brasil" },
      {
        name: "description",
        content: "Alertas ativos da Defesa Civil em tempo real: Atenção, Alerta, Emergência e Evacuação Imediata.",
      },
      { property: "og:title", content: "Central de Alertas e Telemetria — GeoRisco Brasil" },
      {
        property: "og:description",
        content: "Alertas ativos da Defesa Civil em tempo real: Atenção, Alerta, Emergência e Evacuação Imediata.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(alertasQuery),
  component: Alertas,
});

const ESTILO: Record<NivelAlerta, { card: string; faixa: string; icon: typeof Siren; texto: string }> = {
  ATENCAO: { card: "border-tech/40", faixa: "bg-tech", icon: BellRing, texto: "text-accent-foreground" },
  ALERTA: { card: "border-warning/50", faixa: "bg-warning", icon: AlertTriangle, texto: "text-warning-foreground" },
  EMERGENCIA: { card: "border-danger/50", faixa: "bg-danger", icon: ShieldAlert, texto: "text-danger" },
  EVACUACAO: { card: "border-danger bg-danger-soft", faixa: "bg-danger", icon: Siren, texto: "text-danger" },
};

function Alertas() {
  const { data } = useSuspenseQuery(alertasQuery);
  const queryClient = useQueryClient();
  const [alertas, setAlertas] = useState<Alerta[]>(data);
  const [filtro, setFiltro] = useState<NivelAlerta | "TODOS">("TODOS");
  const [pulso, setPulso] = useState<string | null>(null);
  const [log, setLog] = useState<{ id: string; texto: string; t: number }[]>([]);

  useEffect(() => { setAlertas(data); }, [data]);

  useEffect(() => {
    let n = 0;
    return assinarAlertas((novo) => {
      setAlertas((lista) => {
        const existe = lista.some((a) => a.id === novo.id);
        return existe ? lista.map((a) => (a.id === novo.id ? novo : a)) : [novo, ...lista];
      });
      setPulso(novo.id);
      setLog((l) =>
        [{ id: `${novo.id}-${n++}`, texto: `${novo.sensorId} → ${String(novo.leitura).replace(".", ",")} ${novo.unidade}`, t: Date.now() }, ...l].slice(0, 8),
      );
    }, () => { void queryClient.invalidateQueries({ queryKey: ['alertas'] }); });
  }, [queryClient]);

  // Age alerts by one minute every minute (client only)
  useEffect(() => {
    const id = window.setInterval(
      () => setAlertas((l) => l.map((a) => ({ ...a, minutosAtras: a.minutosAtras + 1 }))),
      60_000,
    );
    return () => window.clearInterval(id);
  }, []);

  const ordenados = useMemo(
    () => ordenarAlertas(alertas).filter((a) => filtro === "TODOS" || a.nivel === filtro),
    [alertas, filtro],
  );
  const contagem = (n: NivelAlerta) => alertas.filter((a) => a.nivel === n).length;

  return (
    <>
      <PageHeader
        numero="08"
        eyebrow="Telemetria IoT"
        titulo="Central de alertas"
        descricao="Status dos alertas emitidos pela Defesa Civil, atualizados a partir das leituras dos sensores em campo."
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-safe/40 bg-safe/10 px-3 py-1 font-mono text-xs text-safe">
          <Radio className="size-3.5" /> {API_CONFIGURADA ? "Conectado via SSE" : "Lovable Cloud · dados de teste"}
        </span>
      </PageHeader>

      <section className="py-10">
        <Container>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {NIVEIS_ALERTA.map((n) => {
              const E = ESTILO[n];
              return (
                <button
                  key={n}
                  type="button"
                  aria-pressed={filtro === n}
                  onClick={() => setFiltro(filtro === n ? "TODOS" : n)}
                  className={cn(
                    "relative overflow-hidden rounded-xl border bg-card p-5 text-left shadow-card transition",
                    filtro === n && "ring-2 ring-ring",
                  )}
                >
                  <span className={cn("absolute inset-x-0 top-0 h-1", E.faixa)} />
                  <E.icon className={cn("size-5", E.texto)} />
                  <p className="tabular mt-3 text-3xl font-bold">{contagem(n)}</p>
                  <p className="text-sm text-muted-foreground">{NIVEL_LABEL[n]}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
            <ul className="space-y-3" aria-live="polite">
              {ordenados.length === 0 && <li className="py-8 text-muted-foreground">Nenhum alerta ativo neste nível.</li>}
              {ordenados.map((a) => {
                const E = ESTILO[a.nivel];
                return (
                  <li
                    key={a.id}
                    className={cn(
                      "relative overflow-hidden rounded-xl border bg-card p-5 pl-7 shadow-card transition",
                      E.card,
                      pulso === a.id && "ring-2 ring-tech/60",
                    )}
                  >
                    <span className={cn("absolute inset-y-0 left-0 w-1.5", E.faixa)} />
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={a.nivel === "EVACUACAO" ? "solidDanger" : a.nivel === "EMERGENCIA" ? "danger" : a.nivel === "ALERTA" ? "warning" : "tech"}>
                        {a.nivel === "EVACUACAO" && <Megaphone className="mr-1 size-3" />}
                        {NIVEL_LABEL[a.nivel]}
                      </Badge>
                      <span className="text-sm font-medium">
                        {a.municipio}/{a.uf}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        {a.tipo === "ENCHENTE" ? <Waves className="size-3.5" /> : <Mountain className="size-3.5" />}
                        {a.tipo === "ENCHENTE" ? "Enchente" : "Deslizamento"}
                      </span>
                      <span className="ml-auto text-xs text-muted-foreground">{formatMinutos(a.minutosAtras)}</span>
                    </div>
                    <h2 className="mt-2 text-lg font-semibold">{a.titulo}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{a.mensagem}</p>
                    {a.sensorId && <div className="mt-3 flex items-center gap-3 font-mono text-xs">
                      <span className="rounded bg-muted px-2 py-1">{a.sensorId}</span>
                      <span className="tabular font-semibold">
                        {String(a.leitura).replace(".", ",")} {a.unidade}
                      </span>
                    </div>}
                  </li>
                );
              })}
            </ul>

            <aside className="h-fit rounded-xl border border-navy-border bg-navy-deep p-5 text-navy-foreground shadow-card lg:sticky lg:top-24">
              <h2 className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-tech">
                <span className="relative flex size-2">
                  <span className="animate-pulse-ring absolute inline-flex size-full rounded-full bg-tech" />
                  <span className="relative inline-flex size-2 rounded-full bg-tech" />
                </span>
                Stream de telemetria
              </h2>
              <ul className="mt-4 space-y-2 font-mono text-xs">
                {log.length === 0 && <li className="text-navy-muted">Aguardando leituras…</li>}
                {log.map((l) => (
                  <li key={l.id} className="rounded border border-navy-border px-2.5 py-2 text-navy-muted">
                    <span className="text-safe">●</span> {l.texto}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-xs leading-relaxed text-navy-muted">
                Receba alertas oficiais gratuitamente: envie seu CEP por SMS para{" "}
                <strong className="text-navy-foreground">40199</strong>.
              </p>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}
