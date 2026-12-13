import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Globe, Lock, RefreshCw, Search } from 'lucide-react';
import { GithubIcon, PageHeader, Pill } from '../components/ui';
import { ErrorState, Loading } from '../components/states';
import { api } from '../data/api';
import { timeAgo } from '../data/format';
import { useAsync } from '../data/useAsync';

export default function Repositories() {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const { data, error, loading, reload } = useAsync(() => api.repos(), []);

  const list = useMemo(
    () => (data?.repositories ?? []).filter((r) => r.fullName.toLowerCase().includes(q.toLowerCase())),
    [data, q],
  );

  return (
    <>
      <PageHeader
        title="Your GitHub Repositories"
        subtitle="Select a repository to analyze its pull requests"
        action={
          <button className="btn-ghost" onClick={reload} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        }
      />

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search repositories..."
          className="w-full rounded-xl border border-line bg-card py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
        />
      </div>

      {loading && !data ? (
        <Loading label="Loading repositories…" />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : (
        <div className="card divide-y divide-line">
          {list.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center gap-4 p-5">
              <GithubIcon className="h-8 w-8 text-white" />
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-white">{r.fullName}</div>
                <div className="text-sm muted">{r.description ?? 'No description'}</div>
              </div>
              {r.language && <Pill tone="purple">{r.language}</Pill>}
              {r.private ? (
                <Pill tone="yellow"><Lock className="h-3 w-3" /> Private</Pill>
              ) : (
                <Pill tone="green"><Globe className="h-3 w-3" /> Public</Pill>
              )}
              <span className="w-28 text-xs muted">Updated {timeAgo(r.updatedAt)}</span>
              <button className="btn-primary" onClick={() => navigate(`/repositories/${r.owner}/${r.name}/pulls`)}>
                Select <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ))}
          {list.length === 0 && <div className="p-8 text-center text-sm muted">No repositories found</div>}
        </div>
      )}
    </>
  );
}
