import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { KEYBOARD_KEYS, KEYBOARD_ORIGIN, KeyboardKeySpec } from '../../data/resume';
import { DeskPhysicsWorld } from '../../physics/deskPhysics';
import { createKeycapTexture } from '../../utils/deskTextures';

export interface MechanicalKeyboardProps {
  physics: DeskPhysicsWorld;
  onKeyTyped: (label: string, skillToast: string) => void;
}

function Keycap({
  spec,
  meshRef,
  matRef,
}: {
  spec: KeyboardKeySpec;
  meshRef: (el: THREE.Group | null) => void;
  matRef: (el: THREE.MeshStandardMaterial | null) => void;
}) {
  const tex = useMemo(
    () => createKeycapTexture(spec.label, spec.accent, spec.isSpace),
    [spec.label, spec.accent, spec.isSpace]
  );
  useEffect(() => () => tex.dispose(), [tex]);

  return (
    <group ref={meshRef} position={[spec.x, 0.56, spec.z]}>
      {/* Keycap body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[spec.w, 0.44, spec.d]} />
        <meshStandardMaterial
          ref={matRef}
          color={spec.isSpace ? '#ffedd5' : '#f5f5f4'}
          roughness={0.42}
          metalness={0.05}
        />
      </mesh>
      {/* Crisp top label face */}
      <mesh position={[0, 0.226, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[spec.w * 0.92, spec.d * 0.9]} />
        <meshBasicMaterial map={tex} />
      </mesh>
    </group>
  );
}

export function MechanicalKeyboard({ physics, onKeyTyped }: MechanicalKeyboardProps) {
  const keyGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const keyMatRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const pressedStates = useRef<boolean[]>(KEYBOARD_KEYS.map(() => false));

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const rx = physics.roverBody.position.x - KEYBOARD_ORIGIN[0];
    const rz = physics.roverBody.position.z - KEYBOARD_ORIGIN[2];
    const ry = physics.roverBody.position.y;

    KEYBOARD_KEYS.forEach((spec, idx) => {
      const grp = keyGroupRefs.current[idx];
      const mat = keyMatRefs.current[idx];
      if (!grp) return;

      const overKey =
        ry < 2.1 &&
        Math.abs(rx - spec.x) < spec.w / 2 + 0.45 &&
        Math.abs(rz - spec.z) < spec.d / 2 + 0.45;

      const wasPressed = pressedStates.current[idx];
      if (overKey && !wasPressed) {
        pressedStates.current[idx] = true;
        onKeyTyped(spec.label, spec.skillToast);
        if (spec.isSpace) {
          physics.launchFromSpacebar();
        }
      } else if (!overKey && wasPressed) {
        pressedStates.current[idx] = false;
      }

      const targetY = overKey ? 0.31 : 0.56;
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, targetY, 16 * dt);

      if (mat) {
        mat.emissive.set(overKey ? spec.accent : '#000000');
        mat.emissiveIntensity = overKey ? 0.38 : 0;
      }
    });
  });

  return (
    <group position={KEYBOARD_ORIGIN}>
      {/* Sleek charcoal aluminum keyboard deck */}
      <mesh receiveShadow castShadow position={[0, 0.16, 0]}>
        <boxGeometry args={[18.8, 0.34, 8.8]} />
        <meshStandardMaterial color="#292524" roughness={0.45} metalness={0.35} />
      </mesh>
      {/* Cream outer frame lip */}
      <mesh receiveShadow position={[0, 0.08, 0]}>
        <boxGeometry args={[19.6, 0.18, 9.6]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.62} />
      </mesh>

      {KEYBOARD_KEYS.map((spec, idx) => (
        <Keycap
          key={spec.id}
          spec={spec}
          meshRef={(el) => {
            keyGroupRefs.current[idx] = el;
          }}
          matRef={(el) => {
            keyMatRefs.current[idx] = el;
          }}
        />
      ))}
    </group>
  );
}
