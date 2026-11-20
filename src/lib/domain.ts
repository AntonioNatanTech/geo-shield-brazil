/**
 * Domain types mirroring the Spring Boot API's JSON contracts
 * (entities AreaRisco, Sensor, Desastre, Alerta). Keep field names in sync with the backend DTOs.
 */
export type TipoRisco = "DESLIZAMENTO" | "ENCHENTE";
export type Severidade = "BAIXO" | "MEDIO" | "ALTO" | "CRITICO";
export type TipoSensor = "PLUVIOMETRO" | "REGUA_FLUVIOMETRICA" | "ACELEROMETRO";
export type TipoDesastre = TipoRisco | "ENCHENTE_DESLIZAMENTO" | "ROMPIMENTO_BARRAGEM";
export type NivelAlerta = "ATENCAO" | "ALERTA" | "EMERGENCIA" | "EVACUACAO";

export interface AreaRisco {
  id: string;
  nome: string;
  municipio: string;
  uf: string;
  tipo: TipoRisco;
  severidade: Severidade;
  populacaoExposta: number | null;
  /** GeoJSON-like ring as [lat, lng] pairs (WGS84 / SRID 4326) */
  poligono: [number, number][];
  centro: [number, number];
}

export interface Sensor {
  id: string;
  nome: string;
  tipo: TipoSensor;
  areaId: string;
  lat: number;
  lng: number;
  leitura: number | null;
  unidade: string;
  status: "ONLINE" | "INSTAVEL" | "OFFLINE";
}

export interface Desastre {
  id: string;
  data: string; // ISO yyyy-mm
  localidade: string;
  uf: string;
  tipo: TipoDesastre;
  tipoDescricao: string;
  mortos: number;
  desalojados: number | null;
  danos: string;
  volumePluviometrico: string;
  /** BRL; null when no consolidated public estimate exists */
  custoReconstrucao: number | null;
}

export interface Alerta {
  id: string;
  nivel: NivelAlerta;
  municipio: string;
  uf: string;
  tipo: TipoRisco;
  titulo: string;
  mensagem: string;
  sensorId: string;
  leitura: number | null;
  unidade: string;
  /** minutes ago the alert was issued (mock); the API returns an ISO timestamp */
  minutosAtras: number;
}

export interface ContatoPayload {
  nome: string;
  email: string;
  instituicao: string;
  mensagem: string;
}
