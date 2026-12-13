import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { tokens } from '../data/api';
import { useAuth } from '../auth/AuthContext';

// Бекенд після GitHub OAuth редіректить на /auth/callback#accessToken=...&refreshToken=...
export default function AuthCallback() {
  const navigate = useNavigate();
  const { reload } = useAuth();
  const [error, setError] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return; // StrictMode викликає ефект двічі
    done.current = true;
    const params = new URLSearchParams(window.location.hash.slice(1));
    const accessToken = params.get('accessToken');
    const refreshToken = params.get('refreshToken');
    // прибираємо токени з адресного рядка
    window.history.replaceState(null, '', window.location.pathname);

    if (!accessToken || !refreshToken) {
      setError(true);
      return;
    }
    tokens.save({ accessToken, refreshToken });
    reload().then(() => navigate('/dashboard', { replace: true }));
  }, [navigate, reload]);

  return (
    <div className="grid min-h-screen place-items-center bg-bg text-slate-300">
      {error ? (
        <div className="text-center">
          <p className="mb-4">GitHub login failed.</p>
          <Link to="/" className="btn-primary">Back to home</Link>
        </div>
      ) : (
        <div className="flex items-center gap-2"><Loader2 className="h-5 w-5 animate-spin" /> Signing you in…</div>
      )}
    </div>
  );
}
