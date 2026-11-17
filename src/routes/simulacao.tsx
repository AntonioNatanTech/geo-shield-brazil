import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { Container, PageHeader } from "@/components/site/PageHeader";

const TerrainSim = lazy(() => import("@/components/sim/TerrainSim"));

export const Route = createFileRoute("/simulacao")({
  head: () => ({
    meta: [
      { title: "Simulação 3D de Terreno — GeoRisco Brasil" },
      {
        name: "description",
        content: "Maquete topográfica interativa: simule chuva, saturação do solo, deslizamento e cheia do rio.",
      },
      { property: "og:title", content: "Simulação 3D de Terreno — GeoRisco Brasil" },
      {
        property: "og:description",
        content: "Maquete topográfica interativa: simule chuva, saturação do solo, deslizamento e cheia do rio.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Simulacao,
});

function Simulacao() {
  return (
    <>
      <PageHeader
        numero="05"
        eyebrow="Modelo interativo WebGL"
        titulo="Simulador de terreno: morro, rio e cidade"
        descricao="Uma comunidade densa na encosta e uma cidade inteira na planície. Aumente a chuva, sature o solo, provoque um deslizamento e eleve o rio para ver quantas casas são atingidas."
      />
      <section className="py-10">
        <Container>
          <ClientOnly fallback={<Placeholder />}>
            <Suspense fallback={<Placeholder />}>
              <TerrainSim />
            </Suspense>
          </ClientOnly>
          <p className="mt-6 max-w-3xl text-sm text-muted-foreground">
            Modelo didático: limiares de alerta usados aqui — Atenção a partir de 10 mm/h, Alerta 30 mm/h,
            Emergência 50 mm/h e Evacuação 80 mm/h ou quando há edificações atingidas.
          </p>
        </Container>
      </section>
    </>
  );
}

function Placeholder() {
  return (
    <div className="grid-lines flex h-[520px] items-center justify-center rounded-xl border bg-surface text-sm text-muted-foreground md:h-[640px]">
      Carregando simulador 3D…
    </div>
  );
}
