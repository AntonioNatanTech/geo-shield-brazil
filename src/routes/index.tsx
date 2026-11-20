import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from '@tanstack/react-query';
import {
  Activity,
  ArrowRight,
  Box,
  Database,
  Map as MapIcon,
  PlayCircle,
  Radio,
  ShieldCheck,
  Siren,
  TableProperties,
} from "lucide-react";
import heroImg from "@/assets/hero-serra.jpg";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/site/PageHeader";
import { dadosCloudQuery } from '@/lib/api';
import { formatBRLCompacto, formatNumero } from "@/lib/format";
import { resumoDesastres } from "@/lib/rules";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GeoRisco Brasil — Inteligência geoespacial para salvar vidas" },
      {
        name: "description",
        content:
          "Telemetria IoT, mapeamento de áreas vulneráveis e alertas automáticos de emergência para a Defesa Civil.",
      },
      { property: "og:title", content: "GeoRisco Brasil — Inteligência geoespacial para salvar vidas" },
      {
        property: "og:description",
        content:
          "Telemetria IoT, mapeamento de áreas vulneráveis e alertas automáticos de emergência para a Defesa Civil.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(dadosCloudQuery),
  component: Index,
});

const SECOES = [
  { to: "/quem-somos", icon: ShieldCheck, titulo: "Quem Somos", texto: "Missão, visão e o triplo impacto ESG." },
  { to: "/mapeamento", icon: MapIcon, titulo: "Mapeamento de Riscos", texto: "Polígonos de vulnerabilidade e sensores IoT." },
  { to: "/historico", icon: TableProperties, titulo: "Histórico de Desastres", texto: "Dados reais, vítimas e custos de reconstrução." },
  { to: "/simulacao", icon: Box, titulo: "Simulação 3D", texto: "Chuva, saturação, deslizamento e cheia do rio." },
  { to: "/midia", icon: PlayCircle, titulo: "Mídia & Vídeos", texto: "Reportagens, relatos e orientações." },
  { to: "/arquitetura", icon: Database, titulo: "Arquitetura SQL", texto: "Spring Boot, Hibernate Spatial e SGBDs." },
  { to: "/alertas", icon: Siren, titulo: "Central de Alertas", texto: "Telemetria e avisos em tempo real." },
] as const;

function Index() {
  const { data } = useSuspenseQuery(dadosCloudQuery);
  const resumo = resumoDesastres(data.desastres);
  const stats = [
    { valor: String(data.areas.length), label: "áreas de risco mapeadas" },
    { valor: String(data.sensores.filter(s => s.status === 'ONLINE').length), label: "sensores IoT ativos" },
    { valor: formatNumero(resumo.mortos), label: "vidas perdidas nos eventos registrados" },
    { valor: formatBRLCompacto(resumo.custo), label: "em reconstrução pós-desastre" },
  ];

  return (
    <>
      <section className="relative isolate min-h-[92vh] overflow-hidden bg-navy-deep pt-16">
        <img
          src={heroImg}
          alt="Vale serrano com cidade às margens de um rio sob nuvens de chuva"
          width={1920}
          height={1088}
          className="absolute inset-0 -z-20 size-full object-cover"
        />
        <div className="bg-hero-overlay absolute inset-0 -z-10" aria-hidden />
        <div className="grid-lines absolute inset-0 -z-10 opacity-30" aria-hidden />

        <Container className="flex min-h-[calc(92vh-4rem)] flex-col justify-center py-16">
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-tech/40 bg-tech/10 px-3 py-1 font-mono text-xs uppercase tracking-[0.16em] text-tech">
            <Radio className="size-3.5" /> Lovable Cloud · dados de teste
          </p>
          <h1 className="mt-6 max-w-4xl text-4xl font-extrabold leading-[1.05] tracking-tight text-navy-foreground sm:text-5xl lg:text-6xl">
            GeoRisco Brasil: <span className="text-tech">Inteligência Geoespacial</span> para Salvar Vidas e
            Prevenir Tragédias Climáticas.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-navy-muted">
            Plataforma integrada de telemetria IoT, mapeamento de áreas vulneráveis e emissão automatizada de
            alertas de emergência.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild variant="hero" size="xl">
              <Link to="/mapeamento">
                Explorar Mapa de Riscos <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="heroOutline" size="xl">
              <Link to="/arquitetura">
                <Database /> Conhecer Arquitetura SQL
              </Link>
            </Button>
          </div>

          <dl className="mt-16 grid max-w-4xl grid-cols-2 gap-px overflow-hidden rounded-xl border border-navy-border bg-navy-border md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="bg-navy-deep/85 p-5 backdrop-blur">
                <dt className="sr-only">{s.label}</dt>
                <dd className="tabular text-2xl font-bold text-navy-foreground">{s.valor}</dd>
                <dd className="mt-1 text-xs text-navy-muted">{s.label}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-foreground">Plataforma</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight">Do sensor no morro ao alerta no celular</h2>
            </div>
            <p className="max-w-md text-muted-foreground">
              Dados fragmentados de pluviômetros, réguas e acelerômetros unificados em um banco geoespacial
              centralizado.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SECOES.map((s) => (
              <Link
                key={s.to}
                to={s.to}
                className="group rounded-xl border bg-card p-6 shadow-card transition hover:-translate-y-0.5 hover:border-tech/60"
              >
                <s.icon className="size-6 text-tech" />
                <h3 className="mt-4 font-semibold">{s.titulo}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.texto}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent-foreground">
                  Acessar <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
            <Link
              to="/contato"
              className="flex flex-col justify-between rounded-xl bg-navy p-6 text-navy-foreground shadow-card"
            >
              <Activity className="size-6 text-warning" />
              <div>
                <h3 className="mt-4 font-semibold">Seu município na rede</h3>
                <p className="mt-1 text-sm text-navy-muted">Integre seu banco SQL existente. Fale com a equipe.</p>
              </div>
            </Link>
          </div>
        </Container>
      </section>

      <section className="border-y bg-surface py-16">
        <Container>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold tracking-tight">Alertas mais recentes</h2>
            <Link to="/alertas" className="text-sm font-medium text-accent-foreground hover:underline">
              Ver central completa →
            </Link>
          </div>
          <ul className="mt-6 grid gap-3 md:grid-cols-3">
            {data.alertas.slice(0, 3).map((a) => (
              <li key={a.id} className="rounded-xl border bg-card p-5 shadow-card">
                <p className="text-xs font-semibold uppercase tracking-wide text-danger">
                  {a.municipio}/{a.uf}
                </p>
                <p className="mt-2 font-semibold">{a.titulo}</p>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{a.mensagem}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
