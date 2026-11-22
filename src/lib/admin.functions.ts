import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import {
  alertaInputSchema,
  areaInputSchema,
  geoJsonParaTexto,
  poligonoParaWkt,
  regiaoInputSchema,
  sensorInputSchema,
  type AreaAdmin,
  type DadosAdmin,
} from "./admin-schema";

type ClienteAutenticado = SupabaseClient<Database>;

async function exigirAdmin(supabase: ClienteAutenticado, userId: string) {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error || data !== true) throw new Error("Acesso restrito a administradores autorizados.");
}

function erroGravacao(error: { code?: string }, entidade: string): never {
  if (error.code === "23505") throw new Error(`Já existe um cadastro com esse identificador em ${entidade}.`);
  if (error.code === "42501") throw new Error("Sua conta não tem permissão de administrador.");
  throw new Error(`Não foi possível salvar em ${entidade}. Revise os campos e tente novamente.`);
}

export const listarDadosAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<DadosAdmin> => {
    await exigirAdmin(context.supabase, context.userId);
    const [regioes, areas, sensores, alertas] = await Promise.all([
      context.supabase.from("regiao").select("*").order("nome"),
      context.supabase.from("v_area_risco").select("*").order("nome_localidade"),
      context.supabase.from("v_sensor").select("*").order("codigo_sensor"),
      context.supabase.from("alertadefesacivil").select("*").order("data_emissao", { ascending: false }),
    ]);
    for (const resultado of [regioes, areas, sensores, alertas]) {
      if (resultado.error) throw new Error("Não foi possível carregar os cadastros administrativos.");
    }

    const areasAdmin: AreaAdmin[] = (areas.data ?? []).flatMap((area) => {
      if (area.id == null) return [];
      return [{
        id: area.id,
        regiao_id: null,
        nome_localidade: area.nome_localidade ?? "",
        municipio: area.municipio ?? "",
        uf: area.uf ?? "",
        tipo_risco: area.tipo_risco === "Enchente" ? "Enchente" : "Deslizamento",
        nivel_vulnerabilidade: ["Baixo", "Médio", "Alto", "Crítico"].includes(area.nivel_vulnerabilidade ?? "")
          ? area.nivel_vulnerabilidade as AreaAdmin["nivel_vulnerabilidade"]
          : "Baixo",
        populacao_exposta: area.populacao_exposta,
        poligono: geoJsonParaTexto(area.geojson),
      }];
    });
    const regiaoIds = new Map<number, number>();
    // The public view has no region id; fetch the editable source rows for this mapping.
    const { data: areasBase, error: areasBaseError } = await context.supabase.from("arearisco").select("id, regiao_id");
    if (areasBaseError) throw new Error("Não foi possível carregar os vínculos das áreas de risco.");
    for (const area of areasBase ?? []) regiaoIds.set(area.id, area.regiao_id ?? 0);
    for (const area of areasAdmin) area.regiao_id = regiaoIds.get(area.id) || null;

    return {
      regioes: regioes.data ?? [],
      areas: areasAdmin,
      sensores: (sensores.data ?? []).flatMap((sensor) => {
        if (sensor.id == null || sensor.lat == null || sensor.lng == null) return [];
        return [{
          id: sensor.id,
          area_risco_id: sensor.area_risco_id,
          codigo_sensor: sensor.codigo_sensor ?? "",
          tipo_sensor: sensor.tipo_sensor === "Acelerômetro" ? "Acelerômetro" : sensor.tipo_sensor === "Régua de Nível" ? "Régua de Nível" : "Pluviômetro",
          status_operacao: sensor.status_operacao === "Offline" ? "Offline" : sensor.status_operacao === "Instável" ? "Instável" : "Ativo",
          lat: sensor.lat,
          lng: sensor.lng,
        }];
      }),
      alertas: (alertas.data ?? []).map((alerta) => ({
        id: alerta.id,
        area_risco_id: alerta.area_risco_id,
        nivel_alerta: ["Alerta", "Emergência", "Evacuação"].includes(alerta.nivel_alerta)
          ? alerta.nivel_alerta as DadosAdmin["alertas"][number]["nivel_alerta"]
          : "Atenção",
        data_emissao: alerta.data_emissao ?? "",
        status_resolucao: alerta.status_resolucao === "Resolvido" ? "Resolvido" : "Ativo",
        mensagem: alerta.mensagem,
      })),
    };
  });

export const salvarRegiao = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => regiaoInputSchema.parse(input))
  .handler(async ({ data, context }) => {
    await exigirAdmin(context.supabase, context.userId);
    const payload = { nome: data.nome, cep_base: data.cep_base || null, populacao_estimada: data.populacao_estimada };
    const resultado = data.id
      ? await context.supabase.from("regiao").update(payload).eq("id", data.id)
      : await context.supabase.from("regiao").insert(payload);
    if (resultado.error) erroGravacao(resultado.error, "regiões");
    return { ok: true };
  });

export const salvarArea = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => areaInputSchema.parse(input))
  .handler(async ({ data, context }) => {
    await exigirAdmin(context.supabase, context.userId);
    const payload = {
      regiao_id: data.regiao_id,
      nome_localidade: data.nome_localidade,
      municipio: data.municipio,
      uf: data.uf,
      tipo_risco: data.tipo_risco,
      nivel_vulnerabilidade: data.nivel_vulnerabilidade,
      populacao_exposta: data.populacao_exposta,
      geometria: poligonoParaWkt(data.poligono) as unknown,
    };
    const resultado = data.id
      ? await context.supabase.from("arearisco").update(payload).eq("id", data.id)
      : await context.supabase.from("arearisco").insert(payload);
    if (resultado.error) erroGravacao(resultado.error, "áreas de risco");
    return { ok: true };
  });

export const salvarSensor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => sensorInputSchema.parse(input))
  .handler(async ({ data, context }) => {
    await exigirAdmin(context.supabase, context.userId);
    const payload = {
      area_risco_id: data.area_risco_id,
      codigo_sensor: data.codigo_sensor,
      tipo_sensor: data.tipo_sensor,
      status_operacao: data.status_operacao,
      localizacao: `SRID=4326;POINT(${data.lng} ${data.lat})` as unknown,
    };
    const resultado = data.id
      ? await context.supabase.from("sensor").update(payload).eq("id", data.id)
      : await context.supabase.from("sensor").insert(payload);
    if (resultado.error) erroGravacao(resultado.error, "sensores");
    return { ok: true };
  });

export const salvarAlerta = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => alertaInputSchema.parse(input))
  .handler(async ({ data, context }) => {
    await exigirAdmin(context.supabase, context.userId);
    const payload = {
      area_risco_id: data.area_risco_id,
      nivel_alerta: data.nivel_alerta,
      data_emissao: new Date(data.data_emissao).toISOString(),
      status_resolucao: data.status_resolucao,
      mensagem: data.mensagem,
    };
    const resultado = data.id
      ? await context.supabase.from("alertadefesacivil").update(payload).eq("id", data.id)
      : await context.supabase.from("alertadefesacivil").insert(payload);
    if (resultado.error) erroGravacao(resultado.error, "alertas");
    return { ok: true };
  });
