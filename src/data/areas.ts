import type { AreaRisco, Sensor, Severidade, TipoRisco, TipoSensor } from "@/lib/domain";

/** Deterministic irregular polygon around a center (radius in km). */
function poligono(lat: number, lng: number, rKm: number, seed: number): [number, number][] {
  const pts: [number, number][] = [];
  const n = 11;
  const dLat = rKm / 111;
  const dLng = rKm / (111 * Math.cos((lat * Math.PI) / 180));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 0.65 + 0.35 * Math.abs(Math.sin(seed * 12.9898 + i * 78.233));
    pts.push([lat + Math.sin(a) * dLat * k, lng + Math.cos(a) * dLng * k * 1.25]);
  }
  return pts;
}

type Seed = [string, string, string, TipoRisco, Severidade, number, number, number, number];

// [id, nome, municipio/UF, tipo, severidade, lat, lng, raio km, população exposta]
const SEEDS: Seed[] = [
  ["pet-oficina", "Morro da Oficina", "Petrópolis/RJ", "DESLIZAMENTO", "ALTO", -22.507, -43.188, 1.6, 12400],
  ["pet-quitandinha", "Quitandinha e Independência", "Petrópolis/RJ", "DESLIZAMENTO", "MEDIO", -22.535, -43.214, 1.8, 18600],
  ["nf-serrana", "Encostas de Nova Friburgo", "Nova Friburgo/RJ", "DESLIZAMENTO", "MEDIO", -22.283, -42.532, 2.2, 9800],
  ["cub-serramar", "Serra do Mar — Cota 200", "Cubatão/SP", "DESLIZAMENTO", "ALTO", -23.865, -46.418, 2.4, 7600],
  ["ssb-sahy", "Vila Sahy e Barra do Sahy", "São Sebastião/SP", "DESLIZAMENTO", "ALTO", -23.773, -45.705, 1.5, 5200],
  ["rec-ibura", "Morros do Ibura e Jordão", "Recife/PE", "DESLIZAMENTO", "ALTO", -8.118, -34.943, 1.9, 31000],
  ["rec-altojose", "Alto José do Pinho / Casa Amarela", "Recife/PE", "DESLIZAMENTO", "MEDIO", -8.018, -34.915, 1.4, 22000],
  ["ssa-suburbio", "Encostas do Subúrbio Ferroviário", "Salvador/BA", "DESLIZAMENTO", "MEDIO", -12.905, -38.478, 2.0, 26500],
  ["bh-serra", "Aglomerado da Serra", "Belo Horizonte/MG", "DESLIZAMENTO", "BAIXO", -19.945, -43.918, 1.5, 14200],
  ["taq-lajeado", "Planície do Rio Taquari", "Lajeado e Estrela/RS", "ENCHENTE", "ALTO", -29.462, -51.962, 3.6, 41000],
  ["poa-sarandi", "Sarandi e 4º Distrito", "Porto Alegre/RS", "ENCHENTE", "ALTO", -29.985, -51.185, 3.2, 92000],
  ["can-mathias", "Mathias Velho", "Canoas/RS", "ENCHENTE", "ALTO", -29.925, -51.2, 2.4, 67000],
  ["itj-blumenau", "Várzea do Rio Itajaí-Açu", "Blumenau/SC", "ENCHENTE", "ALTO", -26.912, -49.065, 2.8, 38000],
  ["itj-foz", "Foz do Itajaí-Açu", "Itajaí/SC", "ENCHENTE", "MEDIO", -26.905, -48.675, 2.6, 29000],
  ["sp-pantanal", "Jardim Pantanal — Várzea do Tietê", "São Paulo/SP", "ENCHENTE", "ALTO", -23.497, -46.432, 2.2, 45000],
  ["sp-aricanduva", "Bacia do Aricanduva", "São Paulo/SP", "ENCHENTE", "MEDIO", -23.565, -46.505, 2.0, 52000],
  ["rj-pavuna", "Rio Acari e Pavuna", "Rio de Janeiro/RJ", "ENCHENTE", "MEDIO", -22.818, -43.362, 2.1, 61000],
  ["rec-capibaribe", "Margens do Capibaribe", "Recife/PE", "ENCHENTE", "MEDIO", -8.045, -34.92, 1.8, 34000],
  ["rb-acre", "Orla do Rio Acre", "Rio Branco/AC", "ENCHENTE", "MEDIO", -9.97, -67.81, 2.6, 19000],
  ["cwb-iguacu", "Várzea do Rio Iguaçu", "Curitiba/PR", "ENCHENTE", "BAIXO", -25.505, -49.21, 2.4, 11000],
];

export const AREAS_RISCO: AreaRisco[] = SEEDS.map(([id, nome, mun, tipo, severidade, lat, lng, r, pop], i) => {
  const [municipio = mun, uf = ""] = mun.split("/");
  return {
    id,
    nome,
    municipio,
    uf,
    tipo,
    severidade,
    populacaoExposta: pop,
    poligono: poligono(lat, lng, r, i + 1),
    centro: [lat, lng],
  };
});

const SENSOR_INFO: Record<TipoSensor, { nome: string; unidade: string; base: number; amp: number }> = {
  PLUVIOMETRO: { nome: "Pluviômetro", unidade: "mm/h", base: 8, amp: 46 },
  REGUA_FLUVIOMETRICA: { nome: "Régua fluviométrica", unidade: "m", base: 1.2, amp: 5.5 },
  ACELEROMETRO: { nome: "Acelerômetro de solo", unidade: "mm/s²", base: 0.4, amp: 6 },
};

export const SENSORES: Sensor[] = AREAS_RISCO.flatMap((a, i) => {
  const tipos: TipoSensor[] =
    a.tipo === "DESLIZAMENTO" ? ["PLUVIOMETRO", "ACELEROMETRO"] : ["PLUVIOMETRO", "REGUA_FLUVIOMETRICA"];
  return tipos.map((tipo, j) => {
    const info = SENSOR_INFO[tipo];
    const k = Math.abs(Math.sin((i + 1) * 3.7 + j * 1.3));
    const sev = a.severidade === "ALTO" ? 1 : a.severidade === "MEDIO" ? 0.6 : 0.3;
    return {
      id: `${a.id}-${tipo.slice(0, 3).toLowerCase()}`,
      nome: `${info.nome} ${a.municipio}`,
      tipo,
      areaId: a.id,
      lat: a.centro[0] + (j === 0 ? 0.006 : -0.008) * (1 + k),
      lng: a.centro[1] + (j === 0 ? -0.009 : 0.007) * (1 + k),
      leitura: Math.round((info.base + info.amp * sev * k) * 10) / 10,
      unidade: info.unidade,
      status: k > 0.93 ? "INSTAVEL" : "ONLINE",
    };
  });
});

export const SENSOR_LABEL: Record<TipoSensor, string> = {
  PLUVIOMETRO: "Pluviômetro",
  REGUA_FLUVIOMETRICA: "Régua fluviométrica",
  ACELEROMETRO: "Acelerômetro de solo",
};
