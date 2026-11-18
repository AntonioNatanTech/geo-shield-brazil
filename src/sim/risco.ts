import type { Casa } from "./terrain";
import { casaAlagada, casaSoterrada, type SimState } from "./state";

/** Per-structure risk: Verde = normal/solo estável, Amarelo = atenção, Vermelho = emergência. */
export type StatusRisco = "VERDE" | "AMARELO" | "VERMELHO";

export const STATUS_LABEL: Record<StatusRisco, string> = {
  VERDE: "Normal",
  AMARELO: "Atenção",
  VERMELHO: "Emergência",
};

const ORDEM: StatusRisco[] = ["VERDE", "AMARELO", "VERMELHO"];
const pior = (a: StatusRisco, b: StatusRisco) => (ORDEM.indexOf(a) >= ORDEM.indexOf(b) ? a : b);

export interface AvaliacaoCasa {
  status: StatusRisco;
  solo: string;
}

export function avaliarCasa(c: Casa, s: SimState): AvaliacaoCasa {
  if (casaSoterrada(c, s.deslizamento)) return { status: "VERMELHO", solo: "Em movimento — atingida pelo deslizamento" };
  if (casaAlagada(c, s.nivelAgua)) return { status: "VERMELHO", solo: "Alagado — água acima do térreo" };

  const folga = c.y - s.nivelAgua;
  let status: StatusRisco = folga < 0.5 ? "VERMELHO" : folga < 1.0 ? "AMARELO" : "VERDE";
  let solo = folga < 1.0 ? "Encharcado — rio próximo da cota" : "Estável";

  if (c.zona !== "PLANICIE") {
    const fator = c.noCorredor ? 1.15 : 1;
    const indice = Math.max(s.chuva / c.limiteChuva, s.saturacao) * fator;
    status = pior(status, indice >= 0.9 ? "VERMELHO" : indice >= 0.55 ? "AMARELO" : "VERDE");
    if (folga >= 1.0) solo = s.saturacao >= 0.75 ? "Saturado" : s.saturacao >= 0.4 ? "Úmido" : "Estável";
  } else if (s.chuva >= c.limiteChuva) {
    status = pior(status, "AMARELO");
  }
  return { status, solo };
}

export function contarStatus(casas: Casa[], s: SimState) {
  const r: Record<StatusRisco, number> = { VERDE: 0, AMARELO: 0, VERMELHO: 0 };
  for (const c of casas) r[avaliarCasa(c, s).status]++;
  return r;
}
