import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DeskCanvas } from './components/desk/DeskCanvas';
import { GameHud } from './components/hud/GameHud';
import { ResumeModal } from './components/hud/ResumeModal';
import { ZoneModal } from './components/hud/ZoneModal';
import { DESK_ZONES, KEYBOARD_ORIGIN } from './data/resume';
import { DeskPhysicsWorld, DriveInput } from './physics/deskPhysics';
import {
  playGoalFanfare,
  playImpactThud,
  playJumpBoing,
  playKeyClack,
  playZoneChime,
} from './utils/sound';

interface ToastState {
  id: number;
  text: string;
  accent?: string;
}

export function App() {
  const [activeZoneId, setActiveZoneId] = useState<string | null>(null);
  const [openZoneId, setOpenZoneId] = useState<string | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [goals, setGoals] = useState(0);
  const [toast, setToast] = useState<ToastState | null>(null);

  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  const toastTimerRef = useRef<number | null>(null);
  const inputRef = useRef<DriveInput>({
    forward: false,
    backward: false,
    left: false,
    right: false,
    boost: false,
    hop: false,
  });

  const showToast = useCallback((text: string, accent?: string) => {
    setToast({ id: Date.now() + Math.random(), text, accent });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  const physics = useMemo(
    () =>
      new DeskPhysicsWorld({
        onImpact: (strength) => {
          if (soundRef.current) playImpactThud(strength);
        },
        onHop: () => {
          if (soundRef.current) playJumpBoing();
        },
        onGoal: () => {
          setGoals((g) => g + 1);
          showToast('GOAL! NICE SHOT!', '#0284c7');
          if (soundRef.current) playGoalFanfare();
        },
      }),
    [showToast]
  );

  const activeZone = useMemo(
    () => DESK_ZONES.find((z) => z.id === activeZoneId) ?? null,
    [activeZoneId]
  );
  const openZone = useMemo(
    () => DESK_ZONES.find((z) => z.id === openZoneId) ?? null,
    [openZoneId]
  );

  const handleActiveZoneChange = useCallback(
    (zoneId: string | null) => {
      setActiveZoneId(zoneId);
      if (zoneId && soundRef.current) {
        const z = DESK_ZONES.find((item) => item.id === zoneId);
        if (z) playZoneChime(z.index);
      }
    },
    []
  );

  const handleKeyTyped = useCallback(
    (label: string, skillToast: string) => {
      if (soundRef.current && !label.startsWith('SPACE')) playKeyClack();
      showToast(label.startsWith('SPACE') ? 'SPACE LAUNCH!' : `Typed: ${skillToast}`, '#ea580c');
    },
    [showToast]
  );

  const handleReset = useCallback(() => {
    physics.resetAll();
    setActiveZoneId(null);
    showToast('Desk Reset! Smash again', '#059669');
  }, [physics, showToast]);

  const handleWarp = useCallback(
    (target: string, openModal = false) => {
      if (target === 'spawn') {
        physics.resetAll();
        setOpenZoneId(null);
        showToast('Back at Spawn', '#ea580c');
        return;
      }
      if (target === 'keyboard') {
        physics.teleportRover(KEYBOARD_ORIGIN[0], KEYBOARD_ORIGIN[2] + 7.5, 0);
        setOpenZoneId(null);
        showToast('Drive onto the Keyboard keys!', '#0891b2');
        return;
      }
      const z = DESK_ZONES.find((item) => item.id === target);
      if (!z) return;
      physics.teleportRover(z.padPosition[0], z.padPosition[1], z.warpYaw);
      setActiveZoneId(z.id);
      setOpenZoneId(openModal ? z.id : null);
      showToast(`Warped to ${z.shortLabel}`, z.accent);
    },
    [physics, showToast]
  );

  const handleTouchInput = useCallback(
    (key: 'forward' | 'backward' | 'left' | 'right' | 'boost', active: boolean) => {
      inputRef.current[key] = active;
    },
    []
  );

  useEffect(() => {
    const clearInputs = () => {
      inputRef.current.forward = false;
      inputRef.current.backward = false;
      inputRef.current.left = false;
      inputRef.current.right = false;
      inputRef.current.boost = false;
      inputRef.current.hop = false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        setOpenZoneId(null);
        setResumeOpen(false);
        return;
      }

      if (resumeOpen || openZoneId) return;

      if (e.code === 'Enter' && activeZoneId) {
        e.preventDefault();
        clearInputs();
        setOpenZoneId(activeZoneId);
        return;
      }

      if (e.code === 'KeyR' && !e.metaKey && !e.ctrlKey) {
        handleReset();
        return;
      }

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }

      if (e.code === 'KeyW' || e.code === 'ArrowUp') inputRef.current.forward = true;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') inputRef.current.backward = true;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') inputRef.current.left = true;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') inputRef.current.right = true;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') inputRef.current.boost = true;
      if (e.code === 'Space') inputRef.current.hop = true;
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') inputRef.current.forward = false;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') inputRef.current.backward = false;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') inputRef.current.left = false;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') inputRef.current.right = false;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') inputRef.current.boost = false;
      if (e.code === 'Space') inputRef.current.hop = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearInputs);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearInputs);
    };
  }, [activeZoneId, handleReset, openZoneId, resumeOpen]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#f4e1c8]">
      <DeskCanvas
        physics={physics}
        inputRef={inputRef}
        paused={Boolean(resumeOpen || openZoneId)}
        activeZoneId={activeZoneId}
        onActiveZoneChange={handleActiveZoneChange}
        onOpenZone={setOpenZoneId}
        onKeyTyped={handleKeyTyped}
        onOpenResume={() => setResumeOpen(true)}
      />

      <GameHud
        activeZone={activeZone}
        toast={toast}
        goals={goals}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((s) => !s)}
        onReset={handleReset}
        onOpenResume={() => setResumeOpen(true)}
        onOpenZone={setOpenZoneId}
        onWarp={handleWarp}
        onTouchInput={handleTouchInput}
      />

      <ZoneModal
        zone={openZone}
        onClose={() => setOpenZoneId(null)}
        onWarpToZone={handleWarp}
        onOpenResume={() => setResumeOpen(true)}
      />

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </main>
  );
}

export default App;
