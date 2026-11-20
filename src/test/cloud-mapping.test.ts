import { describe, expect, it } from 'vitest';
import { anelGeoJson, nivelCloud, severidadeCloud, tipoSensorCloud } from '@/lib/cloud-mapping';

describe('Uploaded spatial model', () => {
  it('preserves Crítico rather than reducing it to Alto', () => {
    expect(severidadeCloud('Crítico')).toBe('CRITICO');
  });
  it('maps the three supplied sensor types', () => {
    expect(tipoSensorCloud('Pluviômetro')).toBe('PLUVIOMETRO');
    expect(tipoSensorCloud('Régua de Nível')).toBe('REGUA_FLUVIOMETRICA');
    expect(tipoSensorCloud('Acelerômetro')).toBe('ACELEROMETRO');
  });
  it('keeps emergency and evacuation separate', () => {
    expect(nivelCloud('Emergência')).toBe('EMERGENCIA');
    expect(nivelCloud('Evacuação')).toBe('EVACUACAO');
  });
  it('converts uploaded longitude/latitude to map latitude/longitude', () => {
    expect(anelGeoJson({ coordinates: [[[-43.178, -22.505], [-43.175, -22.508]]] })).toEqual([[-22.505,-43.178],[-22.508,-43.175]]);
  });
});