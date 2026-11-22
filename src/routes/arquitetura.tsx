import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowDown, ArrowRight, Cpu, Database, Layers, Monitor, Radio, Server, Zap } from "lucide-react";
import { Container, PageHeader } from "@/components/site/PageHeader";
import { Badge } from "@/components/ui/badge";
import { API_CONFIGURADA, ENDPOINTS } from "@/lib/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/arquitetura")({
  head: () => ({
    meta: [
      { title: "Arquitetura Técnica & Banco SQL — GeoRisco Brasil" },
      {
        name: "description",
        content:
          "API Spring Boot com Hibernate Spatial compatível com Oracle Spatial, PostGIS, MySQL e SQL Server, com alertas via SSE.",
      },
      { property: "og:title", content: "Arquitetura Técnica & Banco SQL — GeoRisco Brasil" },
      {
        property: "og:description",
        content:
          "API Spring Boot com Hibernate Spatial compatível com Oracle Spatial, PostGIS, MySQL e SQL Server, com alertas via SSE.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Arquitetura,
});

const SGBDS = [
  {
    id: "oracle",
    nome: "Oracle Autonomous DB",
    ext: "Oracle Spatial",
    config: `spring.datasource.url=jdbc:oracle:thin:@georisco_high?TNS_ADMIN=/wallet
spring.datasource.driver-class-name=oracle.jdbc.OracleDriver
spring.jpa.database-platform=org.hibernate.dialect.OracleDialect
# Hibernate 6+: suporte espacial ativado pelo módulo hibernate-spatial`,
  },
  {
    id: "postgres",
    nome: "PostgreSQL",
    ext: "PostGIS",
    config: `spring.datasource.url=jdbc:postgresql://db:5432/georisco
spring.datasource.driver-class-name=org.postgresql.Driver
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect
# CREATE EXTENSION postgis;`,
  },
  {
    id: "mysql",
    nome: "MySQL 8",
    ext: "Spatial nativo",
    config: `spring.datasource.url=jdbc:mysql://db:3306/georisco
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
spring.jpa.database-platform=org.hibernate.dialect.MySQLDialect`,
  },
  {
    id: "sqlserver",
    nome: "Microsoft SQL Server",
    ext: "geography / geometry",
    config: `spring.datasource.url=jdbc:sqlserver://db:1433;databaseName=georisco
spring.datasource.driver-class-name=com.microsoft.sqlserver.jdbc.SQLServerDriver
spring.jpa.database-platform=org.hibernate.dialect.SQLServerDialect`,
  },
];

const ENTIDADE = `@Entity
@Table(name = "area_risco")
public class AreaRisco {
  @Id @GeneratedValue
  private UUID id;
  private String nome;
  @Enumerated(EnumType.STRING) private TipoRisco tipo;        // DESLIZAMENTO | ENCHENTE
  @Enumerated(EnumType.STRING) private Severidade severidade; // BAIXO | MEDIO | ALTO

  @Column(columnDefinition = "geometry")   // org.locationtech.jts.geom.Polygon
  private Polygon poligono;                // SRID 4326
}

public interface AreaRiscoRepository extends JpaRepository<AreaRisco, UUID> {
  @Query("select a from AreaRisco a where st_contains(a.poligono, :ponto) = true")
  List<AreaRisco> contendo(@Param("ponto") Point ponto);   // HQL portável entre SGBDs
}`;

const SSE = `@GetMapping(path = "/api/v1/alertas/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
public Flux<ServerSentEvent<AlertaDTO>> stream() {
  return alertaService.fluxo()
      .map(a -> ServerSentEvent.builder(a).event("alerta").build());
}`;

const PAYLOAD = `POST /api/v1/telemetria
{
  "sensorId": "pet-oficina-plu",
  "tipo": "PLUVIOMETRO",
  "leitura": 62.4,
  "unidade": "mm/h",
  "coordenada": { "lat": -22.501, "lng": -43.197 },
  "timestamp": "2026-11-17T09:05:00-03:00"
}`;

const CAMADAS = [
  { icon: Radio, titulo: "Sensores IoT", texto: "Pluviômetros, réguas e acelerômetros via LoRaWAN / 4G / MQTT" },
  { icon: Server, titulo: "API Spring Boot", texto: "REST JSON + regras de alerta + SSE/WebSocket" },
  { icon: Layers, titulo: "Spring Data JPA + Hibernate Spatial", texto: "Camada de persistência portável (JTS)" },
  { icon: Database, titulo: "SGBD espacial", texto: "Oracle Spatial · PostGIS · MySQL · SQL Server" },
];

function Arquitetura() {
  const [sgbd, setSgbd] = useState("postgres");
  const atual = SGBDS.find((s) => s.id === sgbd) ?? SGBDS[0];
  if (!atual) return null;

  return (
    <>
      <PageHeader
        numero="07"
        eyebrow="Arquitetura & conexão SQL"
        titulo="Modelo geoespacial conectado ao Lovable Cloud"
        descricao="Regiões, áreas de risco, sensores, leituras, alertas e histórico de desastres seguem o modelo enviado. PostgreSQL com PostGIS armazena polígonos e pontos em SRID 4326."
      />

      <section className="py-16">
        <Container>
          <h2 className="text-2xl font-bold tracking-tight">Fluxo de dados</h2>
          <div className="mt-8 grid items-stretch gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr]">
            {CAMADAS.map((c, i) => (
              <div key={c.titulo} className="contents">
                <div className="rounded-xl border bg-card p-5 shadow-card">
                  <c.icon className="size-6 text-tech" />
                  <h3 className="mt-3 font-semibold">{c.titulo}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{c.texto}</p>
                </div>
                {i < CAMADAS.length - 1 && (
                  <div className="flex items-center justify-center text-tech">
                    <ArrowRight className="hidden size-5 lg:block" />
                    <ArrowDown className="size-5 lg:hidden" />
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-dashed border-tech/60 bg-tech-soft p-4 text-sm">
            <Monitor className="size-5 shrink-0 text-accent-foreground" />
            <div className="text-sm">
              <strong>Conexão atual:</strong> Lovable Cloud com PostgreSQL/PostGIS. A integração externa opcional usa{" "}
              <code className="rounded bg-card px-1.5 py-0.5 font-mono text-xs">VITE_GEORISCO_API_URL</code>{" "}
              para apontar para o seu backend.{" "}
              <Badge variant={API_CONFIGURADA ? "safe" : "warning"} className="ml-1">
                {API_CONFIGURADA ? "API externa" : "Lovable Cloud conectado"}
              </Badge>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-y bg-surface py-16">
        <Container className="mb-10">
          <h2 className="text-2xl font-bold">Seu modelo de dados</h2>
          <p className="mt-3 text-muted-foreground">Regiao → AreaRisco → Sensor → LeituraSensor. AreaRisco também se relaciona a AlertaDefesaCivil e HistoricoDesastre. Os nomes aparecem em minúsculas no banco, seguindo a convenção do PostgreSQL.</p>
          <p className="mt-3 text-muted-foreground">Um pluviômetro com leitura de 40 mm/h ou mais gera Emergência automaticamente. Réguas e acelerômetros não acionam essa regra. Os registros iniciais são dados de teste, não alertas oficiais; não há envio automático para a Defesa Civil.</p>
        </Container>
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">SGBDs suportados</h2>
            <p className="mt-3 text-muted-foreground">
              As entidades usam tipos geométricos JTS (<code className="font-mono text-sm">Point</code>,{" "}
              <code className="font-mono text-sm">Polygon</code>). O Hibernate Spatial traduz funções como{" "}
              <code className="font-mono text-sm">st_contains</code> e{" "}
              <code className="font-mono text-sm">st_distance</code> para o dialeto de cada banco.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-2">
              {SGBDS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={sgbd === s.id}
                  onClick={() => setSgbd(s.id)}
                  className={cn(
                    "rounded-lg border bg-card p-4 text-left transition",
                    sgbd === s.id ? "border-tech shadow-tech" : "hover:border-tech/50",
                  )}
                >
                  <span className="block text-sm font-semibold">{s.nome}</span>
                  <span className="block text-xs text-muted-foreground">{s.ext}</span>
                </button>
              ))}
            </div>
          </div>
          <Codigo titulo="application.properties" codigo={atual.config} />
        </Container>
      </section>

      <section className="py-16">
        <Container className="grid gap-6 lg:grid-cols-2">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
              <Cpu className="size-6 text-tech" /> Entidade geoespacial
            </h2>
            <div className="mt-6">
              <Codigo titulo="AreaRisco.java" codigo={ENTIDADE} />
            </div>
          </div>
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
              <Zap className="size-6 text-warning" /> Pipeline em tempo real
            </h2>
            <div className="mt-6 space-y-4">
              <Codigo titulo="Payload JSON do sensor" codigo={PAYLOAD} />
              <Codigo titulo="AlertaController.java — Server-Sent Events" codigo={SSE} />
            </div>
          </div>
        </Container>
      </section>

      <section className="pb-20">
        <Container>
          <h2 className="text-2xl font-bold tracking-tight">Rotas REST consumidas por este frontend</h2>
          <div className="mt-6 overflow-hidden rounded-xl border bg-card shadow-card">
            {Object.entries(ENDPOINTS).map(([nome, rota]) => (
              <div key={nome} className="flex items-center gap-4 border-b px-5 py-3 last:border-0">
                <Badge variant={nome === "contato" ? "warning" : nome === "alertasStream" ? "danger" : "tech"}>
                  {nome === "contato" ? "POST" : nome === "alertasStream" ? "SSE" : "GET"}
                </Badge>
                <code className="font-mono text-sm">{rota}</code>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}

function Codigo({ titulo, codigo }: { titulo: string; codigo: string }) {
  return (
    <figure className="overflow-hidden rounded-xl border border-navy-border bg-navy-deep shadow-card">
      <figcaption className="flex items-center gap-2 border-b border-navy-border px-4 py-2.5 font-mono text-xs text-navy-muted">
        <span className="size-2.5 rounded-full bg-danger" />
        <span className="size-2.5 rounded-full bg-warning" />
        <span className="size-2.5 rounded-full bg-safe" />
        <span className="ml-2">{titulo}</span>
      </figcaption>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-navy-foreground">
        <code>{codigo}</code>
      </pre>
    </figure>
  );
}
