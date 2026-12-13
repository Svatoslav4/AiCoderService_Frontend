// Клієнт до NestJS бекенду (AiCoderService_Backend).
// У dev Vite проксіює /api → http://localhost:3000. Інший URL — через VITE_API_URL у .env.

const BASE = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/$/, '');

// ---------- Типи відповідей бекенду ----------

export type User = {
  id: string;
  email: string;
  username: string | null;
  avatarUrl: string | null;
  githubId: string | null;
  githubUsername: string | null;
  createdAt: string;
};

export type Repository = {
  id: number;
  name: string;
  fullName: string;
  owner: string;
  private: boolean;
  description: string | null;
  language: string | null;
  htmlUrl: string;
  defaultBranch: string;
  updatedAt: string | null;
};

export type PullRequest = {
  id: number;
  number: number;
  title: string;
  body: string | null;
  state: string;
  author: { username: string | null; avatarUrl: string | null };
  htmlUrl: string;
  sourceBranch: string;
  targetBranch: string;
  draft?: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type Category = 'bug' | 'security' | 'performance' | 'quality';

export type ReviewIssue = {
  severity: Severity;
  category: Category;
  file: string;
  title: string;
  description: string;
  suggestion: string;
};

type PrRef = { owner: string; repo: string; number: number; title: string | null };

export type Review = {
  id: string;
  provider: string;
  model: string;
  pullRequest: PrRef;
  totalFiles: number;
  analyzedFiles: number;
  review: { summary: string; score: number; issues: ReviewIssue[]; positivePoints: string[] };
  createdAt: string;
};

export type ReviewListItem = {
  id: string;
  model: string;
  pullRequest: PrRef;
  score: number;
  summary: string;
  issuesCount: number;
  issuesBySeverity: Record<Severity, number>;
  createdAt: string;
};

export type Installation = { installed: boolean; installUrl: string | null };

// ---------- Токени ----------

const ACCESS = 'aicoder.accessToken';
const REFRESH = 'aicoder.refreshToken';

const storage = {
  get(key: string) {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  set(key: string, value: string | null) {
    try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value); } catch { /* ignore */ }
  },
};

export const tokens = {
  get access() { return storage.get(ACCESS); },
  get refresh() { return storage.get(REFRESH); },
  save(t: { accessToken: string; refreshToken: string }) {
    storage.set(ACCESS, t.accessToken);
    storage.set(REFRESH, t.refreshToken);
  },
  clear() {
    storage.set(ACCESS, null);
    storage.set(REFRESH, null);
  },
};

// ---------- HTTP ----------

export class ApiError extends Error {
  constructor(public status: number, message: string, public body: any) {
    super(message);
  }
  /** GitHub App ще не встановлено на акаунт користувача */
  get appNotInstalled() {
    return this.status === 404 && this.body?.error === 'GITHUB_APP_NOT_INSTALLED';
  }
}

let refreshing: Promise<boolean> | null = null;

/** Обмін refresh-токена на нову пару (з дедуплікацією паралельних запитів) */
function refreshTokens(): Promise<boolean> {
  const refreshToken = tokens.refresh;
  if (!refreshToken) return Promise.resolve(false);

  refreshing ??= fetch(`${BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  })
    .then(async (res) => {
      if (!res.ok) { tokens.clear(); return false; }
      tokens.save(await res.json());
      return true;
    })
    .catch(() => false)
    .finally(() => { refreshing = null; });

  return refreshing;
}

async function request<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body) headers.set('Content-Type', 'application/json');
  const access = tokens.access;
  if (access) headers.set('Authorization', `Bearer ${access}`);

  const res = await fetch(`${BASE}${path}`, { ...init, headers });

  if (res.status === 401 && retry && (await refreshTokens())) {
    return request<T>(path, init, false);
  }

  const text = await res.text();
  const body = text ? safeJson(text) : null;

  if (!res.ok) {
    if (res.status === 401) {
      tokens.clear();
      window.dispatchEvent(new Event('auth:logout'));
    }
    const msg = Array.isArray(body?.message) ? body.message.join(', ') : body?.message;
    throw new ApiError(res.status, msg || `${res.status} ${res.statusText}`, body);
  }
  return body as T;
}

function safeJson(text: string) {
  try { return JSON.parse(text); } catch { return { message: text }; }
}

const enc = encodeURIComponent;

// ---------- Ендпоінти ----------

export const api = {
  loginWithGithub: () => { window.location.href = `${BASE}/auth/github`; },

  async logout() {
    const refreshToken = tokens.refresh;
    tokens.clear();
    if (refreshToken) {
      await fetch(`${BASE}/auth/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      }).catch(() => undefined);
    }
  },

  me: () => request<User>('/users/me'),

  installation: () => request<Installation>('/github/installation'),

  repos: () => request<{ totalCount: number; repositories: Repository[] }>('/github/repositories'),

  pulls: (owner: string, repo: string) =>
    request<{ totalCount: number; pullRequests: PullRequest[] }>(
      `/github/repositories/${enc(owner)}/${enc(repo)}/pulls`,
    ),

  startReview: (owner: string, repo: string, pr: number) =>
    request<Review>(`/ai-review/github/${enc(owner)}/${enc(repo)}/pulls/${pr}`, { method: 'POST' }),

  review: (id: string) => request<Review>(`/ai-review/${enc(id)}`),

  history: (limit = 20, cursor?: string) => {
    const q = new URLSearchParams({ limit: String(limit) });
    if (cursor) q.set('cursor', cursor);
    return request<{ items: ReviewListItem[]; nextCursor: string | null }>(`/ai-review/history?${q}`);
  },
};
