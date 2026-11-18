/**
 * GeoRisco API client.
 * When VITE_GEORISCO_API_URL is set, every call hits the Spring Boot REST API
 * (`/api/v1/...`) and alerts stream over Server-Sent Events. Without it — or if the API is
 * unreachable — the bundled sample data is returned so the UI keeps working.
 */
import { queryOptions } from "@tanstack/react-query";
import { AREAS_RISCO, SENSORES } from "@/data/areas";
import { DESASTRES } from "@/data/desastres";
import { ALERTAS } from "@/data/alertas";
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

async function getJson<T>(path: string, fallback: T): Promise<T> {
  if (!API_CONFIGURADA) return fallback;
  try {
    const res = await fetch(`${API_BASE}${path}`, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    return (await res.json()) as T;
  } catch (err) {
    console.warn(`[GeoRisco API] ${path} indisponível, usando dados locais.`, err);
    return fallback;
  }
}

export const areasRiscoQuery = queryOptions({
  queryKey: ["areas-risco"],
  queryFn: () => getJson<AreaRisco[]>(ENDPOINTS.areasRisco, AREAS_RISCO),
});

export const sensoresQuery = queryOptions({
  queryKey: ["sensores"],
  queryFn: () => getJson<Sensor[]>(ENDPOINTS.sensores, SENSORES),
});

export const desastresQuery = queryOptions({
  queryKey: ["desastres"],
  queryFn: () => getJson<Desastre[]>(ENDPOINTS.desastres, DESASTRES),
});

export const alertasQuery = queryOptions({
  queryKey: ["alertas"],
  queryFn: () => getJson<Alerta[]>(ENDPOINTS.alertas, ALERTAS),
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
export function assinarAlertas(onAlerta: (a: Alerta) => void): () => void {
  if (API_CONFIGURADA && typeof EventSource !== "undefined") {
    const es = new EventSource(`${API_BASE}${ENDPOINTS.alertasStream}`);
    es.addEventListener("alerta", (ev) => onAlerta(JSON.parse((ev as MessageEvent).data)));
    es.onmessage = (ev) => onAlerta(JSON.parse(ev.data));
    return () => es.close();
  }
  const id = window.setInterval(() => {
    const base = ALERTAS[Math.floor(Math.random() * ALERTAS.length)];
    if (!base) return;
    const delta = (Math.random() - 0.4) * (base.unidade === "m" ? 0.4 : 4);
    onAlerta({ ...base, leitura: Math.max(0, Math.round((base.leitura + delta) * 10) / 10), minutosAtras: 0 });
  }, 3500);
  return () => window.clearInterval(id);
}
