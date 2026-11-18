import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { CloudRain, Coins, HeartCrack, Home, Search } from "lucide-react";
import { Container, PageHeader } from "@/components/site/PageHeader";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { desastresQuery } from "@/lib/api";
import type { Desastre } from "@/lib/domain";
import { filtrarDesastres, resumoDesastres, type FiltroTipoDesastre } from "@/lib/rules";
import { formatBRLCompacto, formatMesAno, formatNumero } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/historico")({
  head: () => ({
    meta: [
      { title: "Histórico de Desastres no Brasil — GeoRisco Brasil" },
      {
        name: "description",
        content: "Enchentes e deslizamentos históricos no Brasil: vítimas, chuva registrada e custo de reconstrução.",
      },
      { property: "og:title", content: "Histórico de Desastres no Brasil — GeoRisco Brasil" },
      {
        property: "og:description",
        content: "Enchentes e deslizamentos históricos no Brasil: vítimas, chuva registrada e custo de reconstrução.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(desastresQuery),
  component: Historico,
});

const FILTROS: { id: FiltroTipoDesastre; label: string }[] = [
  { id: "TODOS", label: "Todos" },
  { id: "ENCHENTE", label: "Enchentes" },
  { id: "DESLIZAMENTO", label: "Deslizamentos" },
  { id: "ROMPIMENTO_BARRAGEM", label: "Barragens" },
];

const BADGE_TIPO: Record<Desastre["tipo"], "tech" | "warning" | "danger"> = {
  ENCHENTE: "tech",
  DESLIZAMENTO: "warning",
  ENCHENTE_DESLIZAMENTO: "warning",
  ROMPIMENTO_BARRAGEM: "danger",
};

const custo = (v: number | null) => (v === null ? "Não consolidado" : formatBRLCompacto(v));

function Historico() {
  const { data } = useSuspenseQuery(desastresQuery);
  const [busca, setBusca] = useState("");
  const [tipo, setTipo] = useState<FiltroTipoDesastre>("TODOS");
  const lista = useMemo(() => filtrarDesastres(data, { busca, tipo }), [data, busca, tipo]);
  const resumo = resumoDesastres(lista);
  const maxCusto = Math.max(1, ...data.map((d) => d.custoReconstrucao ?? 0));

  return (
    <>
      <PageHeader
        numero="04"
        eyebrow="Dados reais & custos"
        titulo="Histórico de desastres no Brasil"
        descricao="Enchentes, deslizamentos e rompimentos de barragens que marcaram o país — e o preço de não prevenir. Valores são estimativas públicas ou acordos de reparação."
      />
      <section className="py-10">
        <Container>
          <div className="grid gap-4 sm:grid-cols-3">
            <ResumoCard icon={HeartCrack} label="Vidas perdidas" valor={formatNumero(resumo.mortos)} tom="text-danger bg-danger-soft" />
            <ResumoCard icon={Home} label="Desalojados registrados" valor={formatNumero(resumo.desalojados)} tom="text-warning-foreground bg-warning-soft" />
            <ResumoCard icon={Coins} label="Custo de reconstrução" valor={formatBRLCompacto(resumo.custo)} tom="text-accent-foreground bg-tech-soft" />
          </div>

          <div className="mt-8 rounded-xl border bg-card shadow-card">
            <div className="flex flex-col gap-3 border-b p-4 md:flex-row md:items-center md:justify-between">
              <div className="relative w-full md:max-w-sm">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Buscar por localidade, estado ou ano…"
                  className="pl-9"
                  aria-label="Buscar desastres"
                />
              </div>
              <div className="flex gap-1 rounded-lg bg-muted p-1" role="group" aria-label="Filtrar por tipo">
                {FILTROS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={tipo === f.id}
                    onClick={() => setTipo(f.id)}
                    className={cn(
                      "rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition",
                      tipo === f.id && "bg-card text-foreground shadow-sm",
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Localidade</TableHead>
                  <TableHead>Tipo de evento</TableHead>
                  <TableHead>Danos humanos / materiais</TableHead>
                  <TableHead>Volume pluviométrico</TableHead>
                  <TableHead className="text-right">Custo de reconstrução</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lista.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell className="tabular font-mono text-sm font-medium">{formatMesAno(d.data)}</TableCell>
                    <TableCell className="min-w-48">
                      <span className="font-medium">{d.localidade}</span>
                      <span className="ml-2 text-xs text-muted-foreground">{d.uf}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={BADGE_TIPO[d.tipo]}>{d.tipoDescricao}</Badge>
                    </TableCell>
                    <TableCell className="min-w-56 text-sm">
                      <strong className="tabular text-danger">{formatNumero(d.mortos)} mortos</strong>
                      {d.desalojados && (
                        <span className="tabular text-muted-foreground"> · {formatNumero(d.desalojados)} desalojados</span>
                      )}
                      <p className="text-xs text-muted-foreground">{d.danos}</p>
                    </TableCell>
                    <TableCell className="tabular whitespace-nowrap text-sm">
                      <CloudRain className="mr-1.5 inline size-4 text-tech" />
                      {d.volumePluviometrico}
                    </TableCell>
                    <TableCell className="tabular whitespace-nowrap text-right font-semibold">
                      {custo(d.custoReconstrucao)}
                    </TableCell>
                  </TableRow>
                ))}
                {lista.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                      Nenhum evento encontrado para esse filtro.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <h2 className="mt-14 text-2xl font-bold tracking-tight">Cards de impacto</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {lista.map((d) => (
              <article key={d.id} className="rounded-xl border bg-card p-6 shadow-card">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm text-accent-foreground">{formatMesAno(d.data)}</span>
                  <span className="text-xs font-semibold text-muted-foreground">{d.uf}</span>
                </div>
                <h3 className="mt-2 text-lg font-semibold leading-snug">{d.localidade}</h3>
                <p className="text-sm text-muted-foreground">{d.tipoDescricao}</p>
                <dl className="mt-5 grid grid-cols-2 gap-4 border-t pt-4">
                  <div>
                    <dt className="text-xs text-muted-foreground">Vítimas fatais</dt>
                    <dd className="tabular text-2xl font-bold text-danger">{formatNumero(d.mortos)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Chuva</dt>
                    <dd className="text-sm font-semibold">{d.volumePluviometrico}</dd>
                  </div>
                </dl>
                <div className="mt-4">
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="text-muted-foreground">
                      {d.tipo === "ROMPIMENTO_BARRAGEM" ? "Acordo de reparação" : "Reconstrução"}
                    </span>
                    <strong className="tabular">{custo(d.custoReconstrucao)}</strong>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-warning"
                      style={{ width: `${Math.max(2, ((d.custoReconstrucao ?? 0) / maxCusto) * 100)}%` }}
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}

function ResumoCard({
  icon: Icon,
  label,
  valor,
  tom,
}: {
  icon: typeof Coins;
  label: string;
  valor: string;
  tom: string;
}) {
  return (
    <div className="flex items-center gap-4 rounded-xl border bg-card p-5 shadow-card">
      <span className={`inline-flex size-12 items-center justify-center rounded-lg ${tom}`}>
        <Icon className="size-5" />
      </span>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="tabular text-2xl font-bold">{valor}</p>
      </div>
    </div>
  );
}
