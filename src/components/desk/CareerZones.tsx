import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DESK_ZONES, DeskZone } from '../../data/resume';
import { DeskPhysicsWorld } from '../../physics/deskPhysics';
import { createBillboardTexture } from '../../utils/deskTextures';

export interface CareerZonesProps {
  physics: DeskPhysicsWorld;
  activeZoneId: string | null;
  onActiveZoneChange: (zoneId: string | null) => void;
  onOpenZone: (zoneId: string) => void;
}

function ZoneBillboard({
  zone,
  isActive,
  onClick,
}: {
  zone: DeskZone;
  isActive: boolean;
  onClick: () => void;
}) {
  const tex = useMemo(
    () =>
      createBillboardTexture(
        zone.era,
        zone.shortLabel,
        zone.title,
        zone.metrics,
        zone.accent
      ),
    [zone]
  );
  useEffect(() => () => tex.dispose(), [tex]);

  return (
    <group
      position={zone.billboardPosition}
      rotation={[0, zone.billboardRotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Sturdy twin legs strictly below sign frame */}
      <mesh castShadow position={[-3.2, -3.15, -0.18]}>
        <cylinderGeometry args={[0.16, 0.2, 2.5, 8]} />
        <meshStandardMaterial color="#44403c" roughness={0.6} metalness={0.35} />
      </mesh>
      <mesh castShadow position={[3.2, -3.15, -0.18]}>
        <cylinderGeometry args={[0.16, 0.2, 2.5, 8]} />
        <meshStandardMaterial color="#44403c" roughness={0.6} metalness={0.35} />
      </mesh>
      {/* Solid wooden/acrylic backing board */}
      <mesh castShadow position={[0, 0, -0.14]}>
        <boxGeometry args={[9.4, 5.25, 0.24]} />
        <meshStandardMaterial
          color={isActive ? zone.accent : '#fffaf2'}
          roughness={0.45}
        />
      </mesh>
      {/* Crisp high-DPI front billboard face */}
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[9.1, 5.0]} />
        <meshBasicMaterial map={tex} />
      </mesh>
    </group>
  );
}

export function CareerZones({
  physics,
  activeZoneId,
  onActiveZoneChange,
  onOpenZone,
}: CareerZonesProps) {
  const ringRefs = useRef<(THREE.Mesh | null)[]>([]);
  const lastZoneRef = useRef<string | null>(null);

  useFrame((state) => {
    const rx = physics.roverBody.position.x;
    const rz = physics.roverBody.position.z;
    const t = state.clock.elapsedTime;

    let insideId: string | null = null;
    for (let i = 0; i < DESK_ZONES.length; i++) {
      const z = DESK_ZONES[i];
      const dist = Math.hypot(rx - z.padPosition[0], rz - z.padPosition[1]);
      if (dist <= z.padRadius) {
        insideId = z.id;
      }

      const ring = ringRefs.current[i];
      if (ring) {
        const pulse = insideId === z.id ? 1.06 + Math.sin(t * 7) * 0.04 : 1 + Math.sin(t * 2 + i) * 0.025;
        ring.scale.setScalar(pulse);
      }
    }

    if (insideId !== lastZoneRef.current) {
      lastZoneRef.current = insideId;
      onActiveZoneChange(insideId);
    }
  });

  return (
    <group>
      {DESK_ZONES.map((zone, idx) => {
        const isActive = activeZoneId === zone.id;
        return (
          <group key={zone.id}>
            {/* Flush clickable glowing desk pad */}
            <group
              position={[zone.padPosition[0], 0.03, zone.padPosition[1]]}
              onClick={(e) => {
                e.stopPropagation();
                onOpenZone(zone.id);
              }}
              onPointerOver={() => {
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[zone.padRadius - 0.35, 36]} />
                <meshBasicMaterial
                  color={isActive ? zone.accent : '#fffaf2'}
                  transparent
                  opacity={isActive ? 0.42 : 0.28}
                  depthWrite={false}
                />
              </mesh>
              <mesh
                ref={(el) => {
                  ringRefs.current[idx] = el;
                }}
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, 0.01, 0]}
              >
                <ringGeometry args={[zone.padRadius - 0.45, zone.padRadius, 40]} />
                <meshBasicMaterial color={zone.accent} />
              </mesh>
            </group>

            <ZoneBillboard
              zone={zone}
              isActive={isActive}
              onClick={() => onOpenZone(zone.id)}
            />
          </group>
        );
      })}
    </group>
  );
}
