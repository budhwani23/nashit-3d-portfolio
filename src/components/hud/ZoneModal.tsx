import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  FileText,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  X,
} from 'lucide-react';
import { DESK_ZONES, DeskZone, PROFILE } from '../../data/resume';

export interface ZoneModalProps {
  zone: DeskZone | null;
  onClose: () => void;
  onWarpToZone: (zoneId: string, openModal?: boolean) => void;
  onOpenResume: () => void;
}

const CATEGORY_LABELS: Record<DeskZone['category'], string> = {
  work: 'Experience',
  project: 'Education & AI Project',
  education: 'Education',
  contact: 'Contact & Skills',
};

export function ZoneModal({ zone, onClose, onWarpToZone, onOpenResume }: ZoneModalProps) {
  const [copied, setCopied] = useState(false);
  if (!zone) return null;

  const prevZone = DESK_ZONES[(zone.index - 1 + DESK_ZONES.length) % DESK_ZONES.length];
  const nextZone = DESK_ZONES[(zone.index + 1) % DESK_ZONES.length];

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={zone.title}
    >
      <div
        className="relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border-2 bg-[#fffaf2] text-stone-900 shadow-2xl"
        style={{ borderColor: zone.accent }}
      >
        {/* Scrollable body */}
        <div data-scrollable="true" className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7">
        {/* Top bar */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white"
                style={{ backgroundColor: zone.accent }}
              >
                {CATEGORY_LABELS[zone.category]}
              </span>
              <span className="font-mono text-xs font-semibold text-stone-500">{zone.era}</span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold leading-tight text-stone-900">
              {zone.title}
            </h2>
            <div className="mt-1 text-sm font-semibold text-stone-700">{zone.organization}</div>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-stone-500">
              <MapPin className="h-3.5 w-3.5" style={{ color: zone.accent }} />
              <span>{zone.location}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close zone modal"
            className="rounded-xl border border-stone-200 bg-white p-2 text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Metrics row */}
        <div className="mt-5 grid grid-cols-3 gap-2.5">
          {zone.metrics.map((m) => (
            <div
              key={m.label}
              className="rounded-2xl border border-stone-200 bg-white px-3 py-2.5 text-center shadow-sm"
            >
              <div className="font-display text-lg font-bold leading-tight" style={{ color: zone.accent }}>
                {m.value}
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-stone-500">{m.label}</div>
            </div>
          ))}
        </div>

        {/* Summary & Bullets */}
        <p className="mt-4 text-sm leading-relaxed text-stone-700">{zone.summary}</p>
        <ul className="mt-3 space-y-2">
          {zone.bullets.map((b, i) => (
            <li key={i} className="flex gap-2.5 text-xs leading-relaxed text-stone-800 sm:text-sm">
              <span
                className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: zone.accent }}
              />
              <span>{b}</span>
            </li>
          ))}
        </ul>

        {/* Contact CTAs on Contact zone */}
        {zone.category === 'contact' && (
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white transition hover:brightness-110"
              style={{ backgroundColor: zone.accent }}
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Email Copied!' : 'Copy Email'}</span>
            </button>
            <a
              href={`mailto:${PROFILE.email}`}
              className="flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100"
            >
              <Mail className="h-3.5 w-3.5" /> Email
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100"
            >
              <Linkedin className="h-3.5 w-3.5 text-sky-600" /> LinkedIn
            </a>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100"
            >
              <Github className="h-3.5 w-3.5" /> GitHub
            </a>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 font-mono text-xs text-stone-700">
              <Phone className="h-3.5 w-3.5 text-stone-500" /> {PROFILE.phone}
            </span>
          </div>
        )}

        {/* Skills */}
        <div className="mt-5 flex flex-wrap gap-1.5">
          {zone.skills.map((skill) => (
            <span
              key={skill}
              className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-semibold text-stone-700"
            >
              {skill}
            </span>
          ))}
        </div>

        </div>

        {/* Pinned footer nav */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-stone-200 bg-[#fffaf2] px-5 py-3.5 sm:px-7">
          <button
            type="button"
            onClick={() => onWarpToZone(prevZone.id, true)}
            className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-200/70"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> {prevZone.shortLabel}
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenResume();
            }}
            className="flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-stone-800"
          >
            <FileText className="h-3.5 w-3.5" /> Full 2D Resume
          </button>

          <button
            type="button"
            onClick={() => onWarpToZone(nextZone.id, true)}
            className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-200/70"
          >
            {nextZone.shortLabel} <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
