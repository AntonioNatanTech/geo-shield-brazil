const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

/** "2024-05" → "Mai/2024" (locale-independent so SSR and browser match). */
export function formatMesAno(iso: string): string {
  const [ano, mes] = iso.split("-");
  return `${MESES[Number(mes) - 1]}/${ano}`;
}

/** Compact BRL: 97e9 → "R$ 97 bilhões", 1.5e9 → "R$ 1,5 bilhão", 6e8 → "R$ 600 milhões". */
export function formatBRLCompacto(valor: number): string {
  const fmt = (n: number) => {
    const r = Math.round(n * 10) / 10;
    return Number.isInteger(r) ? String(r) : r.toFixed(1).replace(".", ",");
  };
  if (valor >= 1e9) {
    const n = valor / 1e9;
    return `R$ ${fmt(n)} ${n < 2 ? "bilhão" : "bilhões"}`;
  }
  if (valor >= 1e6) {
    const n = valor / 1e6;
    return `R$ ${fmt(n)} ${n < 2 ? "milhão" : "milhões"}`;
  }
  return `R$ ${formatNumero(valor)}`;
}

/** Thousands separator with dots, deterministic across environments. */
export function formatNumero(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function formatMinutos(m: number): string {
  if (m < 1) return "agora";
  if (m < 60) return `há ${Math.round(m)} min`;
  const h = Math.floor(m / 60);
  return `há ${h} h`;
}
