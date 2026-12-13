import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import { PageHeader, Pill, scoreTone } from '../components/ui';
import { ErrorState, Loading } from '../components/states';
import { api, type ReviewListItem } from '../data/api';
import { scoreLabel, timeAgo } from '../data/format';

const ranges = ['7d', '30d', '90d', 'All'] as const;
type Range = (typeof ranges)[number];
const days: Record<Range, number | null> = { '7d': 7, '30d': 30, '90d': 90, All: null };
const scoreColor = { green: 'text-emerald-400', blue: 'text-amber-400', orange: 'text-orange-400' } as const;

export default function ReviewHistory() {
  const [range, setRange] = useState<Range>('All');
  const [items, setItems] = useState<ReviewListItem[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  const load = async (after?: string) => {
    setLoading(true);
    setError(null);
    try {
      const page = await api.history(50, after);
      setItems((prev) => (after ? [...prev, ...page.items] : page.items));
      setCursor(page.nextCursor);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  // Бекенд віддає історію відсортованою за датою — фільтр по періоду робимо на клієнті
  const visible = useMemo(() => {
    const d = days[range];
    if (d === null) return items;
    const from = Date.now() - d * 86_400_000;
    return items.filter((r) => new Date(r.createdAt).getTime() >= from);
  }, [items, range]);

  return (
    <>
      <PageHeader
        title="Review History"
        subtitle="Track all your AI code reviews"
        action={
          <div className="flex gap-1 rounded-lg border border-line bg-card p-1">
            {ranges.map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                  range === r ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        }
      />

      {loading && items.length === 0 ? (
        <Loading label="Loading history…" />
      ) : error && items.length === 0 ? (
        <ErrorState error={error} onRetry={() => load()} />
      ) : (
        <div className="card divide-y divide-line">
          {visible.map((r) => {
            const { label, tone } = scoreLabel(r.score);
            const t = scoreTone(r.score) as keyof typeof scoreColor;
            return (
              <div key={r.id} className="flex flex-wrap items-center gap-4 p-5">
                <span className="w-12 font-semibold text-slate-300">#{r.pullRequest.number}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-white">{r.pullRequest.owner}/{r.pullRequest.repo}</div>
                  {r.pullRequest.title && <div className="truncate text-xs muted">{r.pullRequest.title}</div>}
                </div>
                <span className="w-36 text-sm muted">
                  {timeAgo(r.createdAt)} · <span className={scoreColor[t]}>{r.score}/100</span>
                </span>
                <span className="w-36"><Pill tone={tone}>{label}</Pill></span>
                <Link to={`/reviews/${r.id}`} className="btn-primary py-1.5">
                  View <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            );
          })}
          {visible.length === 0 && <div className="p-8 text-center text-sm muted">No reviews yet</div>}
          {cursor && (
            <div className="p-4 text-center">
              <button className="btn-ghost" onClick={() => load(cursor)} disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />} Load more
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
