import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import {
  isUsingDefaultCredentials,
  validateCredentials,
} from '../utils/storage';

export default function LoginScreen({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      setShakeKey((k) => k + 1);
      return;
    }

    if (validateCredentials(username, password)) {
      onLogin(username.trim());
    } else {
      setError('Invalid username or password. Please try again.');
      setShakeKey((k) => k + 1);
    }
  };

  const fillDefaults = () => {
    setUsername('admin');
    setPassword('admin123');
    setError('');
  };

  return (
    <div className="relative min-h-screen bg-[#09090B] text-zinc-100 flex items-center justify-center p-4 overflow-hidden">
      {/* Subtle radial ambient lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.18),transparent_55%)]"
      />
      {/* Animated grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 animate-grid-drift bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)]"
      />

      <motion.div
        key={shakeKey}
        initial={{ opacity: 0, y: 12 }}
        animate={
          shakeKey > 0
            ? { opacity: 1, y: 0, x: [0, -10, 10, -7, 7, -3, 3, 0] }
            : { opacity: 1, y: 0 }
        }
        transition={{ duration: shakeKey > 0 ? 0.42 : 0.35, ease: 'easeOut' }}
        className="relative w-full max-w-md"
      >
        <div className="rounded-2xl border border-white/10 bg-zinc-900/60 backdrop-blur-xl shadow-[0_24px_80px_rgba(0,0,0,0.65)] p-7 sm:p-8">
          {/* Header */}
          <div className="flex flex-col items-center text-center mb-7">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500/30 to-violet-500/20 border border-white/15 flex items-center justify-center text-indigo-300 mb-4 shadow-lg shadow-indigo-950/50">
              <Briefcase className="h-5 w-5" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-white">
              OrbitTrack Vault
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Personal Internship &amp; Job Pipeline
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-username"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="w-full rounded-xl border border-white/10 bg-zinc-950/70 pl-9 pr-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-500/20 transition"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-xl border border-white/10 bg-zinc-950/70 pl-9 pr-10 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-500/20 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-zinc-200 transition cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-600 text-white font-medium text-sm py-2.5 px-4 transition shadow-lg shadow-indigo-950/60 cursor-pointer flex items-center justify-center gap-2 border border-indigo-400/20"
            >
              <ShieldCheck className="h-4 w-4" />
              Unlock Workspace
            </button>
          </form>

          {isUsingDefaultCredentials && (
            <div className="mt-6 rounded-xl border border-white/10 bg-zinc-950/60 p-3.5 text-xs text-zinc-400">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 text-zinc-200 font-medium">
                  <Sparkles className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                  <span>Default credentials active</span>
                </div>
                <button
                  type="button"
                  onClick={fillDefaults}
                  className="text-[11px] font-medium text-indigo-400 hover:text-indigo-300 transition cursor-pointer shrink-0"
                >
                  Auto-fill
                </button>
              </div>
              <p className="mt-1.5 leading-relaxed text-zinc-400">
                Using fallback login{' '}
                <code className="text-zinc-200 bg-white/5 border border-white/10 px-1.5 py-0.5 rounded">
                  admin
                </code>{' '}
                /{' '}
                <code className="text-zinc-200 bg-white/5 border border-white/10 px-1.5 py-0.5 rounded">
                  admin123
                </code>
                . Set{' '}
                <code className="text-zinc-300">VITE_APP_USERNAME</code> &amp;{' '}
                <code className="text-zinc-300">VITE_APP_PASSWORD</code> in
                Vercel environment variables.
              </p>
            </div>
          )}
        </div>

        <p className="text-center text-[11px] text-zinc-600 mt-4">
          Obsidian Spatial Glass &bull; Local-first &bull; Zero backend
        </p>
      </motion.div>
    </div>
  );
}
