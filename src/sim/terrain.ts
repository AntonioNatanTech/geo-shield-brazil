/** Pure terrain + town layout for the 3D simulator (no React / three imports). */

export const TERRENO = {
  TAMANHO: 64,
  SEGMENTOS: 140,
  NIVEL_RIO_NORMAL: -0.55,
  NIVEL_CHEIA_MAX: 2.3,
  /** landslide corridor on the hill (world units) */
  DESL_Z_MIN: -5,
  DESL_Z_MAX: 4.5,
  DESL_X_INICIO: -15,
  DESL_X_FIM: 2,
  PASSO_MALHA: 1.9,
  PLANICIE_X0: 6.5,
} as const;

const MEIA = TERRENO.TAMANHO / 2 - 2;

export function rioX(z: number) {
  return 2.5 + 2.4 * Math.sin(z * 0.11) + 0.8 * Math.sin(z * 0.31);
}

function gauss(dx: number, dz: number, sx: number, sz: number) {
  return Math.exp(-((dx * dx) / (2 * sx * sx) + (dz * dz) / (2 * sz * sz)));
}

/** Terrain height at world (x, z). Hill to the west, river valley, flat urban plain to the east. */
export function altura(x: number, z: number): number {
  const morro = 13 * gauss(x + 15, z + 1, 6.5, 11);
  const pico = 8 * gauss(x + 20, z - 14, 5, 6);
  const crista = 5 * gauss(x + 24, z + 16, 6, 7);
  const dx = x - rioX(z);
  const canal = 1.7 * Math.exp(-(dx * dx) / (2 * 1.5 * 1.5));
  const planicie = 0.55 + Math.max(0, x - 6) * 0.018;
  const ondulacao = 0.12 * Math.sin(x * 0.7) * Math.cos(z * 0.5);
  return planicie + morro + pico + crista - canal + ondulacao;
}

export function inclinacao(x: number, z: number) {
  return Math.abs(altura(x + 0.5, z) - altura(x - 0.5, z)) + Math.abs(altura(x, z + 0.5) - altura(x, z - 0.5));
}

/** Street grid of the urban plain: avenues run along z (fixed x), streets along x (fixed z). */
export function malhaViaria() {
  const avenidas: number[] = [];
  const ruas: number[] = [];
  for (let col = 0; TERRENO.PLANICIE_X0 + col * TERRENO.PASSO_MALHA < MEIA; col++)
    if (col % 4 === 3) avenidas.push(TERRENO.PLANICIE_X0 + col * TERRENO.PASSO_MALHA);
  for (let row = 0; -MEIA + row * TERRENO.PASSO_MALHA < MEIA; row++)
    if (row % 5 === 4) ruas.push(-MEIA + row * TERRENO.PASSO_MALHA);
  return { avenidas, ruas, xMin: TERRENO.PLANICIE_X0 - 0.9, xMax: MEIA, zMin: -MEIA, zMax: MEIA };
}

export type Zona = "ENCOSTA" | "MARGEM" | "PLANICIE";
export type TipoEstrutura = "CASA" | "PREDIO";

export interface Casa {
  id: number;
  codigo: string;
  nome: string;
  x: number;
  z: number;
  y: number;
  rot: number;
  w: number;
  d: number;
  h: number;
  cor: number; // palette index
  telhado: boolean;
  tipo: TipoEstrutura;
  zona: Zona;
  noCorredor: boolean;
  /** max rainfall intensity (mm/h) the structure's site tolerates */
  limiteChuva: number;
  rota: string;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function noCorredorDeslizamento(x: number, z: number) {
  return z >= TERRENO.DESL_Z_MIN && z <= TERRENO.DESL_Z_MAX && x >= TERRENO.DESL_X_INICIO && x <= TERRENO.DESL_X_FIM;
}

const arred5 = (n: number) => Math.round(n / 5) * 5;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

type Bruta = Omit<Casa, "id" | "codigo" | "nome" | "limiteChuva" | "rota">;

/** Builds the town: dense hillside community, riverside strip and a gridded city on the plain. */
export function gerarCasas(seed = 7): Casa[] {
  const rnd = mulberry32(seed);
  const brutas: Bruta[] = [];
  const P = TERRENO.PASSO_MALHA;

  // Urban plain east of the river: taller buildings near the river, houses further out
  for (let col = 0; TERRENO.PLANICIE_X0 + col * P < MEIA; col++) {
    if (col % 4 === 3) continue; // avenue
    const x = TERRENO.PLANICIE_X0 + col * P;
    for (let row = 0; -MEIA + row * P < MEIA; row++) {
      if (row % 5 === 4) continue; // street
      const z = -MEIA + row * P;
      if (Math.abs(x - rioX(z)) < 3.2) continue;
      if (rnd() < 0.07) continue; // empty lot
      const px = x + (rnd() - 0.5) * 0.2;
      const pz = z + (rnd() - 0.5) * 0.2;
      const pertoRio = x < 13;
      const predio = rnd() < (pertoRio ? 0.55 : 0.12);
      brutas.push({
        x: px,
        z: pz,
        y: altura(px, pz),
        rot: 0,
        w: predio ? 1.5 : 1.25 + rnd() * 0.3,
        d: predio ? 1.5 : 1.25 + rnd() * 0.3,
        h: predio ? 2.2 + rnd() * (pertoRio ? 4.5 : 2.5) : 0.8 + rnd() * 0.5,
        cor: Math.floor(rnd() * 8),
        telhado: !predio,
        tipo: predio ? "PREDIO" : "CASA",
        zona: "PLANICIE",
        noCorredor: false,
      });
    }
  }

  // Riverside strip on the west bank
  for (let i = 0; i < 260; i++) {
    const z = -MEIA + rnd() * MEIA * 2;
    const x = rioX(z) - 3 - rnd() * 3.5;
    pushPequena(brutas, x, z, rnd, "MARGEM");
  }

  // Hillside community (dense, irregular, follows the slope)
  for (let t = 0; t < 4000; t++) {
    const x = -16 + rnd() * 14;
    const z = -20 + rnd() * 34;
    const y = altura(x, z);
    if (y > 10.5 || y < 1) continue;
    if (inclinacao(x, z) > 2.4) continue;
    pushPequena(brutas, x, z, rnd, "ENCOSTA");
  }

  const contador: Record<string, number> = {};
  return brutas.map((b, id) => {
    const setor = nomeSetor(b);
    const tipoNome =
      b.tipo === "PREDIO" ? (b.h > 4.5 ? "Edifício Residencial" : "Edifício Comercial") : "Residência";
    const chave = `${tipoNome} ${setor}`;
    contador[chave] = (contador[chave] ?? 0) + 1;
    const n = contador[chave];
    return {
      ...b,
      id,
      nome: `${chave} #${n}`,
      codigo: `${b.zona.slice(0, 3)}-${String(id + 1).padStart(4, "0")}`,
      limiteChuva: limiteChuva(b),
      rota: rotaEvacuacao(b),
    };
  });
}

function nomeSetor(b: Bruta) {
  if (b.zona === "PLANICIE") return b.x < 13 ? "Várzea Ribeirinha" : "Centro Leste";
  if (b.zona === "MARGEM") return "Margem Oeste";
  if (b.z < -6) return "Encosta Sul";
  if (b.z > 6) return "Encosta Norte";
  return "Encosta Leste";
}

function limiteChuva(b: Bruta) {
  if (b.zona === "PLANICIE") return clamp(arred5(70 + (b.y - 0.55) * 60), 60, 110);
  const base = 65 - inclinacao(b.x, b.z) * 14 - (b.noCorredor ? 10 : 0) - (b.zona === "MARGEM" ? 5 : 0);
  return clamp(arred5(base), 20, 60);
}

function rotaEvacuacao(b: Bruta) {
  if (b.zona === "PLANICIE") {
    const { avenidas } = malhaViaria();
    const idx = avenidas.reduce((m, ax, i) => (Math.abs(ax - b.x) < Math.abs((avenidas[m] ?? 0) - b.x) ? i : m), 0);
    return `Seguir pela Avenida ${idx + 1} no sentido leste até o Ginásio Municipal (área elevada).`;
  }
  if (b.zona === "MARGEM") {
    return b.z < 0
      ? "Atravessar a Ponte Sul e seguir até a Escola Estadual no Centro Leste."
      : "Atravessar a Ponte Norte e seguir até a Praça Elevada do Centro Leste.";
  }
  if (b.noCorredor) return "Sair lateralmente do talude pela Escadaria Norte até o Ponto de Apoio — Igreja do Alto.";
  return b.z < 0
    ? "Descer pela Escadaria Sul até o Ponto de Apoio — E.M. Vila Nova."
    : "Subir pela Rua da Crista até o Ponto de Apoio — Igreja do Alto.";
}

function pushPequena(brutas: Bruta[], x: number, z: number, rnd: () => number, zona: Zona) {
  if (Math.abs(x - rioX(z)) < 2.8) return;
  if (brutas.some((c) => Math.abs(c.x - x) < 1.0 && Math.abs(c.z - z) < 1.0)) return;
  brutas.push({
    x,
    z,
    y: Math.min(altura(x - 0.4, z), altura(x + 0.4, z), altura(x, z - 0.4), altura(x, z + 0.4)),
    rot: (rnd() - 0.5) * 0.5,
    w: 0.75 + rnd() * 0.3,
    d: 0.75 + rnd() * 0.3,
    h: 0.6 + rnd() * 0.7 + (rnd() < 0.2 ? 0.5 : 0),
    cor: Math.floor(rnd() * 8),
    telhado: rnd() < 0.35,
    tipo: "CASA",
    zona,
    noCorredor: noCorredorDeslizamento(x, z),
  });
}

export interface Arvore {
  x: number;
  z: number;
  y: number;
  s: number;
  noCorredor: boolean;
}

/** Vegetation on the preserved upper hill and around the town. */
export function gerarArvores(casas: Casa[], seed = 11): Arvore[] {
  const rnd = mulberry32(seed);
  const out: Arvore[] = [];
  for (let t = 0; t < 5000 && out.length < 520; t++) {
    const x = -MEIA + rnd() * (MEIA + 1);
    const z = -MEIA + rnd() * MEIA * 2;
    const y = altura(x, z);
    if (y < 1.2 || Math.abs(x - rioX(z)) < 2.6) continue;
    if (casas.some((c) => Math.abs(c.x - x) < 0.9 && Math.abs(c.z - z) < 0.9)) continue;
    if (out.some((a) => Math.abs(a.x - x) < 0.7 && Math.abs(a.z - z) < 0.7)) continue;
    out.push({ x, z, y, s: 0.7 + rnd() * 0.7, noCorredor: noCorredorDeslizamento(x, z) });
  }
  return out;
}

export interface Ponte {
  z: number;
  x1: number;
  x2: number;
  y: number;
}

export function gerarPontes(): Ponte[] {
  const { ruas } = malhaViaria();
  const alvos = [-14, 9, 22];
  return alvos.map((alvo) => {
    const z = ruas.reduce((m, r) => (Math.abs(r - alvo) < Math.abs(m - alvo) ? r : m), ruas[0] ?? alvo);
    const x1 = rioX(z) - 3.6;
    const x2 = TERRENO.PLANICIE_X0 - 0.5 > rioX(z) + 3.6 ? TERRENO.PLANICIE_X0 - 0.5 : rioX(z) + 3.6;
    return { z, x1, x2, y: Math.max(altura(x1, z), altura(x2, z)) + 0.25 };
  });
}
