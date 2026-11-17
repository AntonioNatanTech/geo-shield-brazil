import { createFileRoute, Link } from "@tanstack/react-router";
import { Coins, Handshake, Leaf, Target, Telescope, Users } from "lucide-react";
import evacuacao from "@/assets/video-evacuacao.jpg";
import { Container, PageHeader } from "@/components/site/PageHeader";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/quem-somos")({
  head: () => ({
    meta: [
      { title: "Quem Somos — GeoRisco Brasil" },
      {
        name: "description",
        content: "Missão, visão e impacto ESG da GeoRisco Brasil em parceria com a Defesa Civil.",
      },
      { property: "og:title", content: "Quem Somos — GeoRisco Brasil" },
      { property: "og:description", content: "Missão, visão e impacto ESG da GeoRisco Brasil em parceria com a Defesa Civil." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: QuemSomos,
});

const ESG = [
  {
    icon: Users,
    titulo: "Social",
    texto: "Preservação de vidas e evacuação preventiva de famílias em áreas de risco.",
    tom: "text-danger bg-danger-soft",
  },
  {
    icon: Leaf,
    titulo: "Ambiental",
    texto: "Monitoramento de encostas, bacias hidrográficas e índices pluviométricos.",
    tom: "text-safe-foreground bg-safe-soft",
  },
  {
    icon: Coins,
    titulo: "Econômico",
    texto: "Otimização de recursos públicos e redução do custo de reconstrução pós-desastre.",
    tom: "text-warning-foreground bg-warning-soft",
  },
];

function QuemSomos() {
  return (
    <>
      <PageHeader
        numero="02"
        eyebrow="Propósito institucional"
        titulo="Dados unificados para decisões que salvam vidas"
        descricao="Nascemos da constatação de que as informações sobre risco no Brasil estão espalhadas entre órgãos, planilhas e sistemas que não conversam entre si."
      />
      <section className="py-20">
        <Container className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="flex items-center gap-3 text-accent-foreground">
              <Target className="size-5" />
              <h2 className="font-mono text-xs uppercase tracking-[0.2em]">Missão</h2>
            </div>
            <p className="mt-4 text-2xl font-semibold leading-snug tracking-tight md:text-3xl">
              Reduzir o impacto de eventos climáticos extremos no Brasil unificando dados fragmentados em um
              banco geoespacial centralizado.
            </p>
            <div className="mt-10 flex items-center gap-3 text-accent-foreground">
              <Telescope className="size-5" />
              <h2 className="font-mono text-xs uppercase tracking-[0.2em]">Visão</h2>
            </div>
            <p className="mt-4 text-muted-foreground">
              Ser a infraestrutura de dados de referência para prevenção de desastres no país, com cada
              município conectado, cada encosta monitorada e cada família avisada a tempo.
            </p>
          </div>
          <img
            src={evacuacao}
            alt="Agente da Defesa Civil orientando moradores sobre rota de evacuação"
            width={1280}
            height={720}
            loading="lazy"
            className="aspect-[4/3] w-full rounded-2xl object-cover shadow-card"
          />
        </Container>
      </section>

      <section className="border-y bg-surface py-20">
        <Container>
          <h2 className="text-3xl font-bold tracking-tight">Triplo impacto ESG</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {ESG.map((e) => (
              <article key={e.titulo} className="rounded-xl border bg-card p-7 shadow-card">
                <span className={`inline-flex size-11 items-center justify-center rounded-lg ${e.tom}`}>
                  <e.icon className="size-5" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{e.titulo}</h3>
                <p className="mt-2 text-muted-foreground">{e.texto}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <div className="grid gap-8 rounded-2xl bg-navy-gradient p-8 text-navy-foreground md:grid-cols-[auto_1fr_auto] md:items-center md:p-12">
            <Handshake className="size-12 text-tech" />
            <div>
              <h2 className="text-2xl font-bold">Parceria com a Defesa Civil</h2>
              <p className="mt-2 max-w-2xl text-navy-muted">
                Suporte direto às ações operacionais da Defesa Civil e de órgãos municipais: priorização de
                vistorias, rotas de evacuação, pontos de apoio e emissão coordenada de alertas.
              </p>
            </div>
            <Button asChild variant="hero" size="lg">
              <Link to="/contato">Integrar meu município</Link>
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
