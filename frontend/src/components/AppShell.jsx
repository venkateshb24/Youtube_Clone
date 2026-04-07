import { Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import Sidebar from './Sidebar';
import AuthDialog from './AuthDialog';
import { useAuth } from '../context/AuthContext';

export default function AppShell() {
  const { user, isAuthenticated, logout } = useAuth();
  const [query, setQuery] = useState('');
  const [showAuth, setShowAuth] = useState(false);
  const navigate = useNavigate();

  function submitSearch(event) {
    event.preventDefault();
    if (!query.trim()) {
      return;
    }
    navigate(`/?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <div className="app-shell">
      <div className="app-background" />
      <header className="topbar">
        <button className="brand-mark" onClick={() => navigate('/')} type="button">
          <span className="brand-badge" />
          <div>
            <strong>PulseTube</strong>
            <small>Creator-grade streaming</small>
          </div>
        </button>

        <form className="searchbar" onSubmit={submitSearch}>
          <input
            placeholder="Search videos, channels, playlists"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button className="primary-button" type="submit">
            Search
          </button>
        </form>

        <div className="topbar-pill">
          <strong>Live + Demo</strong>
          <span>Shows backend videos first, then falls back to built-in samples.</span>
        </div>

        <div className="topbar-actions">
          {isAuthenticated ? (
            <>
              <div className="user-chip">
                <strong>{user?.channelName || user?.name}</strong>
                <span>Online</span>
              </div>
              <button className="ghost-button" onClick={() => navigate('/studio')} type="button">
                Upload
              </button>
              <button className="ghost-button" onClick={logout} type="button">
                Logout
              </button>
            </>
          ) : (
            <button className="primary-button" onClick={() => setShowAuth(true)} type="button">
              Sign in
            </button>
          )}
        </div>
      </header>

      <div className="shell-body">
        <Sidebar />
        <main className="content-panel">
          <Outlet />
        </main>
      </div>

      <AuthDialog open={showAuth} onClose={() => setShowAuth(false)} />
    </div>
  );
}
