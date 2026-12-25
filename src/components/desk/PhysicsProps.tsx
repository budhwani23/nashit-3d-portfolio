import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { DeskPhysicsWorld } from '../../physics/deskPhysics';
import { createLetterBlockTexture, createSoccerBallTexture } from '../../utils/deskTextures';

useGLTF.preload('/models/cone.glb');
useGLTF.preload('/models/box.glb');

function LetterMesh({
  char,
  color,
  size,
  meshRef,
}: {
  char: string;
  color: string;
  size: [number, number, number];
  meshRef: (el: THREE.Mesh | null) => void;
}) {
  const tex = useMemo(() => createLetterBlockTexture(char, color), [char, color]);
  useEffect(() => () => tex.dispose(), [tex]);

  return (
    <mesh ref={meshRef} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial map={tex} roughness={0.45} metalness={0.08} />
    </mesh>
  );
}

function ClonedGLBProp({
  url,
  targetHeight,
  groupRef,
}: {
  url: string;
  targetHeight: number;
  groupRef: (el: THREE.Group | null) => void;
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
    const scale = targetHeight / (size.y || 1);
    clone.scale.setScalar(scale);
    clone.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    return clone;
  }, [scene, targetHeight]);

  return (
    <group ref={groupRef}>
      <primitive object={normalized} />
    </group>
  );
}

export interface PhysicsPropsProps {
  physics: DeskPhysicsWorld;
}

export function PhysicsProps({ physics }: PhysicsPropsProps) {
  const letterRefs = useRef<(THREE.Mesh | null)[]>([]);
  const coneRefs = useRef<(THREE.Group | null)[]>([]);
  const crateRefs = useRef<(THREE.Group | null)[]>([]);
  const ballRef = useRef<THREE.Mesh>(null);

  const ballTex = useMemo(() => createSoccerBallTexture(), []);
  useEffect(() => () => ballTex.dispose(), [ballTex]);

  useFrame(() => {
    physics.letters.forEach((l, i) => {
      const m = letterRefs.current[i];
      if (!m) return;
      m.position.set(l.body.position.x, l.body.position.y, l.body.position.z);
      m.quaternion.set(l.body.quaternion.x, l.body.quaternion.y, l.body.quaternion.z, l.body.quaternion.w);
    });
    physics.cones.forEach((c, i) => {
      const g = coneRefs.current[i];
      if (!g) return;
      g.position.set(c.body.position.x, c.body.position.y, c.body.position.z);
      g.quaternion.set(c.body.quaternion.x, c.body.quaternion.y, c.body.quaternion.z, c.body.quaternion.w);
    });
    physics.crates.forEach((cr, i) => {
      const g = crateRefs.current[i];
      if (!g) return;
      g.position.set(cr.body.position.x, cr.body.position.y, cr.body.position.z);
      g.quaternion.set(cr.body.quaternion.x, cr.body.quaternion.y, cr.body.quaternion.z, cr.body.quaternion.w);
    });
    if (ballRef.current) {
      const bp = physics.ballBody;
      ballRef.current.position.set(bp.position.x, bp.position.y, bp.position.z);
      ballRef.current.quaternion.set(bp.quaternion.x, bp.quaternion.y, bp.quaternion.z, bp.quaternion.w);
    }
  });

  return (
    <group>
      {/* 6 Giant knockable N-A-S-H-I-T blocks */}
      {physics.letters.map((l, i) => (
        <LetterMesh
          key={l.char}
          char={l.char}
          color={l.color}
          size={l.size}
          meshRef={(el) => {
            letterRefs.current[i] = el;
          }}
        />
      ))}

      {/* Real Kenney CC0 traffic cones */}
      <Suspense fallback={null}>
        {physics.cones.map((_, i) => (
          <ClonedGLBProp
            key={`cone-${i}`}
            url="/models/cone.glb"
            targetHeight={1.25}
            groupRef={(el) => {
              coneRefs.current[i] = el;
            }}
          />
        ))}
      </Suspense>

      {/* Real Kenney CC0 smashable crates */}
      <Suspense fallback={null}>
        {physics.crates.map((_, i) => (
          <ClonedGLBProp
            key={`crate-${i}`}
            url="/models/box.glb"
            targetHeight={1.36}
            groupRef={(el) => {
              crateRefs.current[i] = el;
            }}
          />
        ))}
      </Suspense>

      {/* Giant bouncy soccer ball */}
      <mesh ref={ballRef} castShadow receiveShadow>
        <sphereGeometry args={[1.4, 24, 24]} />
        <meshStandardMaterial map={ballTex} roughness={0.35} metalness={0.05} />
      </mesh>
    </group>
  );
}
