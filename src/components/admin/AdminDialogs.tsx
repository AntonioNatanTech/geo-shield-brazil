import { useState, type FormEvent, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { salvarAlerta, salvarArea, salvarRegiao, salvarSensor } from "@/lib/admin.functions";
import type { AlertaAdmin, AreaAdmin, RegiaoAdmin, SensorAdmin } from "@/lib/admin-schema";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface DialogBase<T> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  registro: T | null;
  onSaved: () => void;
}

function Campo({ label, htmlFor, children, dica }: { label: string; htmlFor: string; children: ReactNode; dica?: string }) {
  return <div className="space-y-2"><Label htmlFor={htmlFor}>{label}</Label>{children}{dica && <p className="text-xs leading-relaxed text-muted-foreground">{dica}</p>}</div>;
}

function Selecao({ id, value, onChange, children }: { id: string; value: string; onChange: (value: string) => void; children: ReactNode }) {
  return <select id={id} required value={value} onChange={(event) => onChange(event.target.value)} className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm outline-none focus:ring-1 focus:ring-ring">{children}</select>;
}

function Erro({ children }: { children: string }) {
  return children ? <p role="alert" className="rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger">{children}</p> : null;
}

function Acoes({ salvando }: { salvando: boolean }) {
  return <DialogFooter className="mt-2 gap-2"><DialogCloseButton /><Button type="submit" variant="navy" disabled={salvando}>{salvando && <LoaderCircle className="animate-spin" />}{salvando ? "Salvando..." : "Salvar cadastro"}</Button></DialogFooter>;
}

function DialogCloseButton() {
  return <DialogClose asChild><Button type="button" variant="outline">Cancelar</Button></DialogClose>;
}

export function RegiaoDialog({ open, onOpenChange, registro, onSaved }: DialogBase<RegiaoAdmin>) {
  const salvar = useServerFn(salvarRegiao);
  const [nome, setNome] = useState(registro?.nome ?? "");
  const [cep, setCep] = useState(registro?.cep_base ?? "");
  const [populacao, setPopulacao] = useState(registro?.populacao_estimada?.toString() ?? "");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSalvando(true);
    setErro("");
    try {
      await salvar({ data: { id: registro?.id ?? null, nome, cep_base: cep || null, populacao_estimada: populacao ? Number(populacao) : null } });
      toast.success(registro ? "Região atualizada." : "Região cadastrada.");
      onSaved();
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Não foi possível salvar a região.");
    } finally {
      setSalvando(false);
    }
  }

  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="sm:max-w-lg"><form onSubmit={(event) => void submit(event)} className="space-y-5">
    <DialogHeader><DialogTitle>{registro ? "Editar região" : "Nova região"}</DialogTitle><DialogDescription>Organize as áreas de risco por território.</DialogDescription></DialogHeader>
    <Campo label="Nome da região" htmlFor="regiao-nome"><Input id="regiao-nome" required maxLength={100} value={nome} onChange={(event) => setNome(event.target.value)} placeholder="Ex.: Região Serrana RJ" /></Campo>
    <div className="grid gap-4 sm:grid-cols-2"><Campo label="CEP base" htmlFor="regiao-cep"><Input id="regiao-cep" maxLength={10} value={cep} onChange={(event) => setCep(event.target.value)} placeholder="25600-000" /></Campo><Campo label="População estimada" htmlFor="regiao-populacao"><Input id="regiao-populacao" type="number" min={0} step={1} value={populacao} onChange={(event) => setPopulacao(event.target.value)} /></Campo></div>
    <Erro>{erro}</Erro><Acoes salvando={salvando} />
  </form></DialogContent></Dialog>;
}

export function AreaDialog({ open, onOpenChange, registro, regioes, onSaved }: DialogBase<AreaAdmin> & { regioes: RegiaoAdmin[] }) {
  const salvar = useServerFn(salvarArea);
  const [regiaoId, setRegiaoId] = useState(registro?.regiao_id?.toString() ?? "");
  const [nome, setNome] = useState(registro?.nome_localidade ?? "");
  const [municipio, setMunicipio] = useState(registro?.municipio ?? "");
  const [uf, setUf] = useState(registro?.uf ?? "");
  const [tipo, setTipo] = useState<AreaAdmin["tipo_risco"]>(registro?.tipo_risco ?? "Deslizamento");
  const [nivel, setNivel] = useState<AreaAdmin["nivel_vulnerabilidade"]>(registro?.nivel_vulnerabilidade ?? "Médio");
  const [populacao, setPopulacao] = useState(registro?.populacao_exposta?.toString() ?? "");
  const [poligono, setPoligono] = useState(registro?.poligono ?? "");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSalvando(true);
    setErro("");
    try {
      await salvar({ data: { id: registro?.id ?? null, regiao_id: Number(regiaoId), nome_localidade: nome, municipio, uf, tipo_risco: tipo, nivel_vulnerabilidade: nivel, populacao_exposta: populacao ? Number(populacao) : null, poligono } });
      toast.success(registro ? "Área de risco atualizada." : "Área de risco cadastrada.");
      onSaved();
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Não foi possível salvar a área.");
    } finally {
      setSalvando(false);
    }
  }

  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"><form onSubmit={(event) => void submit(event)} className="space-y-5">
    <DialogHeader><DialogTitle>{registro ? "Editar área de risco" : "Nova área de risco"}</DialogTitle><DialogDescription>O polígono aparece no mapa público após salvar.</DialogDescription></DialogHeader>
    <Campo label="Região" htmlFor="area-regiao"><Selecao id="area-regiao" value={regiaoId} onChange={setRegiaoId}><option value="" disabled>Selecione uma região</option>{regioes.map((regiao) => <option key={regiao.id} value={regiao.id}>{regiao.nome}</option>)}</Selecao></Campo>
    <Campo label="Nome da localidade" htmlFor="area-nome"><Input id="area-nome" required maxLength={100} value={nome} onChange={(event) => setNome(event.target.value)} placeholder="Ex.: Morro da Oficina" /></Campo>
    <div className="grid gap-4 sm:grid-cols-[1fr_100px]"><Campo label="Município" htmlFor="area-municipio"><Input id="area-municipio" required value={municipio} onChange={(event) => setMunicipio(event.target.value)} /></Campo><Campo label="UF" htmlFor="area-uf"><Input id="area-uf" required maxLength={2} value={uf} onChange={(event) => setUf(event.target.value.toUpperCase())} placeholder="RJ" /></Campo></div>
    <div className="grid gap-4 sm:grid-cols-3"><Campo label="Tipo de risco" htmlFor="area-tipo"><Selecao id="area-tipo" value={tipo} onChange={(value) => setTipo(value as AreaAdmin["tipo_risco"])}><option>Deslizamento</option><option>Enchente</option></Selecao></Campo><Campo label="Vulnerabilidade" htmlFor="area-nivel"><Selecao id="area-nivel" value={nivel} onChange={(value) => setNivel(value as AreaAdmin["nivel_vulnerabilidade"])}><option>Baixo</option><option>Médio</option><option>Alto</option><option>Crítico</option></Selecao></Campo><Campo label="População exposta" htmlFor="area-populacao"><Input id="area-populacao" type="number" min={0} step={1} value={populacao} onChange={(event) => setPopulacao(event.target.value)} /></Campo></div>
    <Campo label="Coordenadas do polígono" htmlFor="area-poligono" dica="Uma coordenada por linha: latitude, longitude. Use pelo menos três pontos; o fechamento é automático."><Textarea id="area-poligono" required rows={7} value={poligono} onChange={(event) => setPoligono(event.target.value)} placeholder={"-22.505, -43.178\n-22.505, -43.175\n-22.508, -43.175\n-22.508, -43.178"} className="font-mono text-xs" /></Campo>
    <Erro>{erro}</Erro><Acoes salvando={salvando} />
  </form></DialogContent></Dialog>;
}

export function SensorDialog({ open, onOpenChange, registro, areas, onSaved }: DialogBase<SensorAdmin> & { areas: AreaAdmin[] }) {
  const salvar = useServerFn(salvarSensor);
  const [areaId, setAreaId] = useState(registro?.area_risco_id?.toString() ?? "");
  const [codigo, setCodigo] = useState(registro?.codigo_sensor ?? "");
  const [tipo, setTipo] = useState<SensorAdmin["tipo_sensor"]>(registro?.tipo_sensor ?? "Pluviômetro");
  const [status, setStatus] = useState<SensorAdmin["status_operacao"]>(registro?.status_operacao ?? "Ativo");
  const [lat, setLat] = useState(registro?.lat.toString() ?? "");
  const [lng, setLng] = useState(registro?.lng.toString() ?? "");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSalvando(true);
    setErro("");
    try {
      await salvar({ data: { id: registro?.id ?? null, area_risco_id: Number(areaId), codigo_sensor: codigo, tipo_sensor: tipo, status_operacao: status, lat: Number(lat), lng: Number(lng) } });
      toast.success(registro ? "Sensor atualizado." : "Sensor cadastrado.");
      onSaved();
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Não foi possível salvar o sensor.");
    } finally {
      setSalvando(false);
    }
  }

  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl"><form onSubmit={(event) => void submit(event)} className="space-y-5">
    <DialogHeader><DialogTitle>{registro ? "Editar sensor" : "Novo sensor"}</DialogTitle><DialogDescription>Vincule o equipamento a uma área e informe sua posição geográfica.</DialogDescription></DialogHeader>
    <Campo label="Área de risco" htmlFor="sensor-area"><Selecao id="sensor-area" value={areaId} onChange={setAreaId}><option value="" disabled>Selecione uma área</option>{areas.map((area) => <option key={area.id} value={area.id}>{area.nome_localidade}</option>)}</Selecao></Campo>
    <Campo label="Código único do sensor" htmlFor="sensor-codigo"><Input id="sensor-codigo" required maxLength={50} value={codigo} onChange={(event) => setCodigo(event.target.value.toUpperCase())} placeholder="PLUV-PETRO-02" className="font-mono" /></Campo>
    <div className="grid gap-4 sm:grid-cols-2"><Campo label="Tipo" htmlFor="sensor-tipo"><Selecao id="sensor-tipo" value={tipo} onChange={(value) => setTipo(value as SensorAdmin["tipo_sensor"])}><option>Pluviômetro</option><option>Régua de Nível</option><option>Acelerômetro</option></Selecao></Campo><Campo label="Status" htmlFor="sensor-status"><Selecao id="sensor-status" value={status} onChange={(value) => setStatus(value as SensorAdmin["status_operacao"])}><option>Ativo</option><option>Instável</option><option>Offline</option></Selecao></Campo></div>
    <div className="grid gap-4 sm:grid-cols-2"><Campo label="Latitude" htmlFor="sensor-lat"><Input id="sensor-lat" type="number" step="any" min={-90} max={90} required value={lat} onChange={(event) => setLat(event.target.value)} placeholder="-22.5065" /></Campo><Campo label="Longitude" htmlFor="sensor-lng"><Input id="sensor-lng" type="number" step="any" min={-180} max={180} required value={lng} onChange={(event) => setLng(event.target.value)} placeholder="-43.1765" /></Campo></div>
    <Erro>{erro}</Erro><Acoes salvando={salvando} />
  </form></DialogContent></Dialog>;
}

function agoraParaInput() {
  const agora = new Date();
  return new Date(agora.getTime() - agora.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function AlertaDialog({ open, onOpenChange, registro, areas, onSaved }: DialogBase<AlertaAdmin> & { areas: AreaAdmin[] }) {
  const salvar = useServerFn(salvarAlerta);
  const [areaId, setAreaId] = useState(registro?.area_risco_id?.toString() ?? "");
  const [nivel, setNivel] = useState<AlertaAdmin["nivel_alerta"]>(registro?.nivel_alerta ?? "Atenção");
  const [dataEmissao, setDataEmissao] = useState(registro?.data_emissao.slice(0, 16) || agoraParaInput());
  const [status, setStatus] = useState<AlertaAdmin["status_resolucao"]>(registro?.status_resolucao ?? "Ativo");
  const [mensagem, setMensagem] = useState(registro?.mensagem ?? "");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSalvando(true);
    setErro("");
    try {
      await salvar({ data: { id: registro?.id ?? null, area_risco_id: Number(areaId), nivel_alerta: nivel, data_emissao: dataEmissao, status_resolucao: status, mensagem } });
      toast.success(registro ? "Alerta atualizado." : "Alerta cadastrado.");
      onSaved();
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Não foi possível salvar o alerta.");
    } finally {
      setSalvando(false);
    }
  }

  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl"><form onSubmit={(event) => void submit(event)} className="space-y-5">
    <DialogHeader><DialogTitle>{registro ? "Editar alerta" : "Novo alerta"}</DialogTitle><DialogDescription>Alertas resolvidos deixam a central pública, mas permanecem neste histórico.</DialogDescription></DialogHeader>
    <Campo label="Área de risco" htmlFor="alerta-area"><Selecao id="alerta-area" value={areaId} onChange={setAreaId}><option value="" disabled>Selecione uma área</option>{areas.map((area) => <option key={area.id} value={area.id}>{area.nome_localidade}</option>)}</Selecao></Campo>
    <div className="grid gap-4 sm:grid-cols-2"><Campo label="Nível" htmlFor="alerta-nivel"><Selecao id="alerta-nivel" value={nivel} onChange={(value) => setNivel(value as AlertaAdmin["nivel_alerta"])}><option>Atenção</option><option>Alerta</option><option>Emergência</option><option>Evacuação</option></Selecao></Campo><Campo label="Situação" htmlFor="alerta-status"><Selecao id="alerta-status" value={status} onChange={(value) => setStatus(value as AlertaAdmin["status_resolucao"])}><option>Ativo</option><option>Resolvido</option></Selecao></Campo></div>
    <Campo label="Data e hora de emissão" htmlFor="alerta-data"><Input id="alerta-data" type="datetime-local" required value={dataEmissao} onChange={(event) => setDataEmissao(event.target.value)} /></Campo>
    <Campo label="Mensagem e orientação" htmlFor="alerta-mensagem"><Textarea id="alerta-mensagem" required minLength={10} maxLength={255} rows={5} value={mensagem} onChange={(event) => setMensagem(event.target.value)} placeholder="Descreva o risco e a orientação para a população." /><p className="text-right text-xs text-muted-foreground">{mensagem.length}/255</p></Campo>
    <Erro>{erro}</Erro><Acoes salvando={salvando} />
  </form></DialogContent></Dialog>;
}
