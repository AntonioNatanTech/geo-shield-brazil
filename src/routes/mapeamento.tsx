import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { lazy, Suspense, useMemo, useState } from "react";
import { Activity, Gauge, Mountain, Waves, Radio, MapPin } from "lucide-react";
import { Container, PageHeader } from "@/components/site/PageHeader";
import { Badge } from "@/components/ui/badge";
import { areasRiscoQuery, sensoresQuery } from "@/lib/api";
import type { AreaRisco, Severidade, TipoRisco, TipoSensor } from "@/lib/domain";
import { SEVERIDADE_LABEL, SEVERIDADE_TOM } from "@/lib/rules";
import { formatNumero } from "@/lib/format";
import { cn } from "@/lib/utils";

const RiskMap = lazy(() => import("@/components/map/RiskMap"));

export const Route = createFileRoute("/mapeamento")({
  head: () => ({
    meta: [
      { title: "Mapeamento de Riscos — GeoRisco Brasil" },
      {
        name: "description",
        content: "Mapa interativo de áreas de deslizamento e enchente no Brasil com sensores IoT em tempo real.",
      },
      { property: "og:title", content: "Mapeamento de Riscos — GeoRisco Brasil" },
      {
        property: "og:description",
        content: "Mapa interativo de áreas de deslizamento e enchente no Brasil com sensores IoT em tempo real.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(areasRiscoQuery),
      context.queryClient.ensureQueryData(sensoresQuery),
    ]),
  component: Mapeamento,
});

const TIPOS: { id: TipoRisco; label: string; exemplo: string; icon: typeof Mountain }[] = [
  { id: "DESLIZAMENTO", label: "Deslizamento de encosta", exemplo: "Serra do Mar, Petrópolis, Morros do Recife", icon: Mountain },
  { id: "ENCHENTE", label: "Enchente e alagamento", exemplo: "Vale do Itajaí, Taquari/RS, SP e RJ", icon: Waves },
];

const SENSORES_UI: { id: TipoSensor; label: string; icon: typeof Gauge; cor: string }[] = [
  { id: "PLUVIOMETRO", label: "Pluviômetros", icon: Gauge, cor: "text-tech" },
  { id: "REGUA_FLUVIOMETRICA", label: "Réguas fluviométricas", icon: Activity, cor: "text-navy" },
  { id: "ACELEROMETRO", label: "Acelerômetros de solo", icon: Radio, cor: "text-warning" },
];

const SEV_DOT: Record<Severidade, string> = { BAIXO: "bg-safe", MEDIO: "bg-warning", ALTO: "bg-danger", CRITICO: "bg-danger" };

function Mapeamento() {
  const { data: areas } = useSuspenseQuery(areasRiscoQuery);
  const { data: sensores } = useSuspenseQuery(sensoresQuery);
  const [tipos, setTipos] = useState<TipoRisco[]>(["DESLIZAMENTO", "ENCHENTE"]);
  const [sevs, setSevs] = useState<Severidade[]>(["BAIXO", "MEDIO", "ALTO", "CRITICO"]);
  const [tiposSensor, setTiposSensor] = useState<TipoSensor[]>(["PLUVIOMETRO", "REGUA_FLUVIOMETRICA", "ACELEROMETRO"]);
  const [selecionada, setSelecionada] = useState<AreaRisco | null>(null);

  const toggle = <T,>(lista: T[], v: T) => (lista.includes(v) ? lista.filter((x) => x !== v) : [...lista, v]);

  const areasFiltradas = useMemo(
    () => areas.filter((a) => tipos.includes(a.tipo) && sevs.includes(a.severidade)),
    [areas, tipos, sevs],
  );
  const sensoresFiltrados = useMemo(() => {
    const ids = new Set(areasFiltradas.map((a) => a.id));
    return sensores.filter((s) => ids.has(s.areaId) && tiposSensor.includes(s.tipo));
  }, [sensores, areasFiltradas, tiposSensor]);

  return (
    <>
      <PageHeader
        numero="03"
        eyebrow="Painel geoespacial"
        titulo="Mapeamento de áreas de risco no Brasil"
        descricao="Zonas vulneráveis coloridas por severidade e sensores IoT em operação. Clique em uma área para aproximar."
      />
      <section className="py-10">
        <Container className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <aside className="space-y-5">
            <fieldset className="rounded-xl border bg-card p-4 shadow-card">
              <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Tipo de risco
              </legend>
              <div className="space-y-2">
                {TIPOS.map((t) => {
                  const ativo = tipos.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={ativo}
                      onClick={() => setTipos((l) => toggle(l, t.id))}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-lg border p-3 text-left transition",
                        ativo ? "border-tech bg-tech-soft" : "opacity-60 hover:opacity-100",
                      )}
                    >
                      <t.icon className="mt-0.5 size-5 shrink-0 text-accent-foreground" />
                      <span>
                        <span className="block text-sm font-semibold">{t.label}</span>
                        <span className="block text-xs text-muted-foreground">{t.exemplo}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="rounded-xl border bg-card p-4 shadow-card">
              <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Severidade
              </legend>
              <div className="flex flex-wrap gap-2">
                {(["BAIXO", "MEDIO", "ALTO", "CRITICO"] as Severidade[]).map((s) => {
                  const ativo = sevs.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={ativo}
                      onClick={() => setSevs((l) => toggle(l, s))}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition",
                        ativo ? "bg-card font-medium" : "opacity-50",
                      )}
                    >
                      <span className={cn("size-2.5 rounded-full", SEV_DOT[s])} /> {SEVERIDADE_LABEL[s]}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="rounded-xl border bg-card p-4 shadow-card">
              <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Sensores IoT
              </legend>
              <div className="space-y-1">
                {SENSORES_UI.map((s) => (
                  <label key={s.id} className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 hover:bg-muted">
                    <input
                      type="checkbox"
                      checked={tiposSensor.includes(s.id)}
                      onChange={() => setTiposSensor((l) => toggle(l, s.id))}
                      className="accent-tech"
                    />
                    <s.icon className={cn("size-4", s.cor)} />
                    <span className="text-sm">{s.label}</span>
                    <span className="tabular ml-auto text-xs text-muted-foreground">
                      {sensores.filter((x) => x.tipo === s.id).length}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </aside>

          <div className="space-y-4">
            <div className="relative h-[560px] overflow-hidden rounded-xl border shadow-card">
              <ClientOnly fallback={<MapFallback />}>
                <Suspense fallback={<MapFallback />}>
                  <RiskMap
                    areas={areasFiltradas}
                    sensores={sensoresFiltrados}
                    alvo={selecionada?.centro ?? null}
                    onSelect={setSelecionada}
                  />
                </Suspense>
              </ClientOnly>
              {selecionada && (
                <div className="absolute bottom-4 left-4 z-[500] max-w-xs rounded-xl border bg-card p-4 shadow-card">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {selecionada.municipio}/{selecionada.uf}
                  </p>
                  <p className="mt-1 font-semibold">{selecionada.nome}</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    População exposta:{" "}
                    <strong className="tabular text-foreground">{selecionada.populacaoExposta == null ? 'Não informada' : formatNumero(selecionada.populacaoExposta)}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelecionada(null)}
                    className="mt-3 text-sm font-medium text-accent-foreground hover:underline"
                  >
                    ← Voltar à visão nacional
                  </button>
                </div>
              )}
            </div>

            <div className="rounded-xl border bg-card shadow-card">
              <div className="flex items-center justify-between border-b px-4 py-3">
                <h2 className="text-sm font-semibold">Áreas monitoradas ({areasFiltradas.length})</h2>
                <span className="font-mono text-xs text-muted-foreground">SRID 4326</span>
              </div>
              <ul className="grid max-h-80 overflow-y-auto sm:grid-cols-2">
                {areasFiltradas.map((a) => (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => setSelecionada(a)}
                      className={cn(
                        "flex w-full items-center gap-3 border-b px-4 py-3 text-left hover:bg-muted",
                        selecionada?.id === a.id && "bg-tech-soft",
                      )}
                    >
                      <MapPin className="size-4 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{a.nome}</span>
                        <span className="block text-xs text-muted-foreground">
                          {a.municipio}/{a.uf}
                        </span>
                      </span>
                      <Badge variant={SEVERIDADE_TOM[a.severidade]}>{SEVERIDADE_LABEL[a.severidade]}</Badge>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

function MapFallback() {
  return (
    <div className="grid-lines flex size-full items-center justify-center bg-surface text-sm text-muted-foreground">
      Carregando mapa…
    </div>
  );
}
