import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { Lock, User, AlertCircle, Loader2, ShieldAlert } from 'lucide-react';
import { authApi, getAuthUser } from '../api/apiClient';

const CARD_BG = '#0a1628';
const BORDER  = '#0f2a45';

export function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Show message if redirected from ProtectedRoute due to insufficient role
  const routeError = (location.state as any)?.error || '';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await authApi.login(username, password);
      // Verify the user is admin before allowing entry
      const user = getAuthUser();
      if (!user?.is_staff) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        setError("Access denied. This dashboard is for admin staff only.");
        setLoading(false);
        return;
      }
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: '#050c1e' }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ background: 'rgba(13,196,224,0.1)', border: '1px solid rgba(13,196,224,0.2)' }}
          >
            <Lock className="w-8 h-8 text-cyan-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">HR Admin Dashboard</h1>
          <p className="text-slate-400 text-sm">Sign in with your admin account</p>
        </div>

        <div className="rounded-2xl p-8 shadow-2xl" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
          <form onSubmit={handleLogin} className="space-y-5">
            {/* Route-state error (non-admin redirect) */}
            {routeError && (
              <div
                className="flex items-start gap-2 p-3 rounded-lg text-sm"
                style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', color: '#f59e0b' }}
              >
                <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
                {routeError}
              </div>
            )}

            {/* API / access error */}
            {error && (
              <div
                className="flex items-center gap-2 p-3 rounded-lg text-sm"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444' }}
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-lg text-slate-200 text-sm focus:outline-none transition-colors"
                  style={{ background: '#071424', border: '1px solid #0f2a45' }}
                  onFocus={e => (e.currentTarget.style.borderColor = 'rgba(13,196,224,0.5)')}
                  onBlur={e => (e.currentTarget.style.borderColor = '#0f2a45')}
                  placeholder="Enter your username"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-lg text-slate-200 text-sm focus:outline-none transition-colors"
                  style={{ background: '#071424', border: '1px solid #0f2a45' }}
                  onFocus={e => (e.currentTarget.style.borderColor = 'rgba(13,196,224,0.5)')}
                  onBlur={e => (e.currentTarget.style.borderColor = '#0f2a45')}
                  placeholder="Enter your password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-lg text-white font-semibold text-sm transition-all hover:opacity-90 flex items-center justify-center gap-2"
              style={{ background: 'linear-gradient(135deg,#06b6d4,#0891b2)' }}
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign In to Admin Panel'}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-slate-600 mt-6">
          HR Administration System · Admin Access Only
        </p>
      </div>
    </div>
  );
}
