import type { Desastre, NivelAlerta, Severidade, TipoRisco } from "./domain";

/** Severity → visual tone. Baixo = verde, Médio = amarelo, Alto = vermelho. */
export const SEVERIDADE_TOM: Record<Severidade, "safe" | "warning" | "danger"> = {
  BAIXO: "safe",
  MEDIO: "warning",
  ALTO: "danger",
  CRITICO: "danger",
};

export const SEVERIDADE_LABEL: Record<Severidade, string> = {
  BAIXO: "Baixo",
  MEDIO: "Médio",
  ALTO: "Alto",
  CRITICO: "Crítico",
};

export const TIPO_RISCO_LABEL: Record<TipoRisco, string> = {
  DESLIZAMENTO: "Deslizamento de encosta",
  ENCHENTE: "Enchente e alagamento",
};

/** Alert levels in ascending order of gravity, as issued by Defesa Civil. */
export const NIVEIS_ALERTA: NivelAlerta[] = ["ATENCAO", "ALERTA", "EMERGENCIA", "EVACUACAO"];

export const NIVEL_LABEL: Record<NivelAlerta, string> = {
  ATENCAO: "Atenção",
  ALERTA: "Alerta",
  EMERGENCIA: "Emergência",
  EVACUACAO: "Evacuação Imediata",
};

export function gravidade(nivel: NivelAlerta): number {
  return NIVEIS_ALERTA.indexOf(nivel);
}

export function ordenarAlertas<T extends { nivel: NivelAlerta; minutosAtras: number }>(lista: T[]): T[] {
  return [...lista].sort(
    (a, b) => gravidade(b.nivel) - gravidade(a.nivel) || a.minutosAtras - b.minutosAtras,
  );
}

/** Rain-intensity thresholds (mm/h) used by the 3D simulator to suggest an alert level. */
export function nivelPorChuva(mmPorHora: number): NivelAlerta | null {
  if (mmPorHora >= 80) return "EVACUACAO";
  if (mmPorHora >= 50) return "EMERGENCIA";
  if (mmPorHora >= 30) return "ALERTA";
  if (mmPorHora >= 10) return "ATENCAO";
  return null;
}

export type FiltroTipoDesastre = "TODOS" | TipoRisco | "ROMPIMENTO_BARRAGEM";

export interface FiltroDesastre {
  busca?: string;
  tipo?: FiltroTipoDesastre;
}

export function filtrarDesastres(lista: Desastre[], { busca = "", tipo = "TODOS" }: FiltroDesastre) {
  const q = busca
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
  return [...lista].sort((a, b) => b.data.localeCompare(a.data)).filter((d) => {
    const matchTipo =
      tipo === "TODOS" ||
      d.tipo === tipo ||
      (d.tipo === "ENCHENTE_DESLIZAMENTO" && (tipo === "ENCHENTE" || tipo === "DESLIZAMENTO"));
    if (!matchTipo) return false;
    if (!q) return true;
    const alvo = `${d.localidade} ${d.uf} ${d.tipoDescricao} ${d.data}`
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "");
    return alvo.includes(q);
  });
}

export function resumoDesastres(lista: Desastre[]) {
  return lista.reduce(
    (acc, d) => ({
      mortos: acc.mortos + d.mortos,
      custo: acc.custo + (d.custoReconstrucao ?? 0),
      desalojados: acc.desalojados + (d.desalojados ?? 0),
    }),
    { mortos: 0, custo: 0, desalojados: 0 },
  );
}
