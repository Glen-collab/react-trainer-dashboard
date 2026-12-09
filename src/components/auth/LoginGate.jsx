import { useState, useEffect } from 'react';

const AUTH_API = 'https://app.bestrongagain.com/api/auth';
const STORAGE_KEY = 'bsa_dashboard_auth';

// The server refuses expired logins and coach logins issued before 2026-12-04
// (no iat). Drop them here so the sign-in screen shows instead of an empty list.
function isUsable(token) {
  try {
    const p = JSON.parse(atob(token.split('.')[1]));
    return !!p.iat && p.exp * 1000 > Date.now();
  } catch { return false; }
}

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      // Check for SSO token from coach platform
      const params = new URLSearchParams(window.location.search);
      const sso = params.get('sso');
      if (sso) {
        const ssoData = JSON.parse(sso);
        if (ssoData.token && ssoData.user) {
          const userData = typeof ssoData.user === 'string' ? JSON.parse(ssoData.user) : ssoData.user;
          const authData = { ...userData, token: ssoData.token };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(authData));
          setUser(authData);
          window.history.replaceState({}, '', window.location.pathname);
          setLoading(false);
          return;
        }
      }
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (isUsable(parsed?.token)) setUser(parsed);
        else localStorage.removeItem(STORAGE_KEY);
      }
    } catch {}
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const res = await fetch(`${AUTH_API}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok || data.error) throw new Error(data.error || 'Login failed');
    if (data.user.role !== 'admin' && data.user.role !== 'coach') {
      throw new Error('Only coaches and admins can access this dashboard.');
    }
    const authData = { ...data.user, token: data.token };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(authData));
    setUser(authData);
    return authData;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  return { user, loading, login, logout };
}

export default function LoginGate({ user, onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onLogin(email, password);
    } catch (err) {
      setError(err.message);
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1d6fe8] to-[#0b3d91] flex items-center justify-center p-5">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
        <div className="text-center mb-6">
          <div className="text-4xl mb-3">&#128202;</div>
          <h1 className="text-2xl font-bold text-gray-900">Trainer Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Log in to manage your clients</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm mb-4 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-base outline-none focus:border-[#1d6fe8] transition mb-4"
            placeholder="your@email.com"
            required
          />

          <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-base outline-none focus:border-[#1d6fe8] transition mb-6"
            placeholder="Your password"
            required
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-gradient-to-r from-[#1d6fe8] to-[#0b3d91] text-white font-semibold rounded-xl text-base cursor-pointer disabled:opacity-50"
          >
            {submitting ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        <p className="text-center text-xs text-gray-400 mt-4">
          Be Strong Again Coach Platform
        </p>
      </div>
    </div>
  );
}
