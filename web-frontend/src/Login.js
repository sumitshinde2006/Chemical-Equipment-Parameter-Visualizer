import React, { useState } from 'react';
import { createClient } from './api';

export default function Login({ onLogin }) {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const client = createClient(user, pass);
    try {
      // Test credentials by hitting summary endpoint (auth is required)
      await client.get('/history/');
      localStorage.setItem('cev_user', user);
      localStorage.setItem('cev_pass', pass);
      onLogin({ user, pass });
    } catch (err) {
      setError('Login failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <p className="eyebrow">Welcome back</p>
        <h2>Sign in</h2>
        <form className="form" onSubmit={submit}>
          <label className="field">
            <span>Username</span>
            <input
              autoFocus
              placeholder="admin"
              value={user}
              onChange={(e) => setUser(e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              placeholder="••••••••"
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              required
            />
          </label>
          {error && <div className="alert error">{error}</div>}
          <button className="btn primary" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
          <p className="muted tiny">
            Use the credentials: admin / adminpass
          </p>
        </form>
      </div>
    </div>
  );
}
