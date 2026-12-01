import { nivelPorChuva } from "@/lib/rules";
import type { NivelAlerta } from "@/lib/domain";
import { TERRENO, type Casa } from "./terrain";

export const SIM = {
  CHUVA_MAX: 150,
  /** saturation gained per second at 100 mm/h */
  SATURACAO_TAXA: 0.06,
  SECAGEM_TAXA: 0.01,
  RIO_POR_CHUVA: 0.9, // extra water level at CHUVA_MAX
  RIO_VELOCIDADE: 0.45, // units / s
  DESL_VELOCIDADE: 0.22, // progress / s
  SATURACAO_CRITICA: 0.95,
  CHUVA_CRITICA: 60, // mm/h
} as const;

export type Cenario = "LIVRE" | "RS2024" | "BRUMADINHO";

export interface SimState {
  cenario: Cenario;
  chuva: number;
  saturacao: number;
  soloSaturado: boolean;
  deslizamento: number; // 0 idle, (0,1] progress
  deslizando: boolean;
  /** river level control, 0 (normal) to 1 (maximum flood) */
  rio: number;
  nivelAgua: number;
}

export function criarEstado(): SimState {
  return {
    cenario: "LIVRE",
    chuva: 25,
    saturacao: 0.2,
    soloSaturado: false,
    deslizamento: 0,
    deslizando: false,
    rio: 0,
    nivelAgua: TERRENO.NIVEL_RIO_NORMAL,
  };
}

export function passo(s: SimState, dt: number) {
  if (s.soloSaturado) s.saturacao = Math.min(1, s.saturacao + dt * 0.5);
  else if (s.chuva > 0) s.saturacao = Math.min(1, s.saturacao + (s.chuva / 100) * SIM.SATURACAO_TAXA * dt);
  else s.saturacao = Math.max(0, s.saturacao - SIM.SECAGEM_TAXA * dt);

  // RS 2024: the river keeps rising for days under persistent rain
  if (s.cenario === "RS2024") s.rio = Math.min(1, s.rio + dt * 0.06);

  const alvo =
    TERRENO.NIVEL_RIO_NORMAL +
    (s.chuva / SIM.CHUVA_MAX) * SIM.RIO_POR_CHUVA +
    s.rio * (TERRENO.NIVEL_CHEIA_MAX - TERRENO.NIVEL_RIO_NORMAL);
  const diff = alvo - s.nivelAgua;
  s.nivelAgua += Math.sign(diff) * Math.min(Math.abs(diff), SIM.RIO_VELOCIDADE * dt);

  // Critical threshold: saturated soil under heavy rain triggers the landslide on its own
  if (s.cenario !== "RS2024" && !s.deslizando && s.deslizamento === 0 && s.saturacao >= SIM.SATURACAO_CRITICA && s.chuva >= SIM.CHUVA_CRITICA) {
    s.deslizando = true;
  }
  if (s.deslizando) {
    s.deslizamento = Math.min(1, s.deslizamento + SIM.DESL_VELOCIDADE * dt);
    if (s.deslizamento >= 1) s.deslizando = false;
  }
}

export function frenteDeslizamento(t: number) {
  // ease-out: fast start, slows as debris spreads
  const e = 1 - Math.pow(1 - t, 2);
  return TERRENO.DESL_X_INICIO + (TERRENO.DESL_X_FIM - TERRENO.DESL_X_INICIO) * e;
}

export function casaSoterrada(c: Casa, t: number) {
  return t > 0 && c.noCorredor && c.x <= frenteDeslizamento(t);
}

export function casaAlagada(c: Casa, nivelAgua: number) {
  return nivelAgua > c.y + 0.15;
}

export function contarAtingidas(casas: Casa[], s: SimState) {
  let alagadas = 0;
  let soterradas = 0;
  for (const c of casas) {
    if (casaSoterrada(c, s.deslizamento)) soterradas++;
    else if (casaAlagada(c, s.nivelAgua)) alagadas++;
  }
  return { alagadas, soterradas };
}

/** River gauge reading in metres shown to the user (normal ≈ 2 m). */
export function leituraRegua(nivelAgua: number) {
  return 2 + (nivelAgua - TERRENO.NIVEL_RIO_NORMAL) * 3.2;
}

export function iniciarDeslizamento(s: SimState) {
  if (s.deslizamento > 0) return;
  s.soloSaturado = true;
  s.saturacao = 1;
  s.deslizando = true;
}

export function nivelAlertaSim(s: SimState, atingidas: number): NivelAlerta | null {
  if (s.deslizamento > 0 || atingidas > 0) return "EVACUACAO";
  const base = nivelPorChuva(s.chuva);
  if (s.saturacao > 0.85 && base && base !== "EVACUACAO") return "EMERGENCIA";
  return base;
}

/** Applies a historical scenario preset on a fresh state. */
export function aplicarCenario(s: SimState, c: Cenario) {
  Object.assign(s, criarEstado(), { cenario: c });
  if (c === "RS2024") {
    s.chuva = 110;
    s.saturacao = 0.7;
  } else if (c === "BRUMADINHO") {
    // Dam failure on a dry day: no rain, the tailings wave descends the valley
    s.chuva = 0;
    s.deslizando = true;
  }
}
