import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import {
  altura,
  gerarArvores,
  gerarPontes,
  malhaViaria,
  TERRENO,
  type Arvore,
  type Casa,
} from "@/sim/terrain";
import { casaSoterrada, frenteDeslizamento, passo, SIM, type SimState } from "@/sim/state";
import { Barragem, Pessoas, Sensores } from "./SceneExtras";
import { avaliarCasa, type StatusRisco } from "@/sim/risco";

// Scene palette (3D materials, not UI colors)
const CORES_CASA = ["#e8d9b5", "#f2c14e", "#d96c4a", "#5fa8a0", "#e89aa8", "#f4f1ea", "#8fb8de", "#c9a27e"];
const CORES_PREDIO = ["#d7dde3", "#b9c4cf", "#e6e1d6", "#9fb0bf", "#cfc6b8"];
const CORES_CARRO = ["#d33b2c", "#f2f2f2", "#2b2f36", "#2a6fd6", "#f1b52a", "#9aa3ad"];
const COR_STATUS: Record<StatusRisco, THREE.Color> = {
  VERDE: new THREE.Color("#10b981"),
  AMARELO: new THREE.Color("#f59e0b"),
  VERMELHO: new THREE.Color("#ef4444"),
};
const TELHADO = new THREE.Color("#a5482f");
const GRAMA = new THREE.Color("#4f7a3a");
const GRAMA_ALTA = new THREE.Color("#3d6330");
const ROCHA = new THREE.Color("#7c7466");
const LAMA = new THREE.Color("#6b4a2e");
const LAMA_ESCURA = new THREE.Color("#4a3220");
const URBANO = new THREE.Color("#c4beb0");
const ASFALTO = new THREE.Color("#4b4f55");
const AREIA = new THREE.Color("#a99a74");
const AGUA = new THREE.Color("#2f7fa3");
const AGUA_BARRENTA = new THREE.Color("#7a5f3c");

const tmp = new THREE.Object3D();
const tmpCor = new THREE.Color();
const MALHA = malhaViaria();

function naRua(x: number, z: number) {
  if (x < MALHA.xMin) return false;
  return MALHA.avenidas.some((a) => Math.abs(x - a) < 0.55) || MALHA.ruas.some((r) => Math.abs(z - r) < 0.55);
}

function corTerreno(x: number, z: number, y: number, sat: number, frente: number, desl: number, out: THREE.Color) {
  if (x > 6) out.copy(naRua(x, z) ? ASFALTO : URBANO);
  else if (y < 0.9) out.copy(AREIA);
  else if (y > 9) out.copy(ROCHA).lerp(GRAMA_ALTA, 0.4);
  else out.copy(GRAMA).lerp(GRAMA_ALTA, Math.min(1, y / 9));
  if (x < 4 && y > 0.9) out.lerp(LAMA, sat * 0.45);
  if (desl > 0 && z >= TERRENO.DESL_Z_MIN - 0.6 && z <= TERRENO.DESL_Z_MAX + 0.6 && x >= TERRENO.DESL_X_INICIO && x <= frente) {
    const borda = Math.min(z - TERRENO.DESL_Z_MIN + 0.6, TERRENO.DESL_Z_MAX + 0.6 - z);
    out.lerp(LAMA_ESCURA, Math.min(1, borda / 1.2) * 0.95);
  }
  return out;
}

type SimRef = React.RefObject<SimState>;

function Terreno({ sim }: { sim: SimRef }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(TERRENO.TAMANHO, TERRENO.TAMANHO, TERRENO.SEGMENTOS, TERRENO.SEGMENTOS);
    g.rotateX(-Math.PI / 2);
    const pos = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) pos.setY(i, altura(pos.getX(i), pos.getZ(i)));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(pos.count * 3), 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const ultimo = useRef({ sat: -1, desl: -1 });

  useFrame(() => {
    const s = sim.current;
    if (!s) return;
    if (Math.abs(s.saturacao - ultimo.current.sat) < 0.02 && Math.abs(s.deslizamento - ultimo.current.desl) < 0.01) return;
    ultimo.current = { sat: s.saturacao, desl: s.deslizamento };
    const pos = geo.getAttribute("position") as THREE.BufferAttribute;
    const col = geo.getAttribute("color") as THREE.BufferAttribute;
    const frente = frenteDeslizamento(s.deslizamento);
    for (let i = 0; i < pos.count; i++) {
      corTerreno(pos.getX(i), pos.getZ(i), pos.getY(i), s.saturacao, frente, s.deslizamento, tmpCor);
      col.setXYZ(i, tmpCor.r, tmpCor.g, tmpCor.b);
    }
    col.needsUpdate = true;
  });

  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.95} />
    </mesh>
  );
}

/** Transform of a structure, displaced and tilted when hit by the landslide. */
function poseCasa(c: Casa, t: number, i: number) {
  if (!casaSoterrada(c, t)) return { x: c.x, y: c.y, rx: 0, rz: 0 };
  const arrasto = Math.min(3.5, (frenteDeslizamento(t) - c.x) * 0.35);
  const x = c.x + arrasto;
  return { x, y: altura(x, c.z) - c.h * 0.55, rx: ((i % 5) - 2) * 0.12, rz: -0.6 * Math.min(1, arrasto / 2) };
}

function Casas({
  casas,
  sim,
  selecionada,
  onSelect,
}: {
  casas: Casa[];
  sim: SimRef;
  selecionada: number | null;
  onSelect: (id: number | null) => void;
}) {
  const paredes = useRef<THREE.InstancedMesh>(null);
  const telhados = useRef<THREE.InstancedMesh>(null);
  const faixas = useRef<THREE.InstancedMesh>(null);
  const marcador = useRef<THREE.Mesh>(null);
  const comTelhado = useMemo(() => casas.filter((c) => c.telhado), [casas]);
  const base = useMemo(
    () =>
      casas.map((c) =>
        new THREE.Color(c.tipo === "PREDIO" ? CORES_PREDIO[c.cor % CORES_PREDIO.length] : CORES_CASA[c.cor]),
      ),
    [casas],
  );
  const ultimoT = useRef(-1);
  const acumulador = useRef(1);

  const posicionar = (t: number) => {
    const p = paredes.current;
    const r = telhados.current;
    const f = faixas.current;
    if (!p || !r || !f) return;
    let ri = 0;
    casas.forEach((c, i) => {
      const { x, y, rx, rz } = poseCasa(c, t, i);
      tmp.rotation.set(rx, c.rot, rz);
      tmp.position.set(x, y + c.h / 2, c.z);
      tmp.scale.set(c.w, c.h, c.d);
      tmp.updateMatrix();
      p.setMatrixAt(i, tmp.matrix);
      // status band (risk "light") around the top of the walls
      tmp.position.set(x, y + c.h - 0.06, c.z);
      tmp.scale.set(c.w * 1.1, 0.16, c.d * 1.1);
      tmp.updateMatrix();
      f.setMatrixAt(i, tmp.matrix);
      if (c.telhado) {
        tmp.position.set(x, y + c.h + 0.22, c.z);
        tmp.rotation.set(rx, c.rot + Math.PI / 4, rz);
        tmp.scale.set(c.w * 0.78, 0.45, c.d * 0.78);
        tmp.updateMatrix();
        r.setMatrixAt(ri++, tmp.matrix);
      }
    });
    p.instanceMatrix.needsUpdate = true;
    r.instanceMatrix.needsUpdate = true;
    f.instanceMatrix.needsUpdate = true;
    p.computeBoundingSphere();
  };

  useEffect(() => {
    const r = telhados.current;
    if (!r) return;
    comTelhado.forEach((_, j) => r.setColorAt(j, tmpCor.copy(TELHADO).offsetHSL(0, 0, ((j % 7) - 3) * 0.025)));
    if (r.instanceColor) r.instanceColor.needsUpdate = true;
    posicionar(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [casas, comTelhado]);

  useFrame((_, delta) => {
    const s = sim.current;
    const p = paredes.current;
    const f = faixas.current;
    if (!s || !p || !f) return;
    if (Math.abs(s.deslizamento - ultimoT.current) >= 0.004) {
      ultimoT.current = s.deslizamento;
      posicionar(s.deslizamento);
    }
    acumulador.current += delta;
    if (acumulador.current >= 0.2) {
      acumulador.current = 0;
      casas.forEach((c, i) => {
        const cor = COR_STATUS[avaliarCasa(c, s).status];
        f.setColorAt(i, cor);
        p.setColorAt(i, tmpCor.copy(base[i] ?? COR_STATUS.VERDE).lerp(cor, 0.22));
      });
      if (f.instanceColor) f.instanceColor.needsUpdate = true;
      if (p.instanceColor) p.instanceColor.needsUpdate = true;
    }
    const m = marcador.current;
    const sel = selecionada !== null ? casas[selecionada] : undefined;
    if (m) {
      m.visible = !!sel;
      if (sel) {
        const pose = poseCasa(sel, s.deslizamento, sel.id);
        m.position.set(pose.x, pose.y + sel.h + 1.4 + Math.sin(performance.now() / 250) * 0.15, sel.z);
        m.rotation.y += delta * 2;
      }
    }
  });

  const clicar = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 6 || e.instanceId === undefined) return; // was a drag
    onSelect(e.instanceId);
  };

  return (
    <>
      <instancedMesh
        ref={paredes}
        args={[undefined, undefined, casas.length]}
        castShadow
        receiveShadow
        onClick={clicar}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={faixas} args={[undefined, undefined, casas.length]} raycast={() => null}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={telhados} args={[undefined, undefined, comTelhado.length]} castShadow raycast={() => null}>
        <coneGeometry args={[0.75, 1, 4]} />
        <meshStandardMaterial roughness={0.7} />
      </instancedMesh>
      <mesh ref={marcador} visible={false} rotation-x={Math.PI}>
        <coneGeometry args={[0.45, 0.9, 4]} />
        <meshBasicMaterial color="#06b6d4" toneMapped={false} />
      </mesh>
    </>
  );
}

function Arvores({ arvores, sim }: { arvores: Arvore[]; sim: SimRef }) {
  const troncos = useRef<THREE.InstancedMesh>(null);
  const copas = useRef<THREE.InstancedMesh>(null);
  const ultimoT = useRef(-1);
  const posicionar = (t: number) => {
    const tr = troncos.current;
    const cp = copas.current;
    if (!tr || !cp) return;
    const frente = frenteDeslizamento(t);
    arvores.forEach((a, i) => {
      const derrubada = t > 0 && a.noCorredor && a.x <= frente;
      const s = derrubada ? 0.0001 : a.s;
      tmp.rotation.set(0, i, 0);
      tmp.position.set(a.x, a.y + 0.35 * s, a.z);
      tmp.scale.set(s, s, s);
      tmp.updateMatrix();
      tr.setMatrixAt(i, tmp.matrix);
      tmp.position.set(a.x, a.y + 1.05 * s, a.z);
      tmp.updateMatrix();
      cp.setMatrixAt(i, tmp.matrix);
    });
    tr.instanceMatrix.needsUpdate = true;
    cp.instanceMatrix.needsUpdate = true;
  };
  useEffect(() => {
    const cp = copas.current;
    if (!cp) return;
    arvores.forEach((_, i) => cp.setColorAt(i, tmpCor.set("#2f5d2a").offsetHSL(((i % 9) - 4) * 0.008, 0, ((i % 5) - 2) * 0.03)));
    if (cp.instanceColor) cp.instanceColor.needsUpdate = true;
    posicionar(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arvores]);
  useFrame(() => {
    const t = sim.current?.deslizamento ?? 0;
    if (Math.abs(t - ultimoT.current) < 0.01) return;
    ultimoT.current = t;
    posicionar(t);
  });
  return (
    <>
      <instancedMesh ref={troncos} args={[undefined, undefined, arvores.length]} raycast={() => null}>
        <cylinderGeometry args={[0.07, 0.1, 0.7, 5]} />
        <meshStandardMaterial color="#5a4027" />
      </instancedMesh>
      <instancedMesh ref={copas} args={[undefined, undefined, arvores.length]} castShadow raycast={() => null}>
        <icosahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial roughness={0.9} flatShading />
      </instancedMesh>
    </>
  );
}

function Pontes() {
  const pontes = useMemo(() => gerarPontes(), []);
  return (
    <group>
      {pontes.map((p) => {
        const comp = p.x2 - p.x1;
        const cx = (p.x1 + p.x2) / 2;
        return (
          <group key={p.z} position={[cx, p.y, p.z]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[comp, 0.22, 1.3]} />
              <meshStandardMaterial color="#8d939b" roughness={0.8} />
            </mesh>
            {[-0.62, 0.62].map((dz) => (
              <mesh key={dz} position={[0, 0.25, dz]}>
                <boxGeometry args={[comp, 0.28, 0.07]} />
                <meshStandardMaterial color="#d8dde2" />
              </mesh>
            ))}
            {[-comp / 4, comp / 4].map((dx) => (
              <mesh key={dx} position={[dx, -1.1, 0]} castShadow>
                <boxGeometry args={[0.3, 2, 0.9]} />
                <meshStandardMaterial color="#7a8088" />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}

interface Carro {
  avenida: boolean;
  fixo: number;
  pos: number;
  v: number;
  cor: number;
}

const N_CARROS = 80;
function Carros({ sim }: { sim: SimRef }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const carros = useMemo<Carro[]>(() => {
    const out: Carro[] = [];
    for (let i = 0; i < N_CARROS; i++) {
      const avenida = i % 2 === 0;
      const lista = avenida ? MALHA.avenidas : MALHA.ruas;
      const linha = lista[i % lista.length] ?? 0;
      const sentido = i % 4 < 2 ? 1 : -1;
      const faixa = sentido * 0.24;
      const [a, b] = avenida ? [MALHA.zMin, MALHA.zMax] : [MALHA.xMin, MALHA.xMax];
      out.push({
        avenida,
        fixo: linha + faixa,
        pos: a + (((i * 0.6180339) % 1) * (b - a)),
        v: sentido * (2 + ((i * 0.37) % 1) * 2),
        cor: i % CORES_CARRO.length,
      });
    }
    return out;
  }, []);
  useEffect(() => {
    const m = ref.current;
    if (!m) return;
    carros.forEach((c, i) => m.setColorAt(i, tmpCor.set(CORES_CARRO[c.cor] ?? "#fff")));
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [carros]);
  useFrame((_, delta) => {
    const m = ref.current;
    const s = sim.current;
    if (!m || !s) return;
    const dt = Math.min(delta, 0.05);
    carros.forEach((c, i) => {
      const [a, b] = c.avenida ? [MALHA.zMin, MALHA.zMax] : [MALHA.xMin, MALHA.xMax];
      const x = c.avenida ? c.fixo : c.pos;
      const z = c.avenida ? c.pos : c.fixo;
      const y = altura(x, z);
      const alagado = s.nivelAgua > y - 0.05;
      if (!alagado) {
        c.pos += c.v * dt;
        if (c.pos > b) c.pos = a;
        if (c.pos < a) c.pos = b;
      }
      tmp.position.set(x, y + 0.17, z);
      tmp.rotation.set(0, c.avenida ? 0 : Math.PI / 2, 0);
      tmp.scale.set(1, 1, 1);
      tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, N_CARROS]} castShadow raycast={() => null}>
      <boxGeometry args={[0.32, 0.22, 0.62]} />
      <meshStandardMaterial roughness={0.4} metalness={0.3} />
    </instancedMesh>
  );
}

const N_PEDRAS = 140;
function Detritos({ sim }: { sim: SimRef }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const seeds = useMemo(
    () => Array.from({ length: N_PEDRAS }, (_, i) => ({ u: (i * 0.618) % 1, v: (i * 0.377) % 1, s: 0.35 + ((i * 0.53) % 1) * 0.7 })),
    [],
  );
  useFrame(() => {
    const m = ref.current;
    const t = sim.current?.deslizamento ?? 0;
    if (!m) return;
    m.visible = t > 0;
    if (!m.visible) return;
    const frente = frenteDeslizamento(t);
    seeds.forEach((p, i) => {
      const x = TERRENO.DESL_X_INICIO + (frente - TERRENO.DESL_X_INICIO) * (0.35 + 0.65 * p.u);
      const z = TERRENO.DESL_Z_MIN + 0.3 + (TERRENO.DESL_Z_MAX - TERRENO.DESL_Z_MIN - 0.6) * p.v;
      const perto = 1 - Math.min(1, (frente - x) / 6);
      tmp.position.set(x, altura(x, z) + 0.15, z);
      tmp.rotation.set(p.u * 6 + t * 4, p.v * 6, t * 3);
      const s = p.s * (0.6 + perto * 0.8);
      tmp.scale.set(s, s * 0.7, s);
      tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, N_PEDRAS]} castShadow visible={false} raycast={() => null}>
      <dodecahedronGeometry args={[0.6, 0]} />
      <meshStandardMaterial color="#5a3d26" roughness={1} />
    </instancedMesh>
  );
}

function Agua({ sim }: { sim: SimRef }) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    const s = sim.current;
    if (!s || !ref.current || !mat.current) return;
    ref.current.position.y = s.nivelAgua + Math.sin(clock.elapsedTime * 1.3) * 0.02;
    const k = Math.min(1, Math.max(0, (s.nivelAgua - TERRENO.NIVEL_RIO_NORMAL) / 1.6));
    mat.current.color.copy(AGUA).lerp(AGUA_BARRENTA, k * 0.6);
  });
  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2} receiveShadow raycast={() => null}>
      <planeGeometry args={[TERRENO.TAMANHO, TERRENO.TAMANHO]} />
      <meshStandardMaterial ref={mat} transparent opacity={0.72} roughness={0.12} metalness={0.15} depthWrite={false} />
    </mesh>
  );
}

const N_GOTAS = 5000;
function Chuva({ sim }: { sim: SimRef }) {
  const geo = useMemo(() => {
    const arr = new Float32Array(N_GOTAS * 6);
    for (let i = 0; i < N_GOTAS; i++) {
      const x = ((i * 0.7548776662) % 1) * 64 - 32;
      const z = ((i * 0.569840291) % 1) * 64 - 32;
      const y = ((i * 0.3819660113) % 1) * 30;
      arr.set([x, y, z, x - 0.05, y - 0.7, z], i * 6);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);
  useFrame((_, delta) => {
    const s = sim.current;
    if (!s) return;
    const n = Math.floor((s.chuva / SIM.CHUVA_MAX) * N_GOTAS);
    geo.setDrawRange(0, n * 2);
    if (!n) return;
    const v = 22 * Math.min(delta, 0.05);
    const pos = geo.getAttribute("position") as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    for (let i = 0; i < n; i++) {
      const o = i * 6;
      let y1 = (arr[o + 1] ?? 0) - v;
      let y2 = (arr[o + 4] ?? 0) - v;
      if (y2 < -1) {
        y1 += 30;
        y2 += 30;
      }
      arr[o + 1] = y1;
      arr[o + 4] = y2;
    }
    pos.needsUpdate = true;
  });
  return (
    <lineSegments geometry={geo} frustumCulled={false} raycast={() => null}>
      <lineBasicMaterial color="#c9dbe8" transparent opacity={0.55} />
    </lineSegments>
  );
}

function Ceu({ sim }: { sim: SimRef }) {
  const { scene } = useThree();
  const claro = useMemo(() => new THREE.Color("#c7d6e2"), []);
  const escuro = useMemo(() => new THREE.Color("#5d6b78"), []);
  useEffect(() => {
    scene.background = claro.clone();
    scene.fog = new THREE.Fog(claro.clone(), 60, 140);
  }, [scene, claro]);
  useFrame(() => {
    const k = Math.min(1, (sim.current?.chuva ?? 0) / 110);
    const bg = scene.background as THREE.Color;
    bg.copy(claro).lerp(escuro, k);
    scene.fog?.color.copy(bg);
  });
  return null;
}

function Stepper({ sim, onReady }: { sim: SimRef; onReady: () => void }) {
  const frames = useRef(0);
  useFrame((_, delta) => {
    if (sim.current) passo(sim.current, Math.min(delta, 0.05));
    if (++frames.current === 3) onReady();
  });
  return null;
}

export function TerrainScene({
  sim,
  casas,
  selecionada,
  onSelect,
  onReady,
  versao = 0,
  cenario = "LIVRE",
}: {
  sim: SimRef;
  casas: Casa[];
  selecionada: number | null;
  onSelect: (id: number | null) => void;
  onReady: () => void;
  versao?: number;
  cenario?: string;
}) {
  const arvores = useMemo(() => gerarArvores(casas), [casas]);
  return (
    <>
      <Stepper sim={sim} onReady={onReady} />
      <Ceu sim={sim} />
      <hemisphereLight args={["#e6efff", "#5b4a33", 0.9]} />
      <directionalLight
        position={[25, 35, 18]}
        intensity={1.8}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
      />
      <Environment resolution={64}>
        <Lightformer intensity={1.6} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} />
        <Lightformer intensity={0.8} color="#bcd" position={[-6, 2, -1]} rotation-y={Math.PI / 2} scale={[20, 2, 1]} />
      </Environment>
      <group onPointerMissed={() => onSelect(null)}>
        <Terreno sim={sim} />
      </group>
      <Casas casas={casas} sim={sim} selecionada={selecionada} onSelect={onSelect} />
      <Arvores arvores={arvores} sim={sim} />
      <Pontes />
      <Carros sim={sim} />
      <Detritos sim={sim} />
      <Sensores sim={sim} />
      <Pessoas key={versao} sim={sim} />
      {cenario === "BRUMADINHO" && <Barragem />}
      <Agua sim={sim} />
      <Chuva sim={sim} />
      <OrbitControls target={[2, 2, 0]} maxPolarAngle={Math.PI / 2.25} minDistance={14} maxDistance={90} enableDamping />
    </>
  );
}

