import { AlertTriangle, ExternalLink, Loader2 } from 'lucide-react';
import { ApiError } from '../data/api';

export function Loading({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="card flex items-center justify-center gap-2 p-10 text-sm muted">
      <Loader2 className="h-4 w-4 animate-spin" /> {label}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  if (error instanceof ApiError && error.appNotInstalled) {
    const url: string | null = error.body?.installUrl ?? null;
    return (
      <div className="card p-8 text-center">
        <h3 className="mb-2 font-semibold text-white">GitHub App is not installed</h3>
        <p className="mb-4 text-sm muted">Install the AiCoderService GitHub App on your account to access repositories.</p>
        {url ? (
          <a href={url} target="_blank" rel="noreferrer" className="btn-primary">
            Install GitHub App <ExternalLink className="h-4 w-4" />
          </a>
        ) : (
          <p className="text-xs muted">Set GITHUB_APP_SLUG in backend .env to show the install link.</p>
        )}
        {onRetry && <button onClick={onRetry} className="btn-ghost ml-2">I've installed it</button>}
      </div>
    );
  }

  const message = error instanceof Error ? error.message : 'Something went wrong';
  return (
    <div className="card flex flex-col items-center gap-3 p-8 text-center">
      <AlertTriangle className="h-6 w-6 text-orange-400" />
      <p className="text-sm text-slate-300">{message}</p>
      {onRetry && <button onClick={onRetry} className="btn-ghost">Retry</button>}
    </div>
  );
}
