import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import type { Alerta, AreaRisco, Desastre, Sensor, TipoDesastre } from './domain';
import { anelGeoJson, nivelCloud, normalizar, severidadeCloud, tipoSensorCloud } from './cloud-mapping';

export const lerDadosCloud = createServerFn({ method: 'GET' }).handler(async () => {
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  const url = process.env['SUPABASE_URL'];
  if (!key || !url) throw new Error('Conexão com Lovable Cloud indisponível.');
  const db = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const h = new Headers(init?.headers);
      if (key.startsWith('sb_') && h.get('Authorization') === `Bearer ${key}`) h.delete('Authorization');
      h.set('apikey', key);
      return fetch(input, { ...init, headers: h });
    } },
  });
  const [ar, sr, al, hi] = await Promise.all([
    db.from('v_area_risco').select('*'), db.from('v_sensor').select('*'),
    db.from('alertadefesacivil').select('*').eq('status_resolucao', 'Ativo').order('data_emissao', { ascending: false }),
    db.from('historicodesastre').select('*').order('data_ocorrencia', { ascending: false }),
  ]);
  for (const r of [ar, sr, al, hi]) if (r.error) throw new Error('Não foi possível carregar os dados do Lovable Cloud.');
  const areas: AreaRisco[] = (ar.data ?? []).flatMap(a => {
    if (a.id == null || a.centro_lat == null || a.centro_lng == null) return [];
    return [{ id: String(a.id), nome: a.nome_localidade ?? '', municipio: a.municipio ?? a.regiao ?? '', uf: a.uf ?? '',
      tipo: normalizar(a.tipo_risco ?? '') === 'ENCHENTE' ? 'ENCHENTE' : 'DESLIZAMENTO',
      severidade: severidadeCloud(a.nivel_vulnerabilidade ?? ''), populacaoExposta: a.populacao_exposta ?? null,
      centro: [a.centro_lat, a.centro_lng], poligono: anelGeoJson(a.geojson) }];
  });
  const sensores: Sensor[] = (sr.data ?? []).flatMap(s => {
    if (s.id == null || s.lat == null || s.lng == null || s.area_risco_id == null) return [];
    return [{ id: s.codigo_sensor ?? String(s.id), nome: s.codigo_sensor ?? '', areaId: String(s.area_risco_id),
      tipo: tipoSensorCloud(s.tipo_sensor ?? ''), lat: s.lat, lng: s.lng, leitura: s.valor_registrado ?? null,
      unidade: s.unidade_medida ?? '', status: s.status_operacao === 'Ativo' ? 'ONLINE' : s.status_operacao === 'Instável' ? 'INSTAVEL' : 'OFFLINE' }];
  });
  const alertas: Alerta[] = (al.data ?? []).map(a => {
    const area = areas.find(x => x.id === String(a.area_risco_id));
    // Area alerts do not identify the originating sensor in the uploaded model.
    return { id: String(a.id), nivel: nivelCloud(a.nivel_alerta), municipio: area?.municipio ?? 'Região não informada', uf: area?.uf ?? '',
      tipo: area?.tipo ?? 'DESLIZAMENTO', titulo: area?.nome ?? 'Alerta da Defesa Civil', mensagem: a.mensagem,
      sensorId: '', leitura: null, unidade: '', minutosAtras: a.data_emissao ? Math.max(0, Math.floor((Date.now() - Date.parse(a.data_emissao + (a.data_emissao.endsWith('Z') ? '' : 'Z'))) / 60000)) : 0 };
  });
  const desastres: Desastre[] = (hi.data ?? []).map(d => {
    const area = areas.find(x => x.id === String(d.area_risco_id));
    const tipos: TipoDesastre[] = ['ENCHENTE', 'DESLIZAMENTO', 'ENCHENTE_DESLIZAMENTO', 'ROMPIMENTO_BARRAGEM'];
    const tipo = tipos.find(t => t === d.tipo_evento) ?? area?.tipo ?? 'ENCHENTE_DESLIZAMENTO';
    return { id: String(d.id), data: d.data_ocorrencia.slice(0, 7), localidade: d.localidade ?? area?.nome ?? 'Localidade não informada',
      uf: d.uf ?? area?.uf ?? '', tipo, tipoDescricao: d.tipo_descricao ?? d.descricao, mortos: d.mortos ?? 0,
      desalojados: d.desalojados, danos: d.descricao, volumePluviometrico: d.volume_pluviometrico ?? 'Não informado', custoReconstrucao: d.danos_estimados };
  });
  return { areas, sensores, alertas, desastres };
});