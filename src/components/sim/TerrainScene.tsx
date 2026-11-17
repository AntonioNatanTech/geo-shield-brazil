import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { altura, gerarCasas, TERRENO, type Casa } from "@/sim/terrain";
import { casaSoterrada, frenteDeslizamento, passo, SIM, type SimState } from "@/sim/state";

// Scene palette (3D materials, not UI colors)
const CORES_CASA = ["#e8d9b5", "#f2c14e", "#d96c4a", "#5fa8a0", "#e89aa8", "#f4f1ea", "#8fb8de", "#c9a27e"];
const TELHADO = new THREE.Color("#a5482f");
const GRAMA = new THREE.Color("#4f7a3a");
const GRAMA_ALTA = new THREE.Color("#3d6330");
const ROCHA = new THREE.Color("#7c7466");
const LAMA = new THREE.Color("#6b4a2e");
const LAMA_ESCURA = new THREE.Color("#4a3220");
const URBANO = new THREE.Color("#b9b3a5");
const AREIA = new THREE.Color("#a99a74");
const AGUA = new THREE.Color("#2f7fa3");
const AGUA_BARRENTA = new THREE.Color("#7a5f3c");

const tmp = new THREE.Object3D();
const tmpCor = new THREE.Color();

function corTerreno(x: number, z: number, y: number, sat: number, frente: number, desl: number, out: THREE.Color) {
  if (x > 6) out.copy(URBANO);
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

function Terreno({ sim }: { sim: React.RefObject<SimState> }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(TERRENO.TAMANHO, TERRENO.TAMANHO, TERRENO.SEGMENTOS, TERRENO.SEGMENTOS);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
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
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const col = geo.attributes.color as THREE.BufferAttribute;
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

function Casas({ casas, sim }: { casas: Casa[]; sim: React.RefObject<SimState> }) {
  const paredes = useRef<THREE.InstancedMesh>(null);
  const telhados = useRef<THREE.InstancedMesh>(null);
  const comTelhado = useMemo(() => casas.map((c, i) => (c.telhado ? i : -1)).filter((i) => i >= 0), [casas]);
  const ultimoT = useRef(-1);

  const posicionar = (t: number) => {
    const p = paredes.current;
    const r = telhados.current;
    if (!p || !r) return;
    const frente = frenteDeslizamento(t);
    let ri = 0;
    casas.forEach((c, i) => {
      let x = c.x;
      let y = c.y;
      let rx = 0;
      let rz = 0;
      if (casaSoterrada(c, t)) {
        const arrasto = Math.min(3.5, (frente - c.x) * 0.35);
        x = c.x + arrasto;
        y = altura(x, c.z) - c.h * 0.55;
        rz = -0.6 * Math.min(1, arrasto / 2);
        rx = ((i % 5) - 2) * 0.12;
      }
      tmp.position.set(x, y + c.h / 2, c.z);
      tmp.rotation.set(rx, c.rot, rz);
      tmp.scale.set(c.w, c.h, c.d);
      tmp.updateMatrix();
      p.setMatrixAt(i, tmp.matrix);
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
  };

  useEffect(() => {
    const p = paredes.current;
    const r = telhados.current;
    if (!p || !r) return;
    casas.forEach((c, i) => p.setColorAt(i, tmpCor.set(CORES_CASA[c.cor])));
    comTelhado.forEach((_, j) => r.setColorAt(j, tmpCor.copy(TELHADO).offsetHSL(0, 0, ((j % 7) - 3) * 0.025)));
    if (p.instanceColor) p.instanceColor.needsUpdate = true;
    if (r.instanceColor) r.instanceColor.needsUpdate = true;
    posicionar(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [casas, comTelhado]);

  useFrame(() => {
    const t = sim.current?.deslizamento ?? 0;
    if (Math.abs(t - ultimoT.current) < 0.004) return;
    ultimoT.current = t;
    posicionar(t);
  });

  return (
    <>
      <instancedMesh ref={paredes} args={[undefined, undefined, casas.length]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={telhados} args={[undefined, undefined, comTelhado.length]} castShadow>
        <coneGeometry args={[0.75, 1, 4]} />
        <meshStandardMaterial roughness={0.7} />
      </instancedMesh>
    </>
  );
}

const N_PEDRAS = 140;
function Detritos({ sim }: { sim: React.RefObject<SimState> }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const seeds = useMemo(
    () => Array.from({ length: N_PEDRAS }, (_, i) => ({ u: (i * 0.618) % 1, v: ((i * 0.377) % 1), s: 0.35 + ((i * 0.53) % 1) * 0.7 })),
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
    <instancedMesh ref={ref} args={[undefined, undefined, N_PEDRAS]} castShadow visible={false}>
      <dodecahedronGeometry args={[0.6, 0]} />
      <meshStandardMaterial color="#5a3d26" roughness={1} />
    </instancedMesh>
  );
}

function Agua({ sim }: { sim: React.RefObject<SimState> }) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    const s = sim.current;
    if (!s || !ref.current || !mat.current) return;
    ref.current.position.y = s.nivelAgua + Math.sin(clock.elapsedTime * 1.3) * 0.02;
    const k = Math.min(1, Math.max(0, (s.nivelAgua - TERRENO.NIVEL_RIO_NORMAL) / 1.6));
    mat.current.color.copy(AGUA).lerp(AGUA_BARRENTA, k);
  });
  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[TERRENO.TAMANHO, TERRENO.TAMANHO]} />
      <meshStandardMaterial ref={mat} transparent opacity={0.86} roughness={0.15} metalness={0.1} />
    </mesh>
  );
}

const N_GOTAS = 5000;
function Chuva({ sim }: { sim: React.RefObject<SimState> }) {
  const ref = useRef<THREE.LineSegments>(null);
  const geo = useMemo(() => {
    const arr = new Float32Array(N_GOTAS * 6);
    for (let i = 0; i < N_GOTAS; i++) {
      const x = ((i * 0.7548776662) % 1) * 64 - 32;
      const z = ((i * 0.5698402910) % 1) * 64 - 32;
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
    const dt = Math.min(delta, 0.05);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const v = 22 * dt;
    for (let i = 0; i < n; i++) {
      const o = i * 6;
      arr[o + 1] -= v;
      arr[o + 4] -= v;
      if (arr[o + 4] < -1) {
        arr[o + 1] += 30;
        arr[o + 4] += 30;
      }
    }
    pos.needsUpdate = true;
  });
  return (
    <lineSegments ref={ref} geometry={geo} frustumCulled={false}>
      <lineBasicMaterial color="#c9dbe8" transparent opacity={0.55} />
    </lineSegments>
  );
}

function Ceu({ sim }: { sim: React.RefObject<SimState> }) {
  const { scene } = useThree();
  const claro = useMemo(() => new THREE.Color("#c7d6e2"), []);
  const escuro = useMemo(() => new THREE.Color("#5d6b78"), []);
  useEffect(() => {
    scene.background = claro.clone();
    scene.fog = new THREE.Fog(claro.clone(), 55, 130);
  }, [scene, claro]);
  useFrame(() => {
    const k = Math.min(1, (sim.current?.chuva ?? 0) / 110);
    (scene.background as THREE.Color).copy(claro).lerp(escuro, k);
    scene.fog?.color.copy(scene.background as THREE.Color);
  });
  return null;
}

function Stepper({ sim, onReady }: { sim: React.RefObject<SimState>; onReady: () => void }) {
  const frames = useRef(0);
  useFrame((_, delta) => {
    if (sim.current) passo(sim.current, Math.min(delta, 0.05));
    if (++frames.current === 2) onReady();
  });
  return null;
}

export function TerrainScene({ sim, onReady }: { sim: React.RefObject<SimState>; onReady: () => void }) {
  const casas = useMemo(() => gerarCasas(), []);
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
      <Terreno sim={sim} />
      <Casas casas={casas} sim={sim} />
      <Detritos sim={sim} />
      <Agua sim={sim} />
      <Chuva sim={sim} />
      <OrbitControls
        target={[0, 2, 0]}
        maxPolarAngle={Math.PI / 2.25}
        minDistance={18}
        maxDistance={90}
        enableDamping
      />
    </>
  );
}

