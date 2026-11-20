import type { AreaRisco, Severidade, TipoSensor, NivelAlerta } from './domain';

export function normalizar(valor: string) {
  return valor.normalize('NFD').replace(/\p{Diacritic}/gu, '').toUpperCase();
}
export function severidadeCloud(valor: string): Severidade {
  const v = normalizar(valor);
  if (v === 'CRITICO') return 'CRITICO';
  if (v === 'ALTO') return 'ALTO';
  if (v === 'MEDIO') return 'MEDIO';
  return 'BAIXO';
}
export function tipoSensorCloud(valor: string): TipoSensor {
  const v = normalizar(valor);
  return v.startsWith('PLUV') ? 'PLUVIOMETRO' : v.startsWith('ACEL') ? 'ACELEROMETRO' : 'REGUA_FLUVIOMETRICA';
}
export function nivelCloud(valor: string): NivelAlerta {
  const v = normalizar(valor);
  return v.startsWith('EVAC') ? 'EVACUACAO' : v === 'EMERGENCIA' ? 'EMERGENCIA' : v === 'ALERTA' ? 'ALERTA' : 'ATENCAO';
}
export function anelGeoJson(json: unknown): AreaRisco['poligono'] {
  if (!json || typeof json !== 'object' || !('coordinates' in json) || !Array.isArray(json.coordinates)) return [];
  const ring: unknown = json.coordinates[0];
  if (!Array.isArray(ring)) return [];
  return ring.flatMap((p: unknown) => Array.isArray(p) && typeof p[0] === 'number' && typeof p[1] === 'number' ? [[p[1], p[0]] as [number, number]] : []);
}