/**
 * GeoRisco API client.
 * When VITE_GEORISCO_API_URL is set, every call hits the Spring Boot REST API
 * (`/api/v1/...`) and alerts stream over Server-Sent Events. Without it — or if the API is
 * unreachable — the bundled sample data is returned so the UI keeps working.
 */
import { queryOptions } from "@tanstack/react-query";
import { lerDadosCloud } from "./cloud.functions";
import { supabase } from "@/integrations/supabase/client";
import type { Alerta, AreaRisco, ContatoPayload, Desastre, Sensor } from "./domain";

export const API_BASE = (import.meta.env.VITE_GEORISCO_API_URL ?? "").replace(/\/$/, "");
export const API_CONFIGURADA = API_BASE.length > 0;

export const ENDPOINTS = {
  areasRisco: "/api/v1/areas-risco",
  sensores: "/api/v1/sensores",
  desastres: "/api/v1/desastres",
  alertas: "/api/v1/alertas",
  alertasStream: "/api/v1/alertas/stream",
  contato: "/api/v1/contato",
} as const;

async function getJson<T>(path: string): Promise<T> {
    const res = await fetch(`${API_BASE}${path}`, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    return (await res.json()) as T;
}

export const dadosCloudQuery = queryOptions({ queryKey: ['cloud-dados'], queryFn: () => lerDadosCloud() });

export const areasRiscoQuery = queryOptions({
  queryKey: ["areas-risco"],
  queryFn: async () => API_CONFIGURADA ? getJson<AreaRisco[]>(ENDPOINTS.areasRisco) : (await lerDadosCloud()).areas,
  refetchInterval: 30000,
});

export const sensoresQuery = queryOptions({
  queryKey: ["sensores"],
  queryFn: async () => API_CONFIGURADA ? getJson<Sensor[]>(ENDPOINTS.sensores) : (await lerDadosCloud()).sensores,
  refetchInterval: 15000,
});

export const desastresQuery = queryOptions({
  queryKey: ["desastres"],
  queryFn: async () => API_CONFIGURADA ? getJson<Desastre[]>(ENDPOINTS.desastres) : (await lerDadosCloud()).desastres,
});

export const alertasQuery = queryOptions({
  queryKey: ["alertas"],
  queryFn: async () => API_CONFIGURADA ? getJson<Alerta[]>(ENDPOINTS.alertas) : (await lerDadosCloud()).alertas,
  refetchInterval: 15000,
});

export async function enviarContato(payload: ContatoPayload): Promise<{ protocolo: string }> {
  if (!API_CONFIGURADA) {
    await new Promise((r) => setTimeout(r, 600));
    return { protocolo: `GR-${Date.now().toString(36).toUpperCase()}` };
  }
  const res = await fetch(`${API_BASE}${ENDPOINTS.contato}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Falha ao enviar (${res.status}): ${await res.text()}`);
  return res.json();
}

/**
 * Subscribes to live alerts. Uses SSE from the API when configured;
 * otherwise emits simulated telemetry updates. Returns an unsubscribe function.
 * Call only in the browser (useEffect).
 */
export function assinarAlertas(onAlerta: (a: Alerta) => void, onMudanca: () => void): () => void {
  if (API_CONFIGURADA && typeof EventSource !== "undefined") {
    const es = new EventSource(`${API_BASE}${ENDPOINTS.alertasStream}`);
    es.addEventListener("alerta", (ev) => onAlerta(JSON.parse((ev as MessageEvent).data)));
    es.onmessage = (ev) => onAlerta(JSON.parse(ev.data));
    return () => es.close();
  }
  const channel = supabase.channel(`alertas-${crypto.randomUUID()}`).on('postgres_changes',
    { event: '*', schema: 'public', table: 'alertadefesacivil' }, onMudanca).subscribe();
  return () => { void supabase.removeChannel(channel); };
}
