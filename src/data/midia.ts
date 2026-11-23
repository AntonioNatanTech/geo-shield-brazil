export type CategoriaVideo = "REPORTAGEM" | "RELATO" | "ORIENTACAO" | "TECNOLOGIA";

export interface Video {
  id: string;
  /** 11-character YouTube video id */
  youtubeId: string;
  titulo: string;
  descricao: string;
  categoria: CategoriaVideo;
  duracao: string;
  /** Channel that published the video */
  fonte: string;
}

export const CATEGORIA_LABEL: Record<CategoriaVideo, string> = {
  REPORTAGEM: "Reportagem",
  RELATO: "Relato de sobrevivente",
  ORIENTACAO: "Orientação Defesa Civil",
  TECNOLOGIA: "Tecnologia",
};

export const youtubeWatchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const youtubeEmbedUrl = (id: string) =>
  `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
export const youtubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

export const VIDEOS: Video[] = [
  {
    id: "v1",
    youtubeId: "vj8WrXRzofo",
    titulo: "Especial Rio Grande do Sul: da tragédia à reconstrução",
    descricao: "A cheia histórica do Guaíba em maio de 2024, os resgates de barco e o recomeço das cidades gaúchas.",
    categoria: "REPORTAGEM",
    duracao: "44:38",
    fonte: "TV Brasil",
  },
  {
    id: "v2",
    youtubeId: "3vU-P-ay4YU",
    titulo: "Petrópolis: a tragédia do Morro da Oficina pelo olhar dos repórteres",
    descricao: "Quem cobriu a madrugada de fevereiro de 2022 conta o que viu na Serra Fluminense.",
    categoria: "REPORTAGEM",
    duracao: "07:47",
    fonte: "VEJA",
  },
  {
    id: "v3",
    youtubeId: "1V1mzgYzYH0",
    titulo: "Deslizamentos: sinais de risco e como agir",
    descricao: "Rachaduras, portas emperrando, árvores inclinadas e água barrenta: saiba quando sair de casa.",
    categoria: "ORIENTACAO",
    duracao: "05:32",
    fonte: "Aprendendo Defesa Civil",
  },
  {
    id: "v4",
    youtubeId: "cdb1TIvZ7lg",
    titulo: "Vila Sahy: moradores relatam a vida depois da tragédia",
    descricao: "Um ano e meio após a chuva recorde em São Sebastião, sobreviventes contam por que ainda não se sentem seguros.",
    categoria: "RELATO",
    duracao: "05:41",
    fonte: "Brasil de Fato",
  },
  {
    id: "v5",
    youtubeId: "xBqpnQhnoAg",
    titulo: "Pluviômetros automáticos: como funciona o monitoramento",
    descricao: "Da coleta da chuva no morro ao alerta no celular: telemetria em tempo real.",
    categoria: "TECNOLOGIA",
    duracao: "02:34",
    fonte: "Record Paulista",
  },
  {
    id: "v6",
    youtubeId: "MkXhZ_mKJVg",
    titulo: "Cemaden: o centro que vigia o risco de desastres no Brasil",
    descricao: "Conheça a sala de situação que cruza dados de chuva, solo e rios para emitir alertas.",
    categoria: "TECNOLOGIA",
    duracao: "04:17",
    fonte: "Cemaden Oficial",
  },
  {
    id: "v7",
    youtubeId: "4E2kQE7p0yc",
    titulo: "Cadastre-se: alertas da Defesa Civil por SMS (40199)",
    descricao: "Envie seu CEP para 40199 e receba avisos gratuitos da sua região no celular.",
    categoria: "ORIENTACAO",
    duracao: "01:29",
    fonte: "Balanço Geral Criciúma",
  },
];
