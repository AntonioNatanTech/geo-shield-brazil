import { Canvas } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { Droplets, Mountain, RotateCcw, Waves } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TerrainScene } from "./TerrainScene";
import { gerarCasas } from "@/sim/terrain";
import { contarAtingidas, criarEstado, leituraRegua, nivelAlertaSim, SIM, type SimState } from "@/sim/state";
import { NIVEL_LABEL } from "@/lib/rules";
import type { NivelAlerta } from "@/lib/domain";

const TOM_ALERTA: Record<NivelAlerta, "tech" | "warning" | "danger" | "solidDanger"> = {
  ATENCAO: "tech",
  ALERTA: "warning",
  EMERGENCIA: "danger",
  EVACUACAO: "solidDanger",
};

export default function TerrainSim() {
  const sim = useRef<SimState>(criarEstado());
  const casas = useMemo(() => gerarCasas(), []);
  const [ready, setReady] = useState(false);
  const [chuva, setChuva] = useState(sim.current.chuva);
  const [saturado, setSaturado] = useState(false);
  const [cheia, setCheia] = useState(false);
  const [hud, setHud] = useState({ sat: 0, regua: 2, alagadas: 0, soterradas: 0, desl: 0 });

  useEffect(() => {
    const id = window.setInterval(() => {
      const s = sim.current;
      const { alagadas, soterradas } = contarAtingidas(casas, s);
      setHud({ sat: s.saturacao, regua: leituraRegua(s.nivelAgua), alagadas, soterradas, desl: s.deslizamento });
    }, 250);
    return () => window.clearInterval(id);
  }, [casas]);

  // Dev-only hook for scripted checks
  useEffect(() => {
    if (import.meta.env.DEV) (window as unknown as { __sim: unknown }).__sim = { state: sim.current, casas };
  }, [casas]);

  const nivel = nivelAlertaSim({ ...sim.current, chuva }, hud.alagadas + hud.soterradas);

  const reset = () => {
    Object.assign(sim.current, criarEstado());
    setChuva(sim.current.chuva);
    setSaturado(false);
    setCheia(false);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      <div
        className="relative h-[520px] overflow-hidden rounded-xl border bg-surface shadow-card md:h-[640px]"
        data-scene-ready={ready ? "true" : undefined}
      >
        <Canvas shadows camera={{ position: [34, 26, 34], fov: 42 }} dpr={[1, 1.75]}>
          <TerrainScene sim={sim} onReady={() => setReady(true)} />
        </Canvas>
        {!ready && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
            Gerando maquete topográfica…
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
        </div>
        <p className="pointer-events-none absolute bottom-3 left-3 rounded-md bg-card/85 px-2 py-1 text-xs text-muted-foreground">
          Arraste para girar · role para aproximar
        </p>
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
            onValueChange={([v]) => {
              setChuva(v);
              sim.current.chuva = v;
            }}
            aria-label="Intensidade de chuva em milímetros por hora"
          />
          <div className="mt-2 flex justify-between text-xs text-muted-foreground">
            <span>0</span>
            <span>Moderada 30</span>
            <span>Extrema 80+</span>
          </div>
        </section>

        <section className="space-y-4 rounded-xl border bg-card p-5 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="sat" className="flex items-center gap-2 text-sm font-semibold">
              <Mountain className="size-4 text-warning" /> Solo saturado
            </label>
            <Switch
              id="sat"
              checked={saturado}
              onCheckedChange={(v) => {
                setSaturado(v);
                sim.current.soloSaturado = v;
              }}
            />
          </div>
          <Medidor label="Saturação do solo" valor={hud.sat} />
          <Button
            variant="warning"
            className="w-full"
            disabled={hud.desl > 0}
            onClick={() => {
              sim.current.soloSaturado = true;
              setSaturado(true);
              sim.current.deslizando = true;
              sim.current.deslizamento = 0.001;
            }}
          >
            <Mountain /> {hud.desl > 0 ? (hud.desl < 1 ? "Deslizamento em curso…" : "Deslizamento concluído") : "Simular deslizamento"}
          </Button>
        </section>

        <section className="space-y-4 rounded-xl border bg-card p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Waves className="size-4 text-tech" /> Régua fluviométrica
            </h2>
            <span className="tabular font-mono text-lg font-semibold">{hud.regua.toFixed(1).replace(".", ",")} m</span>
          </div>
          <Button
            variant={cheia ? "outline" : "navy"}
            className="w-full"
            onClick={() => {
              const v = !cheia;
              setCheia(v);
              sim.current.cheia = v;
            }}
          >
            <Waves /> {cheia ? "Baixar nível do rio" : "Elevar nível do rio"}
          </Button>
        </section>

        <section className="rounded-xl border bg-navy p-5 text-navy-foreground shadow-card">
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-tech">Impacto estimado</h2>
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
      </aside>
    </div>
  );
}

function Medidor({ label, valor }: { label: string; valor: number }) {
  const pct = Math.round(valor * 100);
  const cor = pct >= 85 ? "bg-danger" : pct >= 55 ? "bg-warning" : "bg-safe";
  return (
    <div>
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="tabular font-semibold">{pct}%</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
        <div className={`h-full rounded-full transition-all ${cor}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
