import type { ReactNode } from "react";
import { Pencil } from "lucide-react";
import type { AlertaAdmin, AreaAdmin, RegiaoAdmin, SensorAdmin } from "@/lib/admin-schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function Editar({ onClick, nome }: { onClick: () => void; nome: string }) {
  return <Button type="button" size="sm" variant="outline" onClick={onClick} aria-label={`Editar ${nome}`}><Pencil /> Editar</Button>;
}

function Tabela({ children }: { children: ReactNode }) {
  return <div className="overflow-x-auto rounded-xl border bg-background"><table className="w-full min-w-[720px] text-left text-sm">{children}</table></div>;
}

const th = "bg-surface px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground";
const td = "border-t px-4 py-3 align-middle";

export function RegioesTable({ dados, onEdit }: { dados: RegiaoAdmin[]; onEdit: (item: RegiaoAdmin) => void }) {
  return <Tabela><thead><tr><th className={th}>Nome</th><th className={th}>CEP base</th><th className={th}>População estimada</th><th className={`${th} text-right`}>Ação</th></tr></thead><tbody>{dados.map((item) => <tr key={item.id}><td className={`${td} font-medium`}>{item.nome}</td><td className={td}>{item.cep_base || "Não informado"}</td><td className={td}>{item.populacao_estimada?.toLocaleString("pt-BR") ?? "Não informada"}</td><td className={`${td} text-right`}><Editar nome={item.nome} onClick={() => onEdit(item)} /></td></tr>)}</tbody></Tabela>;
}

export function AreasTable({ dados, regioes, onEdit }: { dados: AreaAdmin[]; regioes: RegiaoAdmin[]; onEdit: (item: AreaAdmin) => void }) {
  const nomeRegiao = (id: number | null) => regioes.find((regiao) => regiao.id === id)?.nome ?? "Sem região";
  return <Tabela><thead><tr><th className={th}>Localidade</th><th className={th}>Região</th><th className={th}>Município</th><th className={th}>Risco</th><th className={th}>Vulnerabilidade</th><th className={`${th} text-right`}>Ação</th></tr></thead><tbody>{dados.map((item) => <tr key={item.id}><td className={`${td} font-medium`}>{item.nome_localidade}</td><td className={td}>{nomeRegiao(item.regiao_id)}</td><td className={td}>{item.municipio}/{item.uf}</td><td className={td}>{item.tipo_risco}</td><td className={td}><Badge variant={item.nivel_vulnerabilidade === "Crítico" ? "danger" : item.nivel_vulnerabilidade === "Alto" ? "warning" : "tech"}>{item.nivel_vulnerabilidade}</Badge></td><td className={`${td} text-right`}><Editar nome={item.nome_localidade} onClick={() => onEdit(item)} /></td></tr>)}</tbody></Tabela>;
}

export function SensoresTable({ dados, areas, onEdit }: { dados: SensorAdmin[]; areas: AreaAdmin[]; onEdit: (item: SensorAdmin) => void }) {
  const nomeArea = (id: number | null) => areas.find((area) => area.id === id)?.nome_localidade ?? "Sem área";
  return <Tabela><thead><tr><th className={th}>Código</th><th className={th}>Área</th><th className={th}>Tipo</th><th className={th}>Localização</th><th className={th}>Status</th><th className={`${th} text-right`}>Ação</th></tr></thead><tbody>{dados.map((item) => <tr key={item.id}><td className={`${td} font-mono text-xs font-semibold`}>{item.codigo_sensor}</td><td className={td}>{nomeArea(item.area_risco_id)}</td><td className={td}>{item.tipo_sensor}</td><td className={`${td} font-mono text-xs`}>{item.lat.toFixed(4)}, {item.lng.toFixed(4)}</td><td className={td}><Badge variant={item.status_operacao === "Ativo" ? "safe" : item.status_operacao === "Instável" ? "warning" : "secondary"}>{item.status_operacao}</Badge></td><td className={`${td} text-right`}><Editar nome={item.codigo_sensor} onClick={() => onEdit(item)} /></td></tr>)}</tbody></Tabela>;
}

function dataLegivel(valor: string) {
  if (!valor) return "Não informada";
  const [data, hora] = valor.split("T");
  if (!data) return valor;
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}${hora ? ` · ${hora.slice(0, 5)}` : ""}`;
}

export function AlertasTable({ dados, areas, onEdit }: { dados: AlertaAdmin[]; areas: AreaAdmin[]; onEdit: (item: AlertaAdmin) => void }) {
  const nomeArea = (id: number | null) => areas.find((area) => area.id === id)?.nome_localidade ?? "Sem área";
  return <Tabela><thead><tr><th className={th}>Nível</th><th className={th}>Área</th><th className={th}>Emissão</th><th className={th}>Situação</th><th className={th}>Mensagem</th><th className={`${th} text-right`}>Ação</th></tr></thead><tbody>{dados.map((item) => <tr key={item.id}><td className={td}><Badge variant={item.nivel_alerta === "Evacuação" || item.nivel_alerta === "Emergência" ? "danger" : item.nivel_alerta === "Alerta" ? "warning" : "tech"}>{item.nivel_alerta}</Badge></td><td className={`${td} font-medium`}>{nomeArea(item.area_risco_id)}</td><td className={`${td} whitespace-nowrap`}>{dataLegivel(item.data_emissao)}</td><td className={td}><Badge variant={item.status_resolucao === "Ativo" ? "danger" : "safe"}>{item.status_resolucao}</Badge></td><td className={`${td} max-w-xs`}><span className="line-clamp-2" title={item.mensagem}>{item.mensagem}</span></td><td className={`${td} text-right`}><Editar nome={`alerta ${item.id}`} onClick={() => onEdit(item)} /></td></tr>)}</tbody></Tabela>;
}
