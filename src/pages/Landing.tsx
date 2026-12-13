import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Rocket, ShieldCheck, Zap } from 'lucide-react';
import { GeminiBadge, GithubIcon, Logo } from '../components/ui';
import { api } from '../data/api';
import { useAuth } from '../auth/AuthContext';

const codeLines = [
  ['text-brand-400', 'async', 'text-sky-400', ' reviewPullRequest', 'text-slate-300', '(pr) {'],
  ['text-slate-500', '  // fetch diff from GitHub', '', '', '', ''],
  ['text-brand-400', '  const', 'text-slate-300', ' diff = ', 'text-sky-400', 'await octokit.pulls.get(pr);'],
  ['text-brand-400', '  const', 'text-slate-300', ' review = ', 'text-sky-400', 'await gemini.analyze(diff);'],
  ['text-brand-400', '  return', 'text-emerald-400', ' review.score', 'text-slate-300', '; // 92/100'],
  ['text-slate-300', '}', '', '', '', ''],
];

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const login = () => (user ? navigate('/dashboard') : api.loginWithGithub());
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="relative min-h-screen overflow-hidden bg-bg">
      {/* фонове сяйво */}
      <div className="pointer-events-none absolute -right-40 top-10 h-[600px] w-[900px] rounded-full bg-brand-600/30 blur-[140px]" />
      <div className="pointer-events-none absolute right-0 top-1/3 h-[300px] w-[700px] rotate-[-12deg] bg-gradient-to-r from-transparent via-fuchsia-500/30 to-blue-500/30 blur-3xl" />

      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Logo size="lg" />
        <nav className="hidden gap-10 text-sm text-slate-300 md:flex">
          <a href="#features" className="hover:text-white">Features</a>
          <a href="#how" className="hover:text-white">How it works</a>
          <a href="#about" className="hover:text-white">About</a>
        </nav>
        <a href="https://github.com" target="_blank" rel="noreferrer" className="text-slate-300 hover:text-white">
          <GithubIcon className="h-6 w-6" />
        </a>
      </header>

      <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-6 pb-16 pt-10 lg:grid-cols-2 lg:pt-20">
        <div>
          <h1 className="text-5xl font-extrabold leading-tight text-white md:text-6xl">
            AI-Powered
            <br />
            Code <span className="bg-gradient-to-r from-brand-400 to-fuchsia-400 bg-clip-text text-transparent">Review</span>
            <br />
            for GitHub
          </h1>
          <p className="mt-6 max-w-md text-lg text-slate-300">
            Get instant AI analysis of your Pull Requests with Google Gemini. Improve code quality, find issues, and get
            actionable recommendations.
          </p>
          <button onClick={login} className="btn-primary mt-8 px-6 py-3 text-base">
            <GithubIcon className="h-5 w-5" /> Continue with GitHub <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="relative">
          <div className="card mx-auto max-w-lg rotate-[-4deg] p-5 shadow-glow [transform:perspective(1200px)_rotateY(-14deg)_rotateX(6deg)]">
            <div className="mb-4 flex gap-1.5">
              <span className="h-3 w-3 rounded-full bg-red-500/80" />
              <span className="h-3 w-3 rounded-full bg-amber-500/80" />
              <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
            </div>
            <pre className="space-y-1.5 font-mono text-[13px]">
              {codeLines.map((l, i) => (
                <div key={i} className="flex gap-4">
                  <span className="w-4 text-right text-slate-600">{i + 1}</span>
                  <span>
                    <span className={l[0]}>{l[1]}</span>
                    <span className={l[2]}>{l[3]}</span>
                    <span className={l[4]}>{l[5]}</span>
                  </span>
                </div>
              ))}
            </pre>
          </div>
          <div className="absolute -bottom-6 right-0 md:right-6">
            <GeminiBadge />
          </div>
        </div>
      </section>

      <section id="features" className="relative z-10 mx-auto flex max-w-4xl flex-wrap justify-center gap-10 px-6 pb-16 text-sm text-slate-300">
        <span className="flex items-center gap-2"><Zap className="h-4 w-4 text-brand-400" /> Instant Analysis</span>
        <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-brand-400" /> Better Code Quality</span>
        <span className="flex items-center gap-2"><Rocket className="h-4 w-4 text-brand-400" /> Developer Friendly</span>
      </section>
    </div>
  );
}
