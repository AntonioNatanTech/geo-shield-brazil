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
} as const;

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

export type Zona = "ENCOSTA" | "PLANICIE";

export interface Casa {
  x: number;
  z: number;
  y: number;
  rot: number;
  w: number;
  d: number;
  h: number;
  cor: number; // palette index
  telhado: boolean;
  zona: Zona;
  noCorredor: boolean;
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

/** Builds the town: dense hillside community + gridded city on the plain. */
export function gerarCasas(seed = 7): Casa[] {
  const rnd = mulberry32(seed);
  const casas: Casa[] = [];
  const meia = TERRENO.TAMANHO / 2 - 2;

  // Urban plain east of the river: blocks separated by streets
  for (let x = 6.5; x < meia; x += 1.9) {
    const col = Math.round((x - 6.5) / 1.9);
    if (col % 4 === 3) continue; // avenue
    for (let z = -meia; z < meia; z += 1.9) {
      const row = Math.round((z + meia) / 1.9);
      if (row % 5 === 4) continue; // street
      if (Math.abs(x - rioX(z)) < 3.2) continue;
      if (rnd() < 0.08) continue; // empty lot
      const px = x + (rnd() - 0.5) * 0.25;
      const pz = z + (rnd() - 0.5) * 0.25;
      const predio = rnd() < 0.09;
      casas.push({
        x: px,
        z: pz,
        y: altura(px, pz),
        rot: 0,
        w: 1.3 + rnd() * 0.3,
        d: 1.3 + rnd() * 0.3,
        h: predio ? 2.2 + rnd() * 2.6 : 0.8 + rnd() * 0.5,
        cor: Math.floor(rnd() * 8),
        telhado: !predio,
        zona: "PLANICIE",
        noCorredor: false,
      });
    }
  }

  // Riverside strip on the west bank, between hill foot and river
  for (let i = 0; i < 260; i++) {
    const z = -meia + rnd() * meia * 2;
    const x = rioX(z) - 3 - rnd() * 3.5;
    if (Math.abs(x - rioX(z)) < 2.8) continue;
    pushEncosta(casas, x, z, rnd);
  }

  // Hillside community (dense, irregular, follows the slope)
  let tentativas = 0;
  while (tentativas++ < 4000) {
    const x = -16 + rnd() * 14;
    const z = -20 + rnd() * 34;
    const y = altura(x, z);
    if (y > 10.5 || y < 1) continue;
    const inclinacao = Math.abs(altura(x + 0.5, z) - altura(x - 0.5, z)) + Math.abs(altura(x, z + 0.5) - altura(x, z - 0.5));
    if (inclinacao > 2.4) continue;
    if (Math.abs(x - rioX(z)) < 2.8) continue;
    if (casas.some((c) => c.zona === "ENCOSTA" && Math.abs(c.x - x) < 1.05 && Math.abs(c.z - z) < 1.05)) continue;
    pushEncosta(casas, x, z, rnd);
  }
  return casas;
}

function pushEncosta(casas: Casa[], x: number, z: number, rnd: () => number) {
  if (casas.some((c) => Math.abs(c.x - x) < 1.0 && Math.abs(c.z - z) < 1.0)) return;
  casas.push({
    x,
    z,
    y: Math.min(altura(x - 0.4, z), altura(x + 0.4, z), altura(x, z - 0.4), altura(x, z + 0.4)),
    rot: (rnd() - 0.5) * 0.5,
    w: 0.75 + rnd() * 0.3,
    d: 0.75 + rnd() * 0.3,
    h: 0.6 + rnd() * 0.7 + (rnd() < 0.2 ? 0.5 : 0),
    cor: Math.floor(rnd() * 8),
    telhado: rnd() < 0.35,
    zona: "ENCOSTA",
    noCorredor: noCorredorDeslizamento(x, z),
  });
}
