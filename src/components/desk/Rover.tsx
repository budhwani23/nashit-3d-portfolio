import { Suspense, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { DeskPhysicsWorld } from '../../physics/deskPhysics';

useGLTF.preload('/models/rover.glb');

const DUST_COUNT = 12;

interface DustItem {
  active: boolean;
  age: number;
  maxAge: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
}

function RoverModel() {
  const { scene } = useGLTF('/models/rover.glb');

  // Clone and normalize size/grounding via bounding box so chassis sits flush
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

    const maxDim = Math.max(size.x, size.z) || 1;
    const scale = 2.65 / maxDim;
    clone.scale.setScalar(scale);
    clone.position.set(-center.x * scale, -box.min.y * scale - 0.62, -center.z * scale);
    return clone;
  }, [scene]);

  // Kenney toy-car models face +Z locally; rotate 180deg so forward matches physics -Z
  return (
    <group rotation={[0, Math.PI, 0]}>
      <primitive object={normalized} />
    </group>
  );
}

function FallbackRover() {
  return (
    <group>
      <mesh castShadow position={[0, 0.05, 0]}>
        <boxGeometry args={[1.55, 0.65, 2.3]} />
        <meshStandardMaterial color="#e11d48" roughness={0.45} />
      </mesh>
      <mesh castShadow position={[0, 0.55, 0.15]}>
        <boxGeometry args={[1.2, 0.48, 1.1]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.4} />
      </mesh>
    </group>
  );
}

export interface RoverProps {
  physics: DeskPhysicsWorld;
}

export function Rover({ physics }: RoverProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyTiltRef = useRef<THREE.Group>(null);
  const boostLeftRef = useRef<THREE.Mesh>(null);
  const boostRightRef = useRef<THREE.Mesh>(null);
  const dustRefs = useRef<(THREE.Mesh | null)[]>(Array(DUST_COUNT).fill(null));
  const dustTimerRef = useRef(0);
  const dustIdxRef = useRef(0);
  const dustPool = useRef<DustItem[]>(
    Array.from({ length: DUST_COUNT }, () => ({
      active: false,
      age: 0,
      maxAge: 0.48,
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vz: 0,
    }))
  );

  const dustGeo = useMemo(() => new THREE.SphereGeometry(0.24, 8, 8), []);
  const dustMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#fff7ed',
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
      }),
    []
  );

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const root = rootRef.current;
    if (!root) return;

    const b = physics.roverBody;
    root.position.set(b.position.x, b.position.y, b.position.z);
    root.quaternion.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);

    if (bodyTiltRef.current) {
      const targetRoll = -physics.roverSteer * Math.min(1, Math.abs(physics.roverSpeed) / 14) * 0.14;
      const targetPitch = physics.isBoosting ? -0.07 : 0;
      bodyTiltRef.current.rotation.z = THREE.MathUtils.lerp(bodyTiltRef.current.rotation.z, targetRoll, 10 * dt);
      bodyTiltRef.current.rotation.x = THREE.MathUtils.lerp(bodyTiltRef.current.rotation.x, targetPitch, 8 * dt);
    }

    // Turbo boost exhaust flames (behind rover at +Z)
    const flicker = 0.8 + Math.sin(state.clock.elapsedTime * 55) * 0.28;
    const showBoost = physics.isBoosting;
    if (boostLeftRef.current && boostRightRef.current) {
      boostLeftRef.current.visible = showBoost;
      boostRightRef.current.visible = showBoost;
      if (showBoost) {
        boostLeftRef.current.scale.set(1, flicker * 1.45, 1);
        boostRightRef.current.scale.set(1, flicker * 1.45, 1);
      }
    }

    // Spawn warm dust puffs when rolling fast on the wood desk
    const speedMag = Math.abs(physics.roverSpeed);
    if (physics.isGrounded && speedMag > 3.5) {
      dustTimerRef.current += dt;
      const interval = physics.isBoosting ? 0.045 : 0.085;
      if (dustTimerRef.current >= interval) {
        dustTimerRef.current = 0;
        const idx = dustIdxRef.current % DUST_COUNT;
        dustIdxRef.current++;
        const item = dustPool.current[idx];
        const sinY = Math.sin(physics.roverYaw);
        const cosY = Math.cos(physics.roverYaw);
        const side = idx % 2 === 0 ? -0.7 : 0.7;
        item.active = true;
        item.age = 0;
        item.maxAge = 0.45;
        item.x = b.position.x + sinY * 1.3 + cosY * side;
        item.y = Math.max(0.18, b.position.y - 0.45);
        item.z = b.position.z + cosY * 1.3 - sinY * side;
        item.vx = (Math.random() - 0.5) * 1.1;
        item.vz = (Math.random() - 0.5) * 1.1;
      }
    }

    for (let i = 0; i < DUST_COUNT; i++) {
      const m = dustRefs.current[i];
      const p = dustPool.current[i];
      if (!m) continue;
      if (!p.active) {
        m.visible = false;
        continue;
      }
      p.age += dt;
      if (p.age >= p.maxAge) {
        p.active = false;
        m.visible = false;
        continue;
      }
      const life = p.age / p.maxAge;
      m.visible = true;
      m.position.set(p.x + p.vx * p.age, p.y + life * 0.7, p.z + p.vz * p.age);
      m.scale.setScalar((0.6 + life * 1.65) * (1 - life * 0.55));
    }
  });

  return (
    <>
      <group ref={rootRef}>
        <group ref={bodyTiltRef}>
          <Suspense fallback={<FallbackRover />}>
            <RoverModel />
          </Suspense>

          {/* Exhaust boost flames */}
          <mesh ref={boostLeftRef} visible={false} position={[-0.35, -0.1, 1.55]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.2, 0.95, 10]} />
            <meshBasicMaterial color="#f97316" />
          </mesh>
          <mesh ref={boostRightRef} visible={false} position={[0.35, -0.1, 1.55]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.2, 0.95, 10]} />
            <meshBasicMaterial color="#facc15" />
          </mesh>
        </group>

        {/* Subtle contact shadow disc */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.58, 0]}>
          <circleGeometry args={[1.45, 24]} />
          <meshBasicMaterial color="#78350f" transparent opacity={0.22} depthWrite={false} />
        </mesh>
      </group>

      {Array.from({ length: DUST_COUNT }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            dustRefs.current[i] = el;
          }}
          geometry={dustGeo}
          material={dustMat}
          visible={false}
        />
      ))}
    </>
  );
}
