import { useState } from 'react';
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Database, GitPullRequest, History, Home, Loader2, LogOut, Menu, Settings, X } from 'lucide-react';
import { Avatar, Logo } from './ui';
import { displayName, useAuth } from '../auth/AuthContext';

const nav = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/repositories', label: 'Repositories', icon: Database },
  { to: '/pulls', label: 'Pull Requests', icon: GitPullRequest },
  { to: '/history', label: 'Review History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading, logout } = useAuth();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-bg text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }
  if (!user) return <Navigate to="/" replace state={{ from: location.pathname }} />;

  const name = displayName(user);

  const signOut = async () => {
    await logout();
    navigate('/');
  };

  const sidebar = (
    <aside className="flex h-full w-60 flex-col border-r border-line bg-panel p-4">
      <div className="mb-8 px-2 pt-2">
        <Logo />
      </div>
      <nav className="flex flex-1 flex-col gap-1">
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                isActive ? 'bg-brand-600 text-white shadow-glow' : 'text-slate-400 hover:bg-card hover:text-white'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="relative">
        <button
          onClick={() => setMenu((m) => !m)}
          className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-sm text-slate-300 hover:bg-card"
        >
          <Avatar name={name} src={user.avatarUrl} />
          <span className="flex-1 truncate text-left">{name}</span>
          <ChevronDown className="h-4 w-4" />
        </button>
        {menu && (
          <div className="absolute bottom-12 left-0 w-full rounded-lg border border-line bg-card p-1">
            <button
              onClick={signOut}
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-300 hover:bg-panel"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        )}
      </div>
    </aside>
  );

  return (
    <div className="flex min-h-screen bg-bg">
      <div className="sticky top-0 hidden h-screen lg:block">{sidebar}</div>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="relative h-full">{sidebar}</div>
        </div>
      )}

      <main className="flex-1 min-w-0">
        <div className="flex items-center justify-between border-b border-line p-4 lg:hidden">
          <Logo />
          <button onClick={() => setOpen((o) => !o)} className="btn-ghost">
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
        <div className="mx-auto max-w-6xl p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
