import React, { useState } from 'react';
import Login from './Login';
import Upload from './Upload';
import Dashboard from './Dashboard';
import './styles.css';

export default function App() {
  const [auth, setAuth] = useState(() => {
    const user = localStorage.getItem('cev_user');
    const pass = localStorage.getItem('cev_pass');
    return user && pass ? { user, pass } : null;
  });
  const [refreshToken, setRefreshToken] = useState(0);

  const handleLogin = (creds) => {
    setAuth(creds);
  };

  const handleLogout = () => {
    localStorage.removeItem('cev_user');
    localStorage.removeItem('cev_pass');
    setAuth(null);
  };

  const triggerRefresh = () =>
    setRefreshToken((n) => n + 1);

  if (!auth) return <Login onLogin={handleLogin} />;

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Chemical Equipment</p>
          <h1>Parameter Visualizer</h1>
        </div>
        <div className="header-actions">
          <span className="chip">
            Signed in as <strong>{auth.user}</strong>
          </span>
          <button className="btn ghost" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="layout-grid">
        <section className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Step 1</p>
              <h2>Upload CSV</h2>
              <p className="muted">
                Upload equipment CSV to refresh stats and charts.
              </p>
            </div>
          </div>
          <Upload auth={auth} onUploaded={triggerRefresh} />
        </section>

        <section className="panel stretch">
          <Dashboard auth={auth} refreshToken={refreshToken} />
        </section>
      </main>
    </div>
  );
}
