import type { ReactNode, SVGProps } from 'react';
import { Sparkles } from 'lucide-react';

export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const s = size === 'lg' ? 'h-8 w-8' : 'h-6 w-6';
  return (
    <div className="flex items-center gap-2">
      <svg viewBox="0 0 32 32" className={s} fill="none">
        <path d="M11 9 4 16l7 7" stroke="#a78bfa" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M21 9l7 7-7 7" stroke="#8b5cf6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M18 6 14 26" stroke="#c4b5fd" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className={`font-semibold text-white ${size === 'lg' ? 'text-lg' : 'text-sm'}`}>AiCoderService</span>
    </div>
  );
}

export function GithubIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z" />
    </svg>
  );
}

export function GeminiBadge({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex items-center gap-3 rounded-xl border border-line bg-panel/80 backdrop-blur ${compact ? 'px-3 py-2' : 'px-4 py-3'}`}>
      <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-blue-500 via-fuchsia-500 to-amber-400">
        <Sparkles className="h-4 w-4 text-white" />
      </div>
      <div className="leading-tight">
        <div className="text-[10px] uppercase tracking-wide text-slate-400">Powered by</div>
        <div className="text-sm font-semibold text-white">Google Gemini</div>
      </div>
    </div>
  );
}

const tones = {
  green: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  blue: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
  orange: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  yellow: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  purple: 'bg-brand-500/15 text-brand-400 border-brand-500/30',
};
export type Tone = keyof typeof tones;

export function Pill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function scoreTone(score: number): Tone {
  if (score >= 90) return 'green';
  if (score >= 80) return 'blue';
  return 'orange';
}

export function ScoreBadge({ score }: { score: number }) {
  return <Pill tone={scoreTone(score)}>{score}/100</Pill>;
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-white">{title}</h1>
        {subtitle && <p className="mt-1 text-sm muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Avatar({ name, src, className = 'h-8 w-8' }: { name: string; src?: string | null; className?: string }) {
  if (src) return <img src={src} alt={name} className={`rounded-full object-cover ${className}`} />;
  return (
    <div className={`grid place-items-center rounded-full bg-gradient-to-br from-amber-400 to-orange-600 text-xs font-bold text-white ${className}`}>
      {name.slice(0, 1).toUpperCase()}
    </div>
  );
}
