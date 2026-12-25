import { useState } from 'react';
import {
  ChevronDown,
  CornerDownLeft,
  FileText,
  Navigation,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DESK_ZONES, DeskZone, PROFILE } from '../../data/resume';

export interface GameHudProps {
  activeZone: DeskZone | null;
  toast: { id: number; text: string; accent?: string } | null;
  goals: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onReset: () => void;
  onOpenResume: () => void;
  onOpenZone: (zoneId: string) => void;
  onWarp: (target: 'spawn' | 'keyboard' | string) => void;
  onTouchInput: (key: 'forward' | 'backward' | 'left' | 'right' | 'boost', active: boolean) => void;
}

export function GameHud({
  activeZone,
  toast,
  goals,
  soundEnabled,
  onToggleSound,
  onReset,
  onOpenResume,
  onOpenZone,
  onWarp,
  onTouchInput,
}: GameHudProps) {
  const [warpOpen, setWarpOpen] = useState(false);

  const handleWarpSelect = (target: string) => {
    setWarpOpen(false);
    onWarp(target);
  };

  return (
    <div className="no-print pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5">
      {/* Top Bar — ultra minimal so 95% of desk playground breathes */}
      <div className="flex items-start justify-between gap-2">
        {/* Left identity pill + subtle live toast */}
        <div className="flex flex-col items-start gap-2">
          <button
            type="button"
            onClick={() => onWarp('spawn')}
            className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-white/15 bg-stone-900/80 px-3.5 py-2 text-left text-amber-50 shadow-lg backdrop-blur-md transition hover:bg-stone-900"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-orange-500 font-display text-xs font-bold text-white shadow">
              {PROFILE.initials}
            </span>
            <div>
              <div className="font-display text-sm font-bold leading-tight">{PROFILE.name}</div>
              <div className="font-mono text-[10px] leading-tight text-amber-200/80">
                Giant Desk Playground{goals > 0 ? ` · Goals: ${goals}` : ''}
              </div>
            </div>
          </button>

          {toast && (
            <div
              key={toast.id}
              className="flex items-center gap-2 rounded-xl border border-white/15 bg-stone-900/85 px-3 py-1.5 font-mono text-xs font-semibold text-amber-50 shadow-lg backdrop-blur-md"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: toast.accent ?? '#f97316' }}
              />
              <span>{toast.text}</span>
            </div>
          )}
        </div>

        {/* Right minimal action pills */}
        <div className="pointer-events-auto relative flex items-center gap-1.5 sm:gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setWarpOpen((p) => !p)}
              className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-stone-900/80 px-3 py-2 text-xs font-semibold text-amber-50 shadow-lg backdrop-blur-md transition hover:bg-stone-900"
            >
              <Navigation className="h-3.5 w-3.5 text-orange-400" />
              <span>Warp</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-70" />
            </button>

            {warpOpen && (
              <div className="absolute right-0 top-11 z-40 w-56 rounded-2xl border border-stone-200 bg-[#fffaf2]/95 p-1.5 text-stone-800 shadow-2xl backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => handleWarpSelect('spawn')}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold hover:bg-orange-100"
                >
                  <span>Spawn (NASHIT Letters)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleWarpSelect('keyboard')}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold hover:bg-orange-100"
                >
                  <span>Mechanical Keyboard</span>
                </button>
                <div className="my-1 border-t border-stone-200" />
                {DESK_ZONES.map((z) => (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => handleWarpSelect(z.id)}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium hover:bg-orange-100"
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: z.accent }} />
                    <span className="flex-1 truncate font-semibold text-stone-900">{z.shortLabel}</span>
                    <span className="font-mono text-[10px] text-stone-500">{z.era.split('–')[0].trim()}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onReset}
            title="Reset Rover & Restack Props (R)"
            aria-label="Reset desk"
            className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-stone-900/80 px-2.5 py-2 text-xs font-medium text-amber-50 shadow-lg backdrop-blur-md transition hover:bg-stone-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? 'Mute sound' : 'Enable audio FX'}
            aria-label="Toggle sound"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-stone-900/80 text-amber-50 shadow-lg backdrop-blur-md transition hover:bg-stone-900"
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5 text-emerald-400" /> : <VolumeX className="h-3.5 w-3.5 opacity-60" />}
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            className="flex items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg transition hover:bg-orange-500"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>2D Resume</span>
          </button>
        </div>
      </div>

      {/* Bottom area — interactive zone prompt + compact controls */}
      <div className="flex flex-col items-center gap-2">
        {activeZone && (
          <button
            type="button"
            onClick={() => onOpenZone(activeZone.id)}
            className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border-2 bg-stone-900/90 px-5 py-2.5 text-sm font-bold text-white shadow-2xl backdrop-blur-md transition hover:scale-105"
            style={{ borderColor: activeZone.accent }}
          >
            <span
              className="flex h-6 w-6 items-center justify-center rounded-lg text-white"
              style={{ backgroundColor: activeZone.accent }}
            >
              <CornerDownLeft className="h-3.5 w-3.5" />
            </span>
            <span>
              Press <kbd className="rounded bg-white/20 px-1.5 py-0.5 font-mono text-xs">ENTER</kbd> · Open{' '}
              {activeZone.shortLabel}
            </span>
          </button>
        )}

        {/* Touch controls on small screens */}
        <div className="pointer-events-auto flex w-full items-center justify-between gap-2 sm:hidden">
          <div className="flex gap-1.5">
            <button
              type="button"
              onPointerDown={() => onTouchInput('left', true)}
              onPointerUp={() => onTouchInput('left', false)}
              onPointerLeave={() => onTouchInput('left', false)}
              className="h-11 w-11 rounded-xl bg-stone-900/75 text-lg font-bold text-white backdrop-blur-md"
            >
              ◀
            </button>
            <button
              type="button"
              onPointerDown={() => onTouchInput('right', true)}
              onPointerUp={() => onTouchInput('right', false)}
              onPointerLeave={() => onTouchInput('right', false)}
              className="h-11 w-11 rounded-xl bg-stone-900/75 text-lg font-bold text-white backdrop-blur-md"
            >
              ▶
            </button>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onPointerDown={() => onTouchInput('backward', true)}
              onPointerUp={() => onTouchInput('backward', false)}
              onPointerLeave={() => onTouchInput('backward', false)}
              className="h-11 w-11 rounded-xl bg-stone-900/75 text-lg font-bold text-white backdrop-blur-md"
            >
              ▼
            </button>
            <button
              type="button"
              onPointerDown={() => {
                onTouchInput('forward', true);
                onTouchInput('boost', true);
              }}
              onPointerUp={() => {
                onTouchInput('forward', false);
                onTouchInput('boost', false);
              }}
              onPointerLeave={() => {
                onTouchInput('forward', false);
                onTouchInput('boost', false);
              }}
              className="h-11 rounded-xl bg-orange-600/90 px-4 text-xs font-bold text-white backdrop-blur-md"
            >
              ▲ GO
            </button>
          </div>
        </div>

        {/* Desktop tiny hint bar */}
        <div className="hidden rounded-full border border-white/10 bg-stone-900/75 px-4 py-1.5 font-mono text-[11px] text-amber-50/90 shadow-lg backdrop-blur-md sm:block">
          WASD / Arrows Drive · Shift Boost · Space Hop · R Reset · Click billboards or Warp to jump
        </div>
      </div>
    </div>
  );
}
