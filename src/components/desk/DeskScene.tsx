import { useFrame } from '@react-three/fiber';
import { DeskPhysicsWorld, DriveInput } from '../../physics/deskPhysics';
import { CareerZones } from './CareerZones';
import { DeskCamera } from './DeskCamera';
import { DeskEnvironment } from './DeskEnvironment';
import { MechanicalKeyboard } from './MechanicalKeyboard';
import { PhysicsProps } from './PhysicsProps';
import { Rover } from './Rover';

export interface DeskSceneProps {
  physics: DeskPhysicsWorld;
  inputRef: React.MutableRefObject<DriveInput>;
  paused: boolean;
  activeZoneId: string | null;
  onActiveZoneChange: (zoneId: string | null) => void;
  onOpenZone: (zoneId: string) => void;
  onKeyTyped: (label: string, skillToast: string) => void;
}

export function DeskScene({
  physics,
  inputRef,
  paused,
  activeZoneId,
  onActiveZoneChange,
  onOpenZone,
  onKeyTyped,
}: DeskSceneProps) {
  useFrame((_, rawDelta) => {
    if (paused) return;
    physics.step(rawDelta, inputRef.current);
  });

  return (
    <>
      {/* Warm sunlit sky/studio backdrop */}
      <color attach="background" args={['#f4e1c8']} />
      <fog attach="fog" args={['#f4e1c8', 68, 165]} />

      {/* Warm golden daylight lighting (Bruno Simon–inspired brightness) */}
      <hemisphereLight args={['#fffaf0', '#d99166', 1.2]} />
      <directionalLight
        position={[32, 48, 34]}
        intensity={2.05}
        color="#fff6e6"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={5}
        shadow-camera-far={150}
        shadow-camera-left={-58}
        shadow-camera-right={58}
        shadow-camera-top={52}
        shadow-camera-bottom={-52}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-30, 22, -26]} intensity={0.45} color="#dbeafe" />

      <DeskEnvironment />
      <MechanicalKeyboard physics={physics} onKeyTyped={onKeyTyped} />
      <CareerZones
        physics={physics}
        activeZoneId={activeZoneId}
        onActiveZoneChange={onActiveZoneChange}
        onOpenZone={onOpenZone}
      />
      <PhysicsProps physics={physics} />
      <Rover physics={physics} />
      <DeskCamera physics={physics} />
    </>
  );
}
