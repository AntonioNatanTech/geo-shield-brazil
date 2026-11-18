import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, Mail, Send } from "lucide-react";
import { Container, PageHeader } from "@/components/site/PageHeader";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { enviarContato } from "@/lib/api";

export const Route = createFileRoute("/contato")({
  head: () => ({
    meta: [
      { title: "FAQ & Contato — GeoRisco Brasil" },
      {
        name: "description",
        content: "Perguntas frequentes sobre sensores IoT, integração SQL e alertas. Fale com a equipe GeoRisco.",
      },
      { property: "og:title", content: "FAQ & Contato — GeoRisco Brasil" },
      {
        property: "og:description",
        content: "Perguntas frequentes sobre sensores IoT, integração SQL e alertas. Fale com a equipe GeoRisco.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Contato,
});

const FAQ = [
  {
    q: "Como os sensores IoT transmitem os dados para o banco?",
    a: "Cada estação (pluviômetro, régua fluviométrica ou acelerômetro) envia leituras em intervalos de 1 a 10 minutos via LoRaWAN, 4G ou satélite, usando MQTT ou HTTPS. Um gateway converte a mensagem em um payload JSON e o envia para a rota REST /api/v1/telemetria da API Spring Boot, que valida, georreferencia e grava a leitura no banco espacial. Se um limiar for ultrapassado, o alerta é publicado em tempo real via SSE/WebSocket.",
  },
  {
    q: "Como um município pode integrar seu banco de dados SQL existente à API GeoRisco Brasil?",
    a: "A API usa Spring Data JPA com Hibernate Spatial, então o município mantém o próprio SGBD (Oracle, PostgreSQL/PostGIS, MySQL ou SQL Server). Basta configurar driver, URL e dialeto no application.properties e mapear as tabelas existentes para as entidades AreaRisco, Sensor e Alerta — ou usar views. Nenhuma alteração é necessária no frontend.",
  },
  {
    q: "Qual a precisão das zonas poligonais mapeadas no sistema?",
    a: "Os polígonos são armazenados em WGS84 (SRID 4326). A precisão depende da fonte: levantamentos de campo e setorização de risco do CPRM/SGB chegam à escala 1:2.000 a 1:5.000; dados derivados de modelos digitais de elevação e imagens de satélite costumam ter resolução de 5 a 30 metros. Cada área registra a fonte e a data da última revisão.",
  },
  {
    q: "Como a população recebe os avisos de evacuação da Defesa Civil?",
    a: "Os alertas emitidos pela Defesa Civil chegam pelo Defesa Civil Alerta (cell broadcast, que toca no celular mesmo no silencioso), SMS gratuito para quem cadastra o CEP no 40199, WhatsApp, sirenes comunitárias e TV por assinatura. A GeoRisco fornece os dados e a área exata do polígono para que o aviso alcance apenas quem está em risco.",
  },
];

const schema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome").max(100),
  email: z.string().trim().email("E-mail inválido").max(255),
  instituicao: z.string().trim().min(2, "Informe o órgão ou instituição").max(150),
  mensagem: z.string().trim().min(10, "Escreva ao menos 10 caracteres").max(2000),
});

type Campos = z.infer<typeof schema>;
const VAZIO: Campos = { nome: "", email: "", instituicao: "", mensagem: "" };

function Contato() {
  const [form, setForm] = useState<Campos>(VAZIO);
  const [erros, setErros] = useState<Partial<Record<keyof Campos, string>>>({});
  const [enviando, setEnviando] = useState(false);

  const set = (k: keyof Campos) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const r = schema.safeParse(form);
    if (!r.success) {
      setErros(Object.fromEntries(r.error.issues.map((i) => [i.path[0], i.message])));
      return;
    }
    setErros({});
    setEnviando(true);
    try {
      const { protocolo } = await enviarContato(r.data);
      toast.success("Mensagem enviada!", { description: `Protocolo ${protocolo}. Responderemos em até 2 dias úteis.` });
      setForm(VAZIO);
    } catch (err) {
      toast.error("Não foi possível enviar", { description: err instanceof Error ? err.message : String(err) });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <PageHeader
        numero="09"
        eyebrow="FAQ & Contato"
        titulo="Dúvidas frequentes e fale conosco"
        descricao="Prefeituras, órgãos de Defesa Civil, universidades e empresas: vamos conectar seus dados à rede GeoRisco."
      />
      <section className="py-14">
        <Container className="grid gap-12 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Perguntas frequentes</h2>
            <Accordion type="single" collapsible className="mt-6 rounded-xl border bg-card px-5 shadow-card">
              {FAQ.map((f, i) => (
                <AccordionItem key={i} value={`q${i}`}>
                  <AccordionTrigger className="text-left text-base font-semibold">{f.q}</AccordionTrigger>
                  <AccordionContent className="leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          <form onSubmit={onSubmit} noValidate className="h-fit space-y-4 rounded-xl border bg-card p-6 shadow-card">
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Mail className="size-5 text-tech" /> Envie uma mensagem
            </h2>
            <Campo id="nome" label="Nome" erro={erros.nome}>
              <Input id="nome" value={form.nome} onChange={set("nome")} autoComplete="name" />
            </Campo>
            <Campo id="email" label="E-mail" erro={erros.email}>
              <Input id="email" type="email" value={form.email} onChange={set("email")} autoComplete="email" />
            </Campo>
            <Campo id="instituicao" label="Órgão / Instituição" erro={erros.instituicao}>
              <Input id="instituicao" value={form.instituicao} onChange={set("instituicao")} placeholder="Ex.: Defesa Civil de Petrópolis" />
            </Campo>
            <Campo id="mensagem" label="Mensagem" erro={erros.mensagem}>
              <Textarea id="mensagem" rows={5} value={form.mensagem} onChange={set("mensagem")} />
            </Campo>
            <Button type="submit" variant="navy" size="lg" className="w-full" disabled={enviando}>
              {enviando ? <Loader2 className="animate-spin" /> : <Send />} Enviar mensagem
            </Button>
          </form>
        </Container>
      </section>
    </>
  );
}

function Campo({ id, label, erro, children }: { id: string; label: string; erro?: string | undefined; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {erro && <p className="text-sm text-danger">{erro}</p>}
    </div>
  );
}
