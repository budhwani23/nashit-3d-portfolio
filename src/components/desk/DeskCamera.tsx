import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { DeskPhysicsWorld } from '../../physics/deskPhysics';

export interface DeskCameraProps {
  physics: DeskPhysicsWorld;
}

export function DeskCamera({ physics }: DeskCameraProps) {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(0, 15.5, 33));
  const desiredLook = useRef(new THREE.Vector3(0, 1.2, 12));
  const currentLook = useRef(new THREE.Vector3(0, 1.2, 12));

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const bp = physics.roverBody.position;
    const bv = physics.roverBody.velocity;

    // Slight lead in movement direction + zoom out slightly on turbo boost
    const leadX = THREE.MathUtils.clamp(bv.x * 0.28, -5.5, 5.5);
    const leadZ = THREE.MathUtils.clamp(bv.z * 0.28, -5.5, 5.5);
    const boostZoom = physics.isBoosting ? 2.6 : 0;

    desiredPos.current.set(
      bp.x + leadX * 0.35,
      15.2 + boostZoom * 0.7,
      bp.z + 18.2 + boostZoom
    );
    desiredLook.current.set(bp.x + leadX * 0.65, 1.2, bp.z + leadZ * 0.65 - 1.5);

    const smooth = 1 - Math.exp(-5.0 * dt);
    camera.position.lerp(desiredPos.current, smooth);
    currentLook.current.lerp(desiredLook.current, smooth);

    // Subtle impact shake when smashing letters/crates
    const shake = physics.cameraShake;
    if (shake > 0.01) {
      const t = state.clock.elapsedTime * 55;
      camera.position.x += Math.sin(t) * shake;
      camera.position.y += Math.cos(t * 1.3) * shake * 0.8;
    }

    camera.lookAt(currentLook.current);
  });

  return null;
}
