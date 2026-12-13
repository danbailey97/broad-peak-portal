import React, { useState, useEffect } from 'react';
import LoginPage from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdminPage from './pages/Admin';
import { setToken, setAdminToken, clearTokens, apiFetch } from './lib/api';
import { LanguageProvider } from './lib/LanguageContext';

export default function App() {
  const [page, setPage] = useState<'login' | 'dashboard' | 'admin'>('login');
  const [session, setSession] = useState<{ domain: string; accountName: string; mustChangePassword?: boolean; userEmail?: string; userName?: string; demo?: boolean } | null>(null);

  useEffect(() => {
    if (window.location.hash === '#admin') setPage('admin');
  }, []);

  function handleLogin(s: { domain: string; accountName: string; token: string; mustChangePassword?: boolean; userEmail?: string; userName?: string }) {
    setToken(s.token);
    setSession({ domain: s.domain, accountName: s.accountName, mustChangePassword: s.mustChangePassword, userEmail: s.userEmail, userName: s.userName });
    setPage('dashboard');
  }

  function handleAdminLogin(token: string) {
    setAdminToken(token);
    setPage('admin');
  }

  async function handleDemo() {
    const r = await apiFetch('/api/admin/demo-session', { method: 'POST' });
    if (!r.ok) { alert('Could not open demo mode. Please sign in to Admin again.'); return; }
    const s = await r.json();
    setToken(s.token);
    setSession({ domain: s.domain, accountName: s.accountName, userEmail: s.userEmail, userName: s.userName, demo: true });
    setPage('dashboard');
    window.scrollTo(0, 0);
  }

  function exitDemo() {
    setToken('');
    setSession(null);
    setPage('admin');
    window.location.hash = '#admin';
  }

  function handleLogout() {
    clearTokens();
    setSession(null);
    setPage('login');
    window.location.hash = '';
  }

  return (
    <LanguageProvider>
      {page === 'admin' && <AdminPage onLogout={handleLogout} onDemo={handleDemo} />}
      {page === 'dashboard' && session && <Dashboard domain={session.domain} mustChangePassword={!!session.mustChangePassword} userEmail={session.userEmail || ''} userName={session.userName || ''} onLogout={session.demo ? exitDemo : handleLogout} onExitDemo={session.demo ? exitDemo : undefined} />}
      {page === 'login' && <LoginPage onLogin={handleLogin} onAdmin={() => { window.location.hash = '#admin'; setPage('admin'); }} />}
    </LanguageProvider>
  );
}
