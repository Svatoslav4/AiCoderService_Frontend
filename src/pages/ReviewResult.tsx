import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowDown, ArrowLeft, Bug, FileText, Gauge, ShieldAlert, Sparkles, Star } from 'lucide-react';
import { GeminiBadge, Pill, scoreTone, type Tone } from '../components/ui';
import { ErrorState, Loading } from '../components/states';
import { api, type Category, type Severity } from '../data/api';
import { useAsync } from '../data/useAsync';

function ScoreRing({ score }: { score: number }) {
  const R = 54, C = 2 * Math.PI * R;
  return (
    <svg viewBox="0 0 140 140" className="h-36 w-36">
      <defs>
        <linearGradient id="ring" x1="0" x2="1">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#14b8a6" />
        </linearGradient>
      </defs>
      <circle cx="70" cy="70" r={R} stroke="#24243a" strokeWidth="12" fill="none" />
      <circle
        cx="70" cy="70" r={R} stroke="url(#ring)" strokeWidth="12" fill="none" strokeLinecap="round"
        strokeDasharray={C} strokeDashoffset={C * (1 - score / 100)} transform="rotate(-90 70 70)"
      />
      <text x="70" y="72" textAnchor="middle" fontSize="36" fontWeight="700" fill="#fff">{score}</text>
      <text x="70" y="94" textAnchor="middle" fontSize="12" fill="#94a3b8">/100</text>
    </svg>
  );
}

const sevTone: Record<Severity, Tone> = { critical: 'orange', high: 'orange', medium: 'yellow', low: 'blue' };
const catIcon: Record<Category, typeof Bug> = { security: ShieldAlert, quality: Gauge, bug: Bug, performance: Sparkles };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function ReviewResult() {
  const { id = '' } = useParams();
  const [showAll, setShowAll] = useState(false);
  const [full, setFull] = useState(false);
  const { data, error, loading, reload } = useAsync(() => api.review(id), [id]);

  if (loading) return <Loading label="Loading review…" />;
  if (error || !data) return <ErrorState error={error} onRetry={reload} />;

  const { pullRequest: pr, review: r } = data;
  const quality = r.score >= 85 ? 'Excellent' : r.score >= 65 ? 'Good Quality' : 'Needs Work';

  return (
    <>
      <Link to={`/repositories/${pr.owner}/${pr.repo}/pulls`} className="btn-ghost mb-4 text-xs">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to PRs
      </Link>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">AI Code Review Results</h1>
          <p className="mt-1 text-sm">
            <span className="text-amber-400">{pr.owner}/{pr.repo} #{pr.number}</span>
            {pr.title && <span className="muted"> — {pr.title}</span>}
          </p>
          <p className="mt-1 text-xs muted">Model: {data.model}</p>
        </div>
        <GeminiBadge compact />
      </div>

      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <div className="card flex flex-col items-center justify-center p-6">
          <ScoreRing score={r.score} />
          <div className="mt-2 text-sm text-slate-300">Overall Score</div>
          <div className="mt-3"><Pill tone={scoreTone(r.score)}>{quality}</Pill></div>
        </div>

        <div className="grid gap-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="card p-5">
              <FileText className="mb-2 h-6 w-6 text-brand-400" />
              <div className="text-2xl font-bold text-white">{data.analyzedFiles}/{data.totalFiles}</div>
              <div className="text-xs muted">Files Analyzed</div>
            </div>
            <div className="card p-5">
              <AlertTriangle className="mb-2 h-6 w-6 text-orange-400" />
              <div className="text-2xl font-bold text-white">{r.issues.length}</div>
              <div className="text-xs muted">Issues Found</div>
            </div>
            <div className="card p-5">
              <Star className="mb-2 h-6 w-6 fill-amber-400 text-amber-400" />
              <div className="text-2xl font-bold text-white">{r.positivePoints.length}</div>
              <div className="text-xs muted">Positive Points</div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="card p-5">
              <h3 className="mb-2 font-semibold text-white">Summary</h3>
              <p className="text-sm leading-relaxed text-slate-300">{r.summary}</p>
            </div>
            <div className="card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold text-white">Issues</h3>
                {r.issues.length > 4 && (
                  <button onClick={() => setShowAll((s) => !s)} className="text-xs text-brand-400">
                    {showAll ? 'Collapse' : 'View all →'}
                  </button>
                )}
              </div>
              {r.issues.length === 0 && <p className="text-sm muted">No issues found 🎉</p>}
              <ul className="space-y-2.5">
                {r.issues.slice(0, showAll ? undefined : 4).map((i, idx) => {
                  const Icon = catIcon[i.category] ?? Gauge;
                  return (
                    <li key={idx} className="flex items-center gap-2 text-sm">
                      <Icon className="h-4 w-4 shrink-0 text-amber-400" />
                      <span className="w-20 shrink-0 text-xs muted">{cap(i.category)}</span>
                      <span className="flex-1 truncate text-slate-200" title={i.file}>{i.title}</span>
                      <Pill tone={sevTone[i.severity] ?? 'blue'}>{cap(i.severity)}</Pill>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <button className="btn-primary mt-6" onClick={() => setFull((f) => !f)}>
        View Full Report <ArrowDown className={`h-4 w-4 transition ${full ? 'rotate-180' : ''}`} />
      </button>

      {full && (
        <div className="mt-4 grid gap-4">
          <div className="card p-5">
            <h3 className="mb-3 font-semibold text-white">Positive Points</h3>
            {r.positivePoints.length === 0 ? (
              <p className="text-sm muted">—</p>
            ) : (
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-300">
                {r.positivePoints.map((p) => <li key={p}>{p}</li>)}
              </ul>
            )}
          </div>
          <div className="card divide-y divide-line">
            <h3 className="p-5 font-semibold text-white">Issues in Detail</h3>
            {r.issues.map((i, idx) => (
              <div key={idx} className="space-y-2 p-5 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <Pill tone={sevTone[i.severity] ?? 'blue'}>{cap(i.severity)}</Pill>
                  <span className="text-xs muted">{cap(i.category)}</span>
                  <code className="text-brand-400">{i.file}</code>
                </div>
                <div className="font-medium text-white">{i.title}</div>
                <p className="text-slate-300">{i.description}</p>
                {i.suggestion && (
                  <p className="rounded-lg border border-line bg-panel p-3 text-slate-300">
                    <span className="font-medium text-emerald-400">Suggestion: </span>{i.suggestion}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
