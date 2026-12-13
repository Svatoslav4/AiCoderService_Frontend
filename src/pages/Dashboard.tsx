import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Play, Star } from 'lucide-react';
import { GithubIcon, PageHeader, ScoreBadge } from '../components/ui';
import { Loading } from '../components/states';
import { api, type ReviewListItem } from '../data/api';
import { timeAgo } from '../data/format';
import { useAsync } from '../data/useAsync';
import { displayName, useAuth } from '../auth/AuthContext';

function StatCard({ icon, value, label }: { icon: ReactNode; value: string; label: string }) {
  return (
    <div className="card p-5">
      <div className="mb-3">{icon}</div>
      <div className="text-3xl font-bold text-white">{value}</div>
      <div className="mt-1 text-xs muted">{label}</div>
    </div>
  );
}

function TrendChart({ points }: { points: { label: string; value: number }[] }) {
  if (points.length < 2) {
    return <p className="py-10 text-center text-sm muted">Run at least two reviews to see the trend.</p>;
  }
  const W = 320, H = 150, pad = 28;
  const min = 0, max = 100;
  const x = (i: number) => pad + (i * (W - pad - 8)) / (points.length - 1);
  const y = (v: number) => 8 + ((max - v) / (max - min)) * (H - 30);
  const pts = points.map((d, i) => `${x(i)},${y(d.value)}`).join(' ');
  const area = `M${x(0)},${H - 22} L${pts.replace(/ /g, ' L')} L${x(points.length - 1)},${H - 22} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      <defs>
        <linearGradient id="fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 50, 100].map((t) => (
        <g key={t}>
          <line x1={pad} x2={W - 4} y1={y(t)} y2={y(t)} stroke="#24243a" strokeDasharray="3 3" />
          <text x={4} y={y(t) + 4} fontSize="10" fill="#64748b">{t}</text>
        </g>
      ))}
      <path d={area} fill="url(#fill)" />
      <polyline points={pts} fill="none" stroke="#a78bfa" strokeWidth="2.5" strokeLinejoin="round" />
      {points.map((d, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(d.value)} r="4" fill="#0a0a14" stroke="#c4b5fd" strokeWidth="2">
            <title>{`${d.label}: ${d.value}`}</title>
          </circle>
          <text x={x(i)} y={H - 6} fontSize="9" fill="#64748b" textAnchor="middle">{d.label}</text>
        </g>
      ))}
    </svg>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data, loading } = useAsync(async () => {
    const [repos, history] = await Promise.allSettled([api.repos(), api.history(50)]);
    return {
      repoCount: repos.status === 'fulfilled' ? repos.value.totalCount : null,
      reviews: history.status === 'fulfilled' ? history.value.items : ([] as ReviewListItem[]),
      more: history.status === 'fulfilled' && history.value.nextCursor !== null,
    };
  }, []);

  const reviews = data?.reviews ?? [];
  const avg = reviews.length ? Math.round(reviews.reduce((s, r) => s + r.score, 0) / reviews.length) : null;
  const issues = reviews.reduce((s, r) => s + r.issuesCount, 0);
  const trend = reviews
    .slice(0, 7)
    .reverse()
    .map((r) => ({ label: `#${r.pullRequest.number}`, value: r.score }));

  return (
    <>
      <PageHeader
        title={`Welcome back, ${displayName(user)}! 👋`}
        subtitle="Let's make your code better together."
        action={
          <button className="btn-primary" onClick={() => navigate('/repositories')}>
            <Play className="h-4 w-4" /> New Review
          </button>
        }
      />

      {loading ? (
        <Loading />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <StatCard icon={<GithubIcon className="h-7 w-7 text-white" />} value={data?.repoCount != null ? String(data.repoCount) : '—'} label="Repositories" />
            <StatCard icon={<CheckCircle2 className="h-7 w-7 text-emerald-400" />} value={`${reviews.length}${data?.more ? '+' : ''}`} label="Reviews Completed" />
            <StatCard icon={<AlertTriangle className="h-7 w-7 text-orange-400" />} value={String(issues)} label="Issues Found" />
            <StatCard icon={<Star className="h-7 w-7 fill-amber-400 text-amber-400" />} value={avg != null ? `${avg}%` : '—'} label="Avg Score" />
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div className="card p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-semibold text-white">Recent Reviews</h2>
                <Link to="/history" className="text-xs text-brand-400 hover:text-brand-500">View all →</Link>
              </div>
              {reviews.length === 0 && <p className="py-6 text-center text-sm muted">No reviews yet — pick a repository to start.</p>}
              <ul className="divide-y divide-line">
                {reviews.slice(0, 5).map((r) => (
                  <li key={r.id}>
                    <Link to={`/reviews/${r.id}`} className="flex items-center gap-4 py-3 text-sm hover:text-white">
                      <span className="w-10 muted">#{r.pullRequest.number}</span>
                      <span className="flex-1 truncate font-medium text-slate-200">{r.pullRequest.repo}</span>
                      <ScoreBadge score={r.score} />
                      <span className="w-16 text-right text-xs muted">{timeAgo(r.createdAt)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card p-5">
              <h2 className="mb-3 font-semibold text-white">Code Quality Trend</h2>
              <TrendChart points={trend} />
            </div>
          </div>
        </>
      )}
    </>
  );
}
