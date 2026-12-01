import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { altura, rioX, TERRENO } from "@/sim/terrain";
import { frenteDeslizamento, nivelAlertaSim, SIM, type SimState } from "@/sim/state";

type SimRef = React.RefObject<SimState>;

// ---------- Sensors ----------
type TipoSensor = "PLUVIOMETRO" | "INCLINOMETRO" | "REGUA";
interface SensorSim {
  nome: string;
  tipo: TipoSensor;
  x: number;
  z: number;
}
const RZ = 8;
export const SENSORES_SIM: SensorSim[] = [
  { nome: "Pluviômetro Topo", tipo: "PLUVIOMETRO", x: -17, z: -2 },
  { nome: "Inclinômetro Encosta", tipo: "INCLINOMETRO", x: -9, z: 1 },
  { nome: "Inclinômetro Base", tipo: "INCLINOMETRO", x: -4, z: -3 },
  { nome: "Régua Fluvial", tipo: "REGUA", x: rioX(RZ) + 2.2, z: RZ },
  { nome: "Pluviômetro Cidade", tipo: "PLUVIOMETRO", x: 18, z: 12 },
  { nome: "Régua Ponte Sul", tipo: "REGUA", x: rioX(-18) + 2.2, z: -18 },
];

function estadoSensor(s: SimState, t: TipoSensor): 0 | 1 | 2 {
  if (t === "PLUVIOMETRO") return s.chuva >= SIM.CHUVA_CRITICA ? 2 : s.chuva >= 30 ? 1 : 0;
  if (t === "INCLINOMETRO") return s.deslizamento > 0 ? 2 : s.saturacao > 0.7 ? 1 : 0;
  const sobe = s.nivelAgua - TERRENO.NIVEL_RIO_NORMAL;
  return sobe > 1.2 ? 2 : sobe > 0.5 ? 1 : 0;
}
const COR_SENSOR = [
  new THREE.Color("#22d3ee"),
  new THREE.Color("#f59e0b"),
  new THREE.Color("#ef4444"),
];
const ROTULO: Record<TipoSensor, string> = {
  PLUVIOMETRO: "Pluviômetro",
  INCLINOMETRO: "Inclinômetro",
  REGUA: "Régua",
};

function Sensor({ sim, s }: { sim: SimRef; s: SensorSim }) {
  const luz = useRef<THREE.MeshStandardMaterial>(null);
  const anel = useRef<THREE.Mesh>(null);
  const y = altura(s.x, s.z);
  useFrame(({ clock }) => {
    if (!sim.current || !luz.current || !anel.current) return;
    const e = estadoSensor(sim.current, s.tipo);
    const c = COR_SENSOR[e]!;
    luz.current.color.copy(c);
    luz.current.emissive.copy(c);
    const pulso = (clock.elapsedTime * (e === 2 ? 1.6 : 0.6)) % 1;
    anel.current.scale.setScalar(0.5 + pulso * (e === 2 ? 3 : 1.6));
    (anel.current.material as THREE.MeshBasicMaterial).opacity = (1 - pulso) * 0.6;
    (anel.current.material as THREE.MeshBasicMaterial).color.copy(c);
  });
  return (
    <group position={[s.x, y, s.z]}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.07, 1.8, 8]} />
        <meshStandardMaterial color="#9aa3ad" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.85, 0]} castShadow>
        <boxGeometry args={[0.45, 0.32, 0.3]} />
        <meshStandardMaterial color="#f4f1ea" />
      </mesh>
      <mesh position={[0.24, 1.95, 0]} rotation-z={-0.5}>
        <boxGeometry args={[0.02, 0.35, 0.25]} />
        <meshStandardMaterial color="#1e3a5f" metalness={0.4} />
      </mesh>
      <mesh position={[0, 2.15, 0]}>
        <sphereGeometry args={[0.11, 12, 12]} />
        <meshStandardMaterial ref={luz} emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
      <mesh ref={anel} position={[0, 0.06, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.45, 0.55, 32]} />
        <meshBasicMaterial transparent depthWrite={false} />
      </mesh>
      <Html position={[0, 2.6, 0]} center distanceFactor={28} zIndexRange={[10, 0]}>
        <div className="pointer-events-none whitespace-nowrap rounded bg-navy/85 px-1.5 py-0.5 font-mono text-[10px] text-navy-foreground">
          {ROTULO[s.tipo]}
        </div>
      </Html>
    </group>
  );
}

export function Sensores({ sim }: { sim: SimRef }) {
  return (
    <>
      {SENSORES_SIM.map((s) => (
        <Sensor key={s.nome} sim={sim} s={s} />
      ))}
    </>
  );
}

// ---------- People ----------
const PONTO_SEGURO = { x: -20, z: 14 };
const N_PESSOAS = 70;
const VEL_ANDAR = 0.6;
const VEL_FUGA = 2.4;
const CORES_ROUPA = ["#d33b2c", "#2a6fd6", "#f1b52a", "#2b2f36", "#5fa8a0", "#e89aa8", "#f4f1ea"];

interface Pessoa {
  x: number;
  z: number;
  hx: number;
  hz: number;
  tx: number;
  tz: number;
  atingida: boolean;
  fase: number;
}

function rnd(seed: number) {
  let t = seed;
  return () => {
    t = (t * 16807) % 2147483647;
    return (t - 1) / 2147483646;
  };
}

function criarPessoas(): Pessoa[] {
  const r = rnd(42);
  const out: Pessoa[] = [];
  for (let i = 0; i < N_PESSOAS; i++) {
    // ~40% on the hill community, rest across the plain
    const morro = i % 5 < 2;
    const x = morro ? -14 + r() * 13 : 8 + r() * 20;
    const z = morro ? -6 + r() * 12 : -22 + r() * 44;
    out.push({ x, z, hx: x, hz: z, tx: x, tz: z, atingida: false, fase: r() * 6 });
  }
  return out;
}

const tmp = new THREE.Object3D();

export function Pessoas({ sim }: { sim: SimRef }) {
  const pessoas = useRef<Pessoa[]>(criarPessoas());
  const corpo = useRef<THREE.InstancedMesh>(null);
  const cabeca = useRef<THREE.InstancedMesh>(null);
  const cores = useMemo(() => {
    const r = rnd(9);
    return Array.from(
      { length: N_PESSOAS },
      () => new THREE.Color(CORES_ROUPA[Math.floor(r() * CORES_ROUPA.length)]!),
    );
  }, []);

  useFrame(({ clock }, delta) => {
    const s = sim.current;
    if (!s || !corpo.current || !cabeca.current) return;
    const dt = Math.min(delta, 0.05);
    const nivel = nivelAlertaSim(s, 0);
    const fugir = nivel === "EVACUACAO" || nivel === "EMERGENCIA";
    const frente = s.deslizamento > 0 ? frenteDeslizamento(s.deslizamento) : -Infinity;

    pessoas.current.forEach((p, i) => {
      if (!p.atingida) {
        let tx = p.tx;
        let tz = p.tz;
        let vel = VEL_ANDAR;
        if (fugir) {
          tx = PONTO_SEGURO.x + Math.sin(i) * 2.5;
          tz = PONTO_SEGURO.z + Math.cos(i) * 2.5;
          vel = VEL_FUGA;
        } else if (Math.hypot(p.tx - p.x, p.tz - p.z) < 0.2) {
          p.tx = p.hx + Math.sin(clock.elapsedTime + i) * 2;
          p.tz = p.hz + Math.cos(clock.elapsedTime * 0.7 + i) * 2;
        }
        const dx = tx - p.x;
        const dz = tz - p.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.1) {
          p.x += (dx / d) * Math.min(d, vel * dt);
          p.z += (dz / d) * Math.min(d, vel * dt);
        }
        const y = altura(p.x, p.z);
        const naLama =
          frente > -Infinity &&
          p.z >= TERRENO.DESL_Z_MIN &&
          p.z <= TERRENO.DESL_Z_MAX &&
          p.x >= TERRENO.DESL_X_INICIO &&
          p.x <= frente;
        if (naLama || s.nivelAgua > y + 0.6) p.atingida = true;
      }
      const y = altura(p.x, p.z);
      const anda = p.atingida
        ? 0
        : Math.abs(Math.sin(clock.elapsedTime * (fugir ? 14 : 6) + p.fase)) * 0.06;
      const esc = p.atingida ? 0 : 1;
      tmp.position.set(p.x, y + 0.22 + anda, p.z);
      tmp.scale.setScalar(esc);
      tmp.updateMatrix();
      corpo.current!.setMatrixAt(i, tmp.matrix);
      tmp.position.y += 0.3;
      tmp.updateMatrix();
      cabeca.current!.setMatrixAt(i, tmp.matrix);
    });
    corpo.current.instanceMatrix.needsUpdate = true;
    cabeca.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh
        ref={(m) => {
          corpo.current = m;
          if (m) cores.forEach((c, i) => m.setColorAt(i, c));
        }}
        args={[undefined, undefined, N_PESSOAS]}
        castShadow
      >
        <capsuleGeometry args={[0.1, 0.24, 4, 8]} />
        <meshStandardMaterial />
      </instancedMesh>
      <instancedMesh ref={cabeca} args={[undefined, undefined, N_PESSOAS]} castShadow>
        <sphereGeometry args={[0.09, 10, 10]} />
        <meshStandardMaterial color="#c99a73" />
      </instancedMesh>
      <PontoSeguro />
    </>
  );
}

function PontoSeguro() {
  const y = altura(PONTO_SEGURO.x, PONTO_SEGURO.z);
  return (
    <group position={[PONTO_SEGURO.x, y, PONTO_SEGURO.z]}>
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 2.4, 8]} />
        <meshStandardMaterial color="#e5e7eb" />
      </mesh>
      <mesh position={[0.45, 2.2, 0]}>
        <boxGeometry args={[0.9, 0.5, 0.03]} />
        <meshStandardMaterial color="#10b981" />
      </mesh>
      <Html position={[0, 3, 0]} center distanceFactor={28} zIndexRange={[10, 0]}>
        <div className="pointer-events-none whitespace-nowrap rounded bg-safe px-1.5 py-0.5 text-[10px] font-semibold text-white">
          Ponto de encontro
        </div>
      </Html>
    </group>
  );
}

// ---------- Brumadinho tailings dam ----------
export function Barragem() {
  const x = TERRENO.DESL_X_INICIO - 2;
  const y = altura(x, 0);
  return (
    <group position={[x, y, -0.25]}>
      <mesh position={[0, 0.6, 0]} castShadow>
        <boxGeometry args={[2.2, 1.4, 11]} />
        <meshStandardMaterial color="#8a6a45" roughness={1} />
      </mesh>
      <mesh position={[-2.2, 1.1, 0]}>
        <boxGeometry args={[3, 0.3, 10]} />
        <meshStandardMaterial color="#5a3d22" roughness={0.9} />
      </mesh>
      <Html position={[0, 2.4, 0]} center distanceFactor={28} zIndexRange={[10, 0]}>
        <div className="pointer-events-none whitespace-nowrap rounded bg-danger px-1.5 py-0.5 text-[10px] font-semibold text-white">
          Barragem de rejeitos
        </div>
      </Html>
    </group>
  );
}
