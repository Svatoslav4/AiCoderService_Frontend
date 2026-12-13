export function timeAgo(date: string | null | undefined) {
  if (!date) return '—';
  const s = Math.max(0, (Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return 'just now';
  const m = s / 60;
  if (m < 60) return `${Math.floor(m)}m ago`;
  const h = m / 60;
  if (h < 24) return `${Math.floor(h)}h ago`;
  const d = h / 24;
  if (d < 30) return `${Math.floor(d)}d ago`;
  const mo = d / 30;
  if (mo < 12) return `${Math.floor(mo)}mo ago`;
  return `${Math.floor(mo / 12)}y ago`;
}

export function scoreLabel(score: number) {
  if (score >= 90) return { label: 'Excellent', tone: 'green' as const };
  if (score >= 80) return { label: 'Good', tone: 'blue' as const };
  return { label: 'Needs Attention', tone: 'orange' as const };
}
