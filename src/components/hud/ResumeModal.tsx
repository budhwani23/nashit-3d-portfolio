import { useState } from 'react';
import { Check, Copy, Github, Linkedin, Mail, MapPin, Phone, Printer, X } from 'lucide-react';
import {
  PROFILE,
  RESUME_EDUCATION,
  RESUME_EXPERIENCE,
  RESUME_PROJECTS,
  SKILL_GROUPS,
} from '../../data/resume';

export interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="print-resume-overlay fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Nashit Budhwani Resume"
    >
      <div
        data-scrollable="true"
        className="print-resume-sheet relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/15 bg-slate-900 p-6 text-slate-100 shadow-2xl sm:p-10"
      >
        {/* Top action bar */}
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
          <div className="font-mono text-xs uppercase tracking-wider text-sky-300">
            Recruiter Quick View · 2D Resume
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white transition hover:bg-white/10"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Email'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 rounded-xl bg-sky-400 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-sky-300"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume"
              className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Resume Header */}
        <header className="text-center">
          <h1 className="font-display text-3xl font-bold tracking-tight text-white">
            {PROFILE.name.toUpperCase()}
          </h1>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1">
              <Phone className="h-3 w-3" /> {PROFILE.phone}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {PROFILE.location}
            </span>
            <a href={`mailto:${PROFILE.email}`} className="inline-flex items-center gap-1 text-sky-300 hover:underline">
              <Mail className="h-3 w-3" /> {PROFILE.email}
            </a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sky-300 hover:underline">
              <Linkedin className="h-3 w-3" /> {PROFILE.linkedinLabel}
            </a>
            <a href={PROFILE.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sky-300 hover:underline">
              <Github className="h-3 w-3" /> {PROFILE.githubLabel}
            </a>
          </div>
        </header>

        {/* Experience */}
        <section className="mt-7">
          <h2 className="border-b border-white/15 pb-1 font-display text-xs font-bold uppercase tracking-widest text-sky-300">
            Experience
          </h2>
          <div className="mt-4 space-y-5">
            {RESUME_EXPERIENCE.map((exp) => (
              <article key={exp.company}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white">{exp.role}</h3>
                    <div className="text-xs italic text-slate-300">{exp.company}</div>
                  </div>
                  <div className="text-right text-xs text-slate-400">
                    <div>{exp.period}</div>
                    <div>{exp.location}</div>
                  </div>
                </div>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-200">
                  {exp.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* AI Projects & Proof-of-Work */}
        <section className="mt-7">
          <h2 className="border-b border-white/15 pb-1 font-display text-xs font-bold uppercase tracking-widest text-sky-300">
            AI Projects &amp; Proof-of-Work
          </h2>
          <div className="mt-3 space-y-2">
            {RESUME_PROJECTS.map((proj) => (
              <p key={proj.name} className="text-xs leading-relaxed text-slate-200">
                <strong className="text-white">{proj.name}:</strong> {proj.description}
              </p>
            ))}
          </div>
        </section>

        {/* Skills */}
        <section className="mt-7">
          <h2 className="border-b border-white/15 pb-1 font-display text-xs font-bold uppercase tracking-widest text-sky-300">
            Skills
          </h2>
          <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-slate-200">
            {SKILL_GROUPS.map((g) => (
              <li key={g.name}>
                <strong className="text-white">{g.name}:</strong> {g.items.join(', ')}
              </li>
            ))}
          </ul>
        </section>

        {/* Education */}
        <section className="mt-7">
          <h2 className="border-b border-white/15 pb-1 font-display text-xs font-bold uppercase tracking-widest text-sky-300">
            Education
          </h2>
          <div className="mt-3 space-y-3">
            {RESUME_EDUCATION.map((edu) => (
              <div key={edu.degree} className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white">{edu.degree}</h3>
                  <div className="text-xs text-slate-300">{edu.institution}</div>
                  {edu.note && <div className="text-xs text-slate-400">{edu.note}</div>}
                </div>
                <div className="text-right text-xs text-slate-400">
                  <div>{edu.period}</div>
                  <div>{edu.location}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
