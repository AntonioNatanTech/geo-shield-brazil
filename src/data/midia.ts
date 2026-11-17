import enchente from "@/assets/video-enchente.jpg";
import deslizamento from "@/assets/video-deslizamento.jpg";
import evacuacao from "@/assets/video-evacuacao.jpg";
import relato from "@/assets/video-relato.jpg";
import sensores from "@/assets/video-sensores.jpg";
import hero from "@/assets/hero-serra.jpg";

export type CategoriaVideo = "REPORTAGEM" | "RELATO" | "ORIENTACAO" | "TECNOLOGIA";

export interface Video {
  id: string;
  titulo: string;
  descricao: string;
  categoria: CategoriaVideo;
  duracao: string;
  thumb: string;
  /** YouTube search for now; swap for the real video URL when available */
  url: string;
}

const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

export const CATEGORIA_LABEL: Record<CategoriaVideo, string> = {
  REPORTAGEM: "Reportagem",
  RELATO: "Relato de sobrevivente",
  ORIENTACAO: "Orientação Defesa Civil",
  TECNOLOGIA: "Tecnologia",
};

export const VIDEOS: Video[] = [
  {
    id: "v1",
    titulo: "Enchentes no Rio Grande do Sul: a maior tragédia climática do estado",
    descricao: "Cobertura dos resgates de barco e da cheia histórica do Guaíba em maio de 2024.",
    categoria: "REPORTAGEM",
    duracao: "12:40",
    thumb: enchente,
    url: yt("enchentes rio grande do sul 2024 reportagem"),
  },
  {
    id: "v2",
    titulo: "Petrópolis: um ano depois do Morro da Oficina",
    descricao: "Moradores contam como foi a madrugada de fevereiro de 2022 e a reconstrução.",
    categoria: "RELATO",
    duracao: "08:15",
    thumb: relato,
    url: yt("petrópolis morro da oficina relato moradores"),
  },
  {
    id: "v3",
    titulo: "Como agir em caso de alerta de deslizamento",
    descricao: "Sinais de risco: rachaduras, portas emperrando, árvores inclinadas e água barrenta.",
    categoria: "ORIENTACAO",
    duracao: "04:30",
    thumb: evacuacao,
    url: yt("defesa civil orientação deslizamento sinais de risco"),
  },
  {
    id: "v4",
    titulo: "São Sebastião: 683 mm em 24 horas",
    descricao: "O recorde de chuva que devastou a Vila Sahy no Litoral Norte paulista.",
    categoria: "REPORTAGEM",
    duracao: "10:05",
    thumb: deslizamento,
    url: yt("são sebastião vila sahy chuva 2023 reportagem"),
  },
  {
    id: "v5",
    titulo: "Pluviômetros automáticos: como funciona o monitoramento",
    descricao: "Da coleta no morro ao alerta no celular: telemetria em tempo real.",
    categoria: "TECNOLOGIA",
    duracao: "06:50",
    thumb: sensores,
    url: yt("pluviômetro automático cemaden monitoramento"),
  },
  {
    id: "v6",
    titulo: "Cadastre-se: alertas da Defesa Civil por SMS (40199)",
    descricao: "Envie seu CEP para 40199 e receba avisos gratuitos da sua região.",
    categoria: "ORIENTACAO",
    duracao: "02:20",
    thumb: hero,
    url: yt("defesa civil alerta sms 40199"),
  },
];
