import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { PageHeader, Pill } from '../components/ui';
import { ErrorState, Loading } from '../components/states';
import { api } from '../data/api';
import { timeAgo } from '../data/format';
import { useAsync } from '../data/useAsync';

export default function PullRequests() {
  const { owner, repo } = useParams();
  if (!owner || !repo) return <PickRepo />;
  return <RepoPulls owner={owner} repo={repo} />;
}

/** /pulls без репозиторію — спершу треба обрати репозиторій */
function PickRepo() {
  const { data, error, loading, reload } = useAsync(() => api.repos(), []);
  return (
    <>
      <PageHeader title="Pull Requests" subtitle="Choose a repository to see its open pull requests" />
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : (
        <div className="card divide-y divide-line">
          {data!.repositories.map((r) => (
            <Link
              key={r.id}
              to={`/repositories/${r.owner}/${r.name}/pulls`}
              className="flex items-center justify-between p-4 text-sm text-slate-200 hover:bg-panel hover:text-white"
            >
              {r.fullName} <ArrowRight className="h-4 w-4" />
            </Link>
          ))}
          {data!.repositories.length === 0 && <div className="p-8 text-center text-sm muted">No repositories</div>}
        </div>
      )}
    </>
  );
}

function RepoPulls({ owner, repo }: { owner: string; repo: string }) {
  const navigate = useNavigate();
  const [running, setRunning] = useState<number | null>(null);
  const [reviewError, setReviewError] = useState<unknown>(null);
  const { data, error, loading, reload } = useAsync(() => api.pulls(owner, repo), [owner, repo]);

  const review = async (n: number) => {
    setRunning(n);
    setReviewError(null);
    try {
      const r = await api.startReview(owner, repo, n);
      navigate(`/reviews/${r.id}`);
    } catch (e) {
      setReviewError(e);
      setRunning(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Open Pull Requests"
        subtitle={`${owner}/${repo} · Select a pull request for AI review`}
        action={
          <Link to="/repositories" className="btn-ghost">
            <ArrowLeft className="h-4 w-4" /> Back to Repositories
          </Link>
        }
      />

      {reviewError != null && (
        <div className="mb-4">
          <ErrorState error={reviewError} />
        </div>
      )}

      {loading ? (
        <Loading label="Loading pull requests…" />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : (
        <div className="card divide-y divide-line">
          {data!.pullRequests.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center gap-4 p-5">
              <span className="w-12 font-semibold text-slate-300">#{p.number}</span>
              <div className="min-w-0 flex-1">
                <a href={p.htmlUrl} target="_blank" rel="noreferrer" className="font-medium text-white hover:underline">
                  {p.title}
                </a>
                <div className="text-xs text-brand-400">
                  {p.sourceBranch} → {p.targetBranch}
                  {p.author.username && <span className="muted"> · by {p.author.username}</span>}
                </div>
              </div>
              {p.draft ? <Pill tone="yellow">Draft</Pill> : <Pill tone="green">● Open</Pill>}
              <span className="w-16 text-right text-xs muted">{timeAgo(p.updatedAt)}</span>
              <button className="btn-primary w-28 justify-center" onClick={() => review(p.number)} disabled={running !== null}>
                {running === p.number ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing</>
                ) : (
                  <>Review <ArrowRight className="h-4 w-4" /></>
                )}
              </button>
            </div>
          ))}
          {data!.pullRequests.length === 0 && <div className="p-8 text-center text-sm muted">No open pull requests</div>}
        </div>
      )}
    </>
  );
}
