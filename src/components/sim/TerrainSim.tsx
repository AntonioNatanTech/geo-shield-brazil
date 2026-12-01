import { Canvas } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { Building2, Droplets, Home, MapPinned, Mountain, RotateCcw, Waves, X } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TerrainScene } from "./TerrainScene";
import { gerarCasas } from "@/sim/terrain";
import {
  contarAtingidas,
  criarEstado,
  aplicarCenario,
  iniciarDeslizamento,
  type Cenario,
  leituraRegua,
  nivelAlertaSim,
  SIM,
  type SimState,
} from "@/sim/state";
import { avaliarCasa, contarStatus, STATUS_LABEL, type StatusRisco } from "@/sim/risco";
import { NIVEL_LABEL } from "@/lib/rules";
import type { NivelAlerta } from "@/lib/domain";
import { cn } from "@/lib/utils";
import { QRCodeSVG } from "qrcode.react";

const SITE_URL = "https://geo-shield-brazil.lovable.app";

const TOM_ALERTA: Record<NivelAlerta, "tech" | "warning" | "danger" | "solidDanger"> = {
  ATENCAO: "tech",
  ALERTA: "warning",
  EMERGENCIA: "danger",
  EVACUACAO: "solidDanger",
};
const TOM_STATUS: Record<StatusRisco, "safe" | "warning" | "danger"> = {
  VERDE: "safe",
  AMARELO: "warning",
  VERMELHO: "danger",
};
const DOT_STATUS: Record<StatusRisco, string> = {
  VERDE: "bg-safe",
  AMARELO: "bg-warning",
  VERMELHO: "bg-danger",
};

export default function TerrainSim() {
  const sim = useRef<SimState>(criarEstado());
  const casas = useMemo(() => gerarCasas(), []);
  const [ready, setReady] = useState(false);
  const [cenario, setCenario] = useState<Cenario>("LIVRE");
  const [versao, setVersao] = useState(0);
  const [chuva, setChuva] = useState(sim.current.chuva);
  const [rio, setRio] = useState(0);
  const [manterSaturado, setManterSaturado] = useState(false);
  const [selecionada, setSelecionada] = useState<number | null>(null);
  const [hud, setHud] = useState({
    sat: sim.current.saturacao,
    regua: 2,
    alagadas: 0,
    soterradas: 0,
    desl: 0,
    status: { VERDE: casas.length, AMARELO: 0, VERMELHO: 0 } as Record<StatusRisco, number>,
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      const s = sim.current;
      const { alagadas, soterradas } = contarAtingidas(casas, s);
      setHud({
        sat: s.saturacao,
        regua: leituraRegua(s.nivelAgua),
        alagadas,
        soterradas,
        desl: s.deslizamento,
        status: contarStatus(casas, s),
      });
      if (s.cenario === "RS2024") setRio(Math.round(s.rio * 100));
    }, 250);
    return () => window.clearInterval(id);
  }, [casas]);

  // Dev-only hook for scripted checks
  useEffect(() => {
    if (import.meta.env.DEV)
      (window as unknown as { __sim: unknown }).__sim = { state: sim.current, casas };
  }, [casas]);

  const nivel = nivelAlertaSim({ ...sim.current, chuva }, hud.alagadas + hud.soterradas);
  const casaSel = selecionada !== null ? casas[selecionada] : undefined;
  const avaliacao = casaSel ? avaliarCasa(casaSel, sim.current) : null;

  const reset = () => {
    Object.assign(sim.current, criarEstado());
    setChuva(sim.current.chuva);
    setRio(0);
    setManterSaturado(false);
    setSelecionada(null);
    setCenario("LIVRE");
    setVersao((v) => v + 1);
  };

  const escolherCenario = (c: Cenario) => {
    aplicarCenario(sim.current, c);
    setCenario(c);
    setChuva(sim.current.chuva);
    setRio(0);
    setManterSaturado(false);
    setSelecionada(null);
    setVersao((v) => v + 1);
  };
  const info = CENARIOS.find((c) => c.id === cenario)!;

  return (
    <div className="space-y-4">
      <div
        className="grid gap-3 md:grid-cols-3"
        role="radiogroup"
        aria-label="Cenário da simulação"
      >
        {CENARIOS.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={cenario === c.id}
            onClick={() => escolherCenario(c.id)}
            className={cn(
              "rounded-xl border bg-card p-4 text-left shadow-card transition-colors hover:border-tech",
              cenario === c.id && "border-tech ring-2 ring-tech/40",
            )}
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              {c.tag}
            </p>
            <p className="mt-1 font-semibold">{c.titulo}</p>
            <p className="mt-1 text-xs text-muted-foreground">{c.resumo}</p>
          </button>
        ))}
      </div>
      {cenario !== "LIVRE" && (
        <div className="rounded-xl border border-l-4 border-l-danger bg-card p-4 text-sm shadow-card">
          <p className="font-semibold">{info.titulo}</p>
          <p className="mt-1 text-muted-foreground">{info.detalhe}</p>
          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {info.danos.map((d) => (
              <div key={d.rotulo} className="rounded-lg bg-surface p-3">
                <dt className="text-xs text-muted-foreground">{d.rotulo}</dt>
                <dd className="tabular mt-0.5 text-lg font-bold text-danger">{d.valor}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-xs text-muted-foreground">Fonte: {info.fonte}</p>
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div
          className="relative h-[540px] overflow-hidden rounded-xl border bg-surface shadow-card md:h-[680px]"
          data-scene-ready={ready ? "true" : undefined}
        >
          <Canvas shadows camera={{ position: [34, 26, 34], fov: 42 }} dpr={[1, 1.75]}>
            <TerrainScene
              sim={sim}
              casas={casas}
              selecionada={selecionada}
              onSelect={setSelecionada}
              onReady={() => setReady(true)}
              versao={versao}
              cenario={cenario}
            />
          </Canvas>
          {!ready && (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
              Gerando maquete urbana…
            </div>
          )}

          <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
            {nivel ? (
              <Badge variant={TOM_ALERTA[nivel]} className="text-sm">
                {NIVEL_LABEL[nivel]}
              </Badge>
            ) : (
              <Badge variant="safe" className="text-sm">
                Normal
              </Badge>
            )}
            <Badge variant="outline" className="bg-card/90 text-sm">
              {casas.length} edificações
            </Badge>
            <Badge variant="outline" className="bg-card/90 text-sm">
              6 sensores · 70 pessoas
            </Badge>
          </div>

          <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap items-center gap-3 rounded-md bg-card/90 px-3 py-1.5 text-xs">
            {(["VERDE", "AMARELO", "VERMELHO"] as StatusRisco[]).map((s) => (
              <span key={s} className="inline-flex items-center gap-1.5">
                <span className={cn("size-2.5 rounded-full", DOT_STATUS[s])} />
                {STATUS_LABEL[s]} <strong className="tabular">{hud.status[s]}</strong>
              </span>
            ))}
            <span className="hidden text-muted-foreground sm:inline">
              · Clique em uma casa ou prédio
            </span>
          </div>

          {casaSel && avaliacao && (
            <div className="absolute right-3 top-3 w-[min(320px,calc(100%-1.5rem))] rounded-xl border bg-popover p-4 shadow-card">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {casaSel.tipo === "PREDIO" ? (
                    <Building2 className="size-5 text-accent-foreground" />
                  ) : (
                    <Home className="size-5 text-accent-foreground" />
                  )}
                  <div>
                    <p className="text-sm font-semibold leading-tight">{casaSel.nome}</p>
                    <p className="font-mono text-xs text-muted-foreground">{casaSel.codigo}</p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Fechar"
                  onClick={() => setSelecionada(null)}
                  className="rounded p-1 text-muted-foreground hover:bg-muted"
                >
                  <X className="size-4" />
                </button>
              </div>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Nível de risco</dt>
                  <dd>
                    <Badge variant={TOM_STATUS[avaliacao.status]}>
                      {STATUS_LABEL[avaliacao.status]}
                    </Badge>
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Status do solo</dt>
                  <dd className="text-right font-medium">{avaliacao.solo}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Limite pluviométrico</dt>
                  <dd className="tabular font-semibold">{casaSel.limiteChuva} mm/h</dd>
                </div>
              </dl>
              <div className="mt-3 rounded-lg bg-tech-soft p-3 text-sm">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-accent-foreground">
                  <MapPinned className="size-3.5" /> Rota de evacuação sugerida
                </p>
                <p className="mt-1">{casaSel.rota}</p>
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <section className="rounded-xl border bg-card p-5 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Droplets className="size-4 text-tech" /> Intensidade de chuva
              </h2>
              <span className="tabular font-mono text-lg font-semibold">{chuva} mm/h</span>
            </div>
            <Slider
              className="mt-4"
              value={[chuva]}
              max={SIM.CHUVA_MAX}
              step={5}
              onValueChange={([v = 0]) => {
                setChuva(v);
                sim.current.chuva = v;
              }}
              aria-label="Intensidade de chuva em milímetros por hora"
            />
            <div className="mt-2 flex justify-between text-xs text-muted-foreground">
              <span>0</span>
              <span>Moderada 30</span>
              <span>Crítica {SIM.CHUVA_CRITICA}+</span>
            </div>
          </section>

          <section className="space-y-4 rounded-xl border bg-card p-5 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Mountain className="size-4 text-warning" /> Saturação do solo
              </h2>
              <span className="tabular font-mono text-lg font-semibold">
                {Math.round(hud.sat * 100)}%
              </span>
            </div>
            <Slider
              value={[Math.round(hud.sat * 100)]}
              max={100}
              step={1}
              disabled={manterSaturado}
              onValueChange={([v = 0]) => {
                sim.current.saturacao = v / 100;
                setHud((h) => ({ ...h, sat: v / 100 }));
              }}
              aria-label="Saturação do solo em porcentagem"
            />
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="sat" className="text-sm">
                Manter solo saturado
              </label>
              <Switch
                id="sat"
                checked={manterSaturado}
                onCheckedChange={(v) => {
                  setManterSaturado(v);
                  sim.current.soloSaturado = v;
                }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Com saturação ≥ {SIM.SATURACAO_CRITICA * 100}% e chuva ≥ {SIM.CHUVA_CRITICA} mm/h o
              talude rompe automaticamente.
            </p>
            <Button
              variant="warning"
              className="w-full"
              disabled={hud.desl > 0}
              onClick={() => {
                iniciarDeslizamento(sim.current);
                setManterSaturado(true);
              }}
            >
              <Mountain />
              {hud.desl > 0
                ? hud.desl < 1
                  ? "Deslizamento em curso…"
                  : "Deslizamento concluído"
                : "Simular deslizamento"}
            </Button>
          </section>

          <section className="space-y-4 rounded-xl border bg-card p-5 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Waves className="size-4 text-tech" /> Nível do rio
              </h2>
              <span className="tabular font-mono text-lg font-semibold">
                {hud.regua.toFixed(1).replace(".", ",")} m
              </span>
            </div>
            <Slider
              value={[rio]}
              max={100}
              step={1}
              onValueChange={([v = 0]) => {
                setRio(v);
                sim.current.rio = v / 100;
              }}
              aria-label="Elevação do nível do rio"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Leito normal</span>
              <span>Cheia máxima</span>
            </div>
          </section>

          <section className="rounded-xl border bg-navy p-5 text-navy-foreground shadow-card">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-tech">
              Impacto estimado
            </h2>
            <dl className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <dt className="text-xs text-navy-muted">Alagadas</dt>
                <dd className="tabular text-2xl font-bold text-tech">{hud.alagadas}</dd>
              </div>
              <div>
                <dt className="text-xs text-navy-muted">Soterradas</dt>
                <dd className="tabular text-2xl font-bold text-warning">{hud.soterradas}</dd>
              </div>
            </dl>
            <Button variant="heroOutline" size="sm" className="mt-4 w-full" onClick={reset}>
              <RotateCcw /> Reiniciar simulação
            </Button>
          </section>
          <section className="flex items-center gap-4 rounded-xl border bg-card p-4 shadow-card">
            <div className="shrink-0 rounded-md bg-white p-2">
              <QRCodeSVG value={SITE_URL} size={96} aria-label="QR code do site GeoRisco Brasil" />
            </div>
            <div className="min-w-0 text-sm">
              <p className="font-semibold">Acesse pelo celular</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Aponte a câmera para abrir o GeoRisco Brasil.
              </p>
              <p className="mt-1 truncate font-mono text-xs text-accent-foreground">
                geo-shield-brazil.lovable.app
              </p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

const CENARIOS: {
  id: Cenario;
  tag: string;
  titulo: string;
  resumo: string;
  detalhe: string;
  danos: { rotulo: string; valor: string }[];
  fonte: string;
}[] = [
  {
    id: "LIVRE",
    tag: "Modo livre",
    titulo: "Controle manual",
    resumo: "Ajuste chuva, solo e rio como quiser.",
    detalhe: "",
    danos: [],
    fonte: "",
  },
  {
    id: "RS2024",
    tag: "Rio Grande do Sul · mai/2024",
    titulo: "Enchente do Rio Grande do Sul",
    resumo: "Chuva persistente e rio subindo até a cheia máxima.",
    detalhe:
      "Reprodução didática da maior enchente da história do RS: chuvas contínuas elevaram rios como o Taquari e o Guaíba, inundando cidades inteiras (183 mortes e mais de 580 mil desalojados). Veja a água tomar a planície, as réguas dispararem e as pessoas fugirem para o ponto de encontro no alto do morro.",
    danos: [
      { rotulo: "Mortes", valor: "183" },
      { rotulo: "Desaparecidos", valor: "27" },
      { rotulo: "Desalojados", valor: "580 mil+" },
      { rotulo: "Pessoas afetadas", valor: "2,4 mi" },
      { rotulo: "Municípios atingidos", valor: "478" },
      { rotulo: "Prejuízo estimado", valor: "R$ 88,9 bi" },
    ],
    fonte: "Defesa Civil do Rio Grande do Sul; Governo do Estado do RS (2024).",
  },
  {
    id: "BRUMADINHO",
    tag: "Brumadinho (MG) · jan/2019",
    titulo: "Rompimento da barragem de Brumadinho",
    resumo: "Onda de lama de rejeitos descendo o vale em dia sem chuva.",
    detalhe:
      "Reprodução didática do rompimento da barragem B1 da Vale na Mina Córrego do Feijão: cerca de 12 milhões de m³ de rejeitos desceram o vale em minutos, sem chuva no momento, e 272 pessoas morreram. Veja a lama soterrar casas e quem não consegue chegar ao ponto seguro a tempo.",
    danos: [
      { rotulo: "Mortes", valor: "272" },
      { rotulo: "Rejeitos liberados", valor: "12 mi m³" },
      { rotulo: "Rio Paraopeba afetado", valor: "~300 km" },
      { rotulo: "Municípios atingidos", valor: "26" },
      { rotulo: "Tempo até a lama", valor: "minutos" },
      { rotulo: "Acordo de reparação", valor: "R$ 37,7 bi" },
    ],
    fonte: "Governo de Minas Gerais; TJMG — Acordo de reparação Vale (2021).",
  },
];
