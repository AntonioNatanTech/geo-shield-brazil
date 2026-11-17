import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Clock, ExternalLink, Play } from "lucide-react";
import { Container, PageHeader } from "@/components/site/PageHeader";
import { Badge } from "@/components/ui/badge";
import { CATEGORIA_LABEL, VIDEOS, type CategoriaVideo } from "@/data/midia";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/midia")({
  head: () => ({
    meta: [
      { title: "Mídia & Vídeos de Conscientização — GeoRisco Brasil" },
      {
        name: "description",
        content: "Reportagens, relatos de sobreviventes e orientações de evacuação da Defesa Civil.",
      },
      { property: "og:title", content: "Mídia & Vídeos de Conscientização — GeoRisco Brasil" },
      {
        property: "og:description",
        content: "Reportagens, relatos de sobreviventes e orientações de evacuação da Defesa Civil.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Midia,
});

const CATS: ("TODOS" | CategoriaVideo)[] = ["TODOS", "REPORTAGEM", "RELATO", "ORIENTACAO", "TECNOLOGIA"];

function Midia() {
  const [cat, setCat] = useState<"TODOS" | CategoriaVideo>("TODOS");
  const lista = VIDEOS.filter((v) => cat === "TODOS" || v.categoria === cat);
  const [destaque, ...resto] = lista;

  return (
    <>
      <PageHeader
        numero="06"
        eyebrow="Conscientização"
        titulo="Mídia & vídeos de impacto"
        descricao="Informação salva vidas. Assista, compartilhe e saiba como agir antes, durante e depois de um evento extremo."
      />
      <section className="py-10">
        <Container>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar vídeos">
            {CATS.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={cat === c}
                onClick={() => setCat(c)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm font-medium transition",
                  cat === c ? "border-navy bg-navy text-navy-foreground" : "bg-card hover:border-tech",
                )}
              >
                {c === "TODOS" ? "Todos" : CATEGORIA_LABEL[c]}
              </button>
            ))}
          </div>

          {destaque && (
            <a
              href={destaque.url}
              target="_blank"
              rel="noreferrer"
              className="group mt-8 grid overflow-hidden rounded-2xl border bg-card shadow-card md:grid-cols-[1.5fr_1fr]"
            >
              <Thumb src={destaque.thumb} titulo={destaque.titulo} duracao={destaque.duracao} grande />
              <div className="flex flex-col justify-center p-6 md:p-10">
                <Badge variant="tech" className="w-fit">
                  {CATEGORIA_LABEL[destaque.categoria]}
                </Badge>
                <h2 className="mt-4 text-2xl font-bold leading-snug tracking-tight">{destaque.titulo}</h2>
                <p className="mt-3 text-muted-foreground">{destaque.descricao}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent-foreground">
                  Assistir no YouTube <ExternalLink className="size-4" />
                </span>
              </div>
            </a>
          )}

          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {resto.map((v) => (
              <li key={v.id}>
                <a href={v.url} target="_blank" rel="noreferrer" className="group block">
                  <div className="overflow-hidden rounded-xl border shadow-card">
                    <Thumb src={v.thumb} titulo={v.titulo} duracao={v.duracao} />
                  </div>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-accent-foreground">
                    {CATEGORIA_LABEL[v.categoria]}
                  </p>
                  <h3 className="mt-1 font-semibold leading-snug group-hover:underline">{v.titulo}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{v.descricao}</p>
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}

function Thumb({ src, titulo, duracao, grande }: { src: string; titulo: string; duracao: string; grande?: boolean }) {
  return (
    <div className="relative aspect-video overflow-hidden bg-navy">
      <img
        src={src}
        alt={titulo}
        width={1280}
        height={720}
        loading="lazy"
        className="size-full object-cover transition duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-navy-deep/25 transition group-hover:bg-navy-deep/10" />
      <span
        className={cn(
          "absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-tech text-tech-foreground shadow-tech transition group-hover:scale-110",
          grande ? "size-20" : "size-14",
        )}
      >
        <Play className={cn("fill-current", grande ? "size-8" : "size-6")} />
      </span>
      <span className="tabular absolute bottom-3 right-3 inline-flex items-center gap-1 rounded bg-navy-deep/85 px-2 py-0.5 font-mono text-xs text-navy-foreground">
        <Clock className="size-3" /> {duracao}
      </span>
    </div>
  );
}
