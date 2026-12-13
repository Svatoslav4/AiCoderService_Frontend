import { ExternalLink, Sparkles } from 'lucide-react';
import { Avatar, PageHeader, Pill } from '../components/ui';
import { api } from '../data/api';
import { timeAgo } from '../data/format';
import { useAsync } from '../data/useAsync';
import { displayName, useAuth } from '../auth/AuthContext';

export default function Settings() {
  const { user } = useAuth();
  const install = useAsync(() => api.installation(), []);
  // Модель задається на бекенді (GEMINI_MODEL) — показуємо ту, що використали в останньому рев'ю
  const last = useAsync(() => api.history(1), []);
  const model = last.data?.items[0]?.model;
  const name = displayName(user);

  return (
    <>
      <PageHeader title="Settings" subtitle="Configure your AiCoderService experience" />

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <div className="mb-4 flex items-center gap-3">
            <h3 className="font-semibold text-white">GitHub Integration</h3>
            {install.loading ? (
              <Pill tone="blue">Checking…</Pill>
            ) : install.data?.installed ? (
              <Pill tone="green">App installed</Pill>
            ) : (
              <Pill tone="orange">App not installed</Pill>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Avatar name={name} src={user?.avatarUrl} className="h-10 w-10" />
            <div className="flex-1">
              <div className="text-sm font-medium text-white">{name}</div>
              <div className="text-xs muted">{user?.email} · joined {timeAgo(user?.createdAt)}</div>
            </div>
            {install.data?.installUrl && (
              <a className="btn-ghost" href={install.data.installUrl} target="_blank" rel="noreferrer">
                {install.data.installed ? 'Manage' : 'Install'} <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
          {install.error != null && <p className="mt-3 text-xs text-orange-400">{String((install.error as Error).message)}</p>}
        </div>

        <div className="card p-5">
          <h3 className="mb-4 font-semibold text-white">AI Provider</h3>
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-blue-500 via-fuchsia-500 to-amber-400">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium text-white">Google Gemini</div>
              <div className="text-xs muted">Model: {model ?? 'configured on server (GEMINI_MODEL)'}</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
