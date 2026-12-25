import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { DESK_HALF_D, DESK_HALF_W, DESK_RAMPS, GOAL_CENTER } from '../../physics/deskPhysics';
import { createFloorDecalTexture, createWoodDeskTexture } from '../../utils/deskTextures';

useGLTF.preload('/models/laptop.glb');
useGLTF.preload('/models/mug.glb');
useGLTF.preload('/models/books.glb');
useGLTF.preload('/models/plant.glb');
useGLTF.preload('/models/speaker.glb');

function NormalizedProp({
  url,
  targetHeight,
  position,
  rotation = [0, 0, 0],
}: {
  url: string;
  targetHeight: number;
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const { scene } = useGLTF(url);

  const normalized = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const h = size.y || 1;
    const scale = targetHeight / h;
    clone.scale.setScalar(scale);
    clone.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
    return clone;
  }, [scene, targetHeight]);

  return (
    <group position={position} rotation={rotation}>
      <primitive object={normalized} />
    </group>
  );
}

function CoffeeSteam({ position }: { position: [number, number, number] }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    refs.current.forEach((m, i) => {
      if (!m) return;
      const cycle = ((t * 0.45 + i * 0.33) % 1);
      m.position.set(
        Math.sin(t * 1.4 + i * 2) * 0.35,
        cycle * 3.8,
        Math.cos(t * 1.1 + i * 1.5) * 0.25
      );
      m.scale.setScalar(0.55 + cycle * 1.25);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - cycle) * 0.38;
    });
  });

  return (
    <group position={position}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.55, 10, 10]} />
          <meshBasicMaterial color="#fffaf5" transparent opacity={0.35} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function FloorDecal({
  lines,
  position,
  size = [10, 4.4],
  rotationY = 0,
  color = '#451a03',
  bg = 'rgba(255, 247, 237, 0.72)',
  border,
}: {
  lines: string[];
  position: [number, number, number];
  size?: [number, number];
  rotationY?: number;
  color?: string;
  bg?: string;
  border?: string;
}) {
  const tex = useMemo(() => createFloorDecalTexture(lines, color, bg, border), [lines, color, bg, border]);
  useEffect(() => () => tex.dispose(), [tex]);

  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, rotationY]}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} />
    </mesh>
  );
}

function VectorOrbs({ position }: { position: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += Math.min(dt, 0.05) * 0.7;
    groupRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 1.8) * 0.35;
  });

  return (
    <group ref={groupRef} position={position}>
      {['#0891b2', '#e11d48', '#d97706'].map((c, idx) => {
        const a = (idx / 3) * Math.PI * 2;
        return (
          <mesh key={c} castShadow position={[Math.cos(a) * 2.1, Math.sin(a * 2) * 0.3, Math.sin(a) * 2.1]}>
            <octahedronGeometry args={[0.72, 0]} />
            <meshStandardMaterial color={c} roughness={0.25} metalness={0.2} />
          </mesh>
        );
      })}
    </group>
  );
}

export function DeskEnvironment() {
  const woodTex = useMemo(() => createWoodDeskTexture(), []);
  useEffect(() => () => woodTex.dispose(), [woodTex]);

  const [gx, , gz] = GOAL_CENTER;

  return (
    <group>
      {/* Main giant sunlit wooden desk surface */}
      <mesh receiveShadow position={[0, -0.5, 0]}>
        <boxGeometry args={[DESK_HALF_W * 2 + 2, 1, DESK_HALF_D * 2 + 2]} />
        <meshStandardMaterial map={woodTex} roughness={0.82} metalness={0.04} />
      </mesh>

      {/* Beveled walnut rim rails framing the desk */}
      {[
        { pos: [0, 0.9, -DESK_HALF_D - 1.1] as [number, number, number], args: [DESK_HALF_W * 2 + 4.4, 2.2, 1.8] as [number, number, number] },
        { pos: [0, 0.9, DESK_HALF_D + 1.1] as [number, number, number], args: [DESK_HALF_W * 2 + 4.4, 2.2, 1.8] as [number, number, number] },
        { pos: [-DESK_HALF_W - 1.1, 0.9, 0] as [number, number, number], args: [1.8, 2.2, DESK_HALF_D * 2 + 4] as [number, number, number] },
        { pos: [DESK_HALF_W + 1.1, 0.9, 0] as [number, number, number], args: [1.8, 2.2, DESK_HALF_D * 2 + 4] as [number, number, number] },
      ].map((wall, idx) => (
        <mesh key={idx} castShadow receiveShadow position={wall.pos}>
          <boxGeometry args={wall.args} />
          <meshStandardMaterial color="#854d27" roughness={0.72} metalness={0.06} />
        </mesh>
      ))}

      {/* Large soft teal cutting mat beneath the mechanical keyboard */}
      <mesh receiveShadow position={[0, 0.015, -4]}>
        <boxGeometry args={[28, 0.03, 18]} />
        <meshStandardMaterial color="#1f6f78" roughness={0.9} metalness={0.02} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, -4]}>
        <ringGeometry args={[12.5, 12.85, 48]} />
        <meshBasicMaterial color="#e0f2fe" transparent opacity={0.4} />
      </mesh>

      {/* Painted floor navigation decals */}
      <FloorDecal
        lines={['WASD DRIVE · SHIFT BOOST', 'SPACE HOP · SMASH THE LETTERS ↑']}
        position={[0, 0.04, 13]}
        size={[12.5, 3.6]}
        border="#ea580c"
      />
      <FloorDecal
        lines={['← WORK EXPERIENCE', 'XSOLLA · BLUE OCEAN']}
        position={[-14.5, 0.04, 10]}
        size={[9.2, 3.0]}
        border="#e11d48"
      />
      <FloorDecal
        lines={['PROJECTS & EDU →', 'LEARNABLE.AI · FAST']}
        position={[14.5, 0.04, 10]}
        size={[9.2, 3.0]}
        border="#0891b2"
      />
      <FloorDecal
        lines={['GOAL! KICK BALL ↓']}
        position={[0, 0.04, 25]}
        size={[7.4, 2.2]}
        color="#ffffff"
        bg="rgba(234, 88, 12, 0.85)"
      />

      {/* Angled Jump Ramps (matching physics DESK_RAMPS) */}
      {DESK_RAMPS.map((ramp) => (
        <group key={ramp.id} position={ramp.position} rotation={[0, ramp.rotationY, 0]}>
          <mesh castShadow receiveShadow rotation={[ramp.slopeX, 0, 0]}>
            <boxGeometry args={ramp.size} />
            <meshStandardMaterial color={ramp.accent} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.28, 0]} rotation={[ramp.slopeX, 0, 0]}>
            <boxGeometry args={[ramp.size[0] * 0.72, 0.05, ramp.size[2] * 0.72]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Real Kenney CC0 .glb Desk Props */}
      <Suspense fallback={null}>
        {/* Giant Coffee Mug near Logiciel AI (clear of billboard) */}
        <NormalizedProp url="/models/mug.glb" targetHeight={4.6} position={[-19.8, 0, -28.5]} rotation={[0, 0.85, 0]} />
        <CoffeeSteam position={[-19.8, 4.9, -28.5]} />

        {/* Giant Open Laptop near Frankfurt / Learnable.ai (clear of billboard legs) */}
        <NormalizedProp url="/models/laptop.glb" targetHeight={5.8} position={[39.5, 0, -13.5]} rotation={[0, -0.75, 0]} />

        {/* Giant Books Stack near FAST-NUCES (clear of billboard) */}
        <NormalizedProp url="/models/books.glb" targetHeight={4.6} position={[38.5, 0, 14.5]} rotation={[0, -0.55, 0]} />

        {/* Potted Plants adding cozy sunlit desk greenery */}
        <NormalizedProp url="/models/plant.glb" targetHeight={8.5} position={[-42, 0, -28]} />
        <NormalizedProp url="/models/plant.glb" targetHeight={7.8} position={[43, 0, -28]} />
        <NormalizedProp url="/models/plant.glb" targetHeight={6.8} position={[-42, 0, 26]} />

        {/* Stereo Desk Speakers flanking the top desk edge */}
        <NormalizedProp url="/models/speaker.glb" targetHeight={8.2} position={[-25, 0, -34]} rotation={[0, 0.35, 0]} />
        <NormalizedProp url="/models/speaker.glb" targetHeight={8.2} position={[25, 0, -34]} rotation={[0, -0.35, 0]} />
      </Suspense>

      {/* Stylized Xsolla Monitor Pedestal */}
      <group position={[-32.5, 0, -19.5]} rotation={[0, 0.48, 0]}>
        <mesh castShadow receiveShadow position={[0, 0.4, 0]}>
          <boxGeometry args={[5.5, 0.8, 2.8]} />
          <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.35} />
        </mesh>
        <mesh castShadow position={[0, 2.2, -0.2]}>
          <boxGeometry args={[1.4, 3.2, 0.65]} />
          <meshStandardMaterial color="#475569" roughness={0.45} metalness={0.4} />
        </mesh>
      </group>

      {/* Golden Pittsburgh Bond Bridge Arch at Blue Ocean */}
      <group position={[-37, 0, 12]} rotation={[0, Math.PI / 2, 0]}>
        <mesh castShadow position={[-4.5, 2.6, 0]}>
          <boxGeometry args={[0.9, 5.2, 1.1]} />
          <meshStandardMaterial color="#d97706" roughness={0.38} metalness={0.4} />
        </mesh>
        <mesh castShadow position={[4.5, 2.6, 0]}>
          <boxGeometry args={[0.9, 5.2, 1.1]} />
          <meshStandardMaterial color="#d97706" roughness={0.38} metalness={0.4} />
        </mesh>
        <mesh castShadow position={[0, 5.2, 0]}>
          <boxGeometry args={[10.4, 0.85, 1.3]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.35} metalness={0.4} />
        </mesh>
      </group>

      {/* Floating RAG Vector Orbs above Logiciel mug */}
      <VectorOrbs position={[-19.8, 7.6, -28.5]} />

      {/* Mini API Server Towers beside KoderLabs billboard */}
      <group position={[21.5, 0, -29.5]}>
        {[-1.5, 0.9].map((xOff, idx) => (
          <group key={idx} position={[xOff, 0, 0]}>
            <mesh castShadow receiveShadow position={[0, 2.1 + idx * 0.7, 0]}>
              <boxGeometry args={[1.8, 4.2 + idx * 1.4, 1.8]} />
              <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.45} />
            </mesh>
            {[1.2, 2.3, 3.4].map((yOff) => (
              <mesh key={yOff} position={[0, yOff, 0.93]}>
                <boxGeometry args={[1.2, 0.16, 0.04]} />
                <meshBasicMaterial color="#10b981" />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Oversized colorful Pencil & Highlighter resting along desk border */}
      <group position={[6, 0.45, -35.5]} rotation={[0, 0.08, Math.PI / 2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.45, 0.45, 16, 6]} />
          <meshStandardMaterial color="#facc15" roughness={0.55} />
        </mesh>
        <mesh castShadow position={[0, 8.8, 0]}>
          <coneGeometry args={[0.45, 1.6, 6]} />
          <meshStandardMaterial color="#f5d0a9" roughness={0.75} />
        </mesh>
        <mesh castShadow position={[0, -8.4, 0]}>
          <cylinderGeometry args={[0.46, 0.46, 1.1, 12]} />
          <meshStandardMaterial color="#fb7185" roughness={0.7} />
        </mesh>
      </group>

      {/* Mini Soccer Goal at South Desk Edge */}
      <group position={[gx, 0, gz]}>
        {/* Left & Right posts */}
        <mesh castShadow position={[-5.1, 1.9, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 3.8, 10]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} metalness={0.2} />
        </mesh>
        <mesh castShadow position={[5.1, 1.9, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 3.8, 10]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} metalness={0.2} />
        </mesh>
        {/* Crossbar */}
        <mesh castShadow position={[0, 3.8, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.22, 0.22, 10.4, 10]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} metalness={0.2} />
        </mesh>
        {/* Semi-transparent goal net */}
        <mesh position={[0, 1.9, 3.5]}>
          <boxGeometry args={[10.2, 3.8, 0.12]} />
          <meshBasicMaterial color="#0284c7" transparent opacity={0.18} wireframe />
        </mesh>
        <mesh position={[-5.1, 1.9, 1.75]}>
          <boxGeometry args={[0.12, 3.8, 3.5]} />
          <meshBasicMaterial color="#0284c7" transparent opacity={0.18} wireframe />
        </mesh>
        <mesh position={[5.1, 1.9, 1.75]}>
          <boxGeometry args={[0.12, 3.8, 3.5]} />
          <meshBasicMaterial color="#0284c7" transparent opacity={0.18} wireframe />
        </mesh>
      </group>

      {/* Faint pastel floor shadow backdrop beneath desk */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -6.5, 0]}>
        <planeGeometry args={[320, 320]} />
        <meshBasicMaterial color="#e6ccb2" />
      </mesh>
    </group>
  );
}
