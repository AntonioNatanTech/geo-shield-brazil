import { z } from "zod";

const idOpcional = z.number().int().positive().nullable();
const idObrigatorio = z.number().int().positive("Selecione um registro válido.");
const populacaoOpcional = z.number().int().nonnegative("Informe zero ou mais.").nullable();

export const regiaoInputSchema = z.object({
  id: idOpcional,
  nome: z.string().trim().min(2, "Informe o nome da região.").max(100),
  cep_base: z.string().trim().max(10).nullable(),
  populacao_estimada: populacaoOpcional,
});

export const areaInputSchema = z.object({
  id: idOpcional,
  regiao_id: idObrigatorio,
  nome_localidade: z.string().trim().min(2, "Informe a localidade.").max(100),
  municipio: z.string().trim().min(2, "Informe o município."),
  uf: z.string().trim().toUpperCase().length(2, "Use a sigla com duas letras."),
  tipo_risco: z.enum(["Deslizamento", "Enchente"]),
  nivel_vulnerabilidade: z.enum(["Baixo", "Médio", "Alto", "Crítico"]),
  populacao_exposta: populacaoOpcional,
  poligono: z.string().trim().min(11, "Informe pelo menos três coordenadas."),
});

export const sensorInputSchema = z.object({
  id: idOpcional,
  area_risco_id: idObrigatorio,
  codigo_sensor: z.string().trim().min(3, "Informe o código do sensor.").max(50),
  tipo_sensor: z.enum(["Pluviômetro", "Régua de Nível", "Acelerômetro"]),
  status_operacao: z.enum(["Ativo", "Instável", "Offline"]),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

export const alertaInputSchema = z.object({
  id: idOpcional,
  area_risco_id: idObrigatorio,
  nivel_alerta: z.enum(["Atenção", "Alerta", "Emergência", "Evacuação"]),
  data_emissao: z.string().min(16, "Informe a data e a hora de emissão."),
  status_resolucao: z.enum(["Ativo", "Resolvido"]),
  mensagem: z.string().trim().min(10, "Descreva a orientação do alerta.").max(255),
});

export type RegiaoInput = z.infer<typeof regiaoInputSchema>;
export type AreaInput = z.infer<typeof areaInputSchema>;
export type SensorInput = z.infer<typeof sensorInputSchema>;
export type AlertaInput = z.infer<typeof alertaInputSchema>;

export interface RegiaoAdmin {
  id: number;
  nome: string;
  cep_base: string | null;
  populacao_estimada: number | null;
}

export interface AreaAdmin {
  id: number;
  regiao_id: number | null;
  nome_localidade: string;
  municipio: string;
  uf: string;
  tipo_risco: AreaInput["tipo_risco"];
  nivel_vulnerabilidade: AreaInput["nivel_vulnerabilidade"];
  populacao_exposta: number | null;
  poligono: string;
}

export interface SensorAdmin {
  id: number;
  area_risco_id: number | null;
  codigo_sensor: string;
  tipo_sensor: SensorInput["tipo_sensor"];
  status_operacao: SensorInput["status_operacao"];
  lat: number;
  lng: number;
}

export interface AlertaAdmin {
  id: number;
  area_risco_id: number | null;
  nivel_alerta: AlertaInput["nivel_alerta"];
  data_emissao: string;
  status_resolucao: AlertaInput["status_resolucao"];
  mensagem: string;
}

export interface DadosAdmin {
  regioes: RegiaoAdmin[];
  areas: AreaAdmin[];
  sensores: SensorAdmin[];
  alertas: AlertaAdmin[];
}

/** Converts one "latitude, longitude" pair per line to a closed WGS84 polygon. */
export function poligonoParaWkt(texto: string): string {
  const linhas = texto.split(/\n|;/).map((linha) => linha.trim()).filter(Boolean);
  const pontos = linhas.map((linha) => {
    const partes = linha.split(",").map((parte) => Number(parte.trim()));
    const lat = partes[0];
    const lng = partes[1];
    if (partes.length !== 2 || lat === undefined || lng === undefined || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      throw new Error("Use uma coordenada por linha no formato: latitude, longitude.");
    }
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      throw new Error("Há uma coordenada fora dos limites de latitude ou longitude.");
    }
    return [lat, lng] as const;
  });
  if (pontos.length < 3) throw new Error("Informe pelo menos três coordenadas para formar a área.");
  const primeiro = pontos[0];
  const ultimo = pontos.at(-1);
  if (!primeiro || !ultimo) throw new Error("Informe as coordenadas da área.");
  const anel = primeiro[0] === ultimo[0] && primeiro[1] === ultimo[1] ? pontos : [...pontos, primeiro];
  const coordenadas = anel.map(([lat, lng]) => `${lng} ${lat}`).join(",");
  return `SRID=4326;POLYGON((${coordenadas}))`;
}

/** Converts the public GeoJSON view back to the administrator's editable format. */
export function geoJsonParaTexto(json: unknown): string {
  if (!json || typeof json !== "object" || !("coordinates" in json) || !Array.isArray(json.coordinates)) return "";
  const anel: unknown = json.coordinates[0];
  if (!Array.isArray(anel)) return "";
  const pontos = anel.flatMap((ponto: unknown) => {
    if (!Array.isArray(ponto) || typeof ponto[0] !== "number" || typeof ponto[1] !== "number") return [];
    return [[ponto[1], ponto[0]] as const];
  });
  if (pontos.length > 1) {
    const primeiro = pontos[0];
    const ultimo = pontos.at(-1);
    if (primeiro && ultimo && primeiro[0] === ultimo[0] && primeiro[1] === ultimo[1]) pontos.pop();
  }
  return pontos.map(([lat, lng]) => `${lat}, ${lng}`).join("\n");
}
