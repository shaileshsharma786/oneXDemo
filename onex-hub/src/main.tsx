import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { registerApplication, start, navigateToUrl, addErrorHandler } from 'single-spa';
import type { UserProfile } from '@onex/shared';
import {
  authProvider,
  firebaseConfigured,
  loginWithGoogle,
  logoutFromGoogle,
  subscribeToAuthenticatedUser,
} from './auth';
import './styles.css';

const apps = [
  { id: 'associate-communications', name: 'Associate Communications', category: 'Communications', description: 'Find associate announcements, policies, and operational communications.', last: 'Last opened: Yesterday', color: 'blue', accent: '#1477c5', favorite: false },
  { id: 'finish-line', name: 'Finish Line', category: 'Operations', description: 'Complete operational tasks and finish-line workflows.', last: 'Last opened: Oct 10, 2026', color: 'orange', accent: '#c45324', favorite: false },
  { id: 'point-of-sale', name: 'POS', category: 'Operations', description: 'Support register and point-of-sale associate tools.', last: 'Last opened: —', color: 'gray', accent: '#9a9aa0', favorite: false },
  { id: 'transaction-history', name: 'Transaction History', category: 'Transactions', description: 'Search transactions, review details, and print receipts.', last: 'Last opened: Today 5:20 PM', color: 'pink', accent: '#c60065', favorite: true },
  { id: 'title-a', name: 'Title', category: 'Category 1', description: 'Short description can be added here for each application.', last: 'Last opened: Yesterday', color: 'purple', accent: '#6f42c1', favorite: false },
  { id: 'title-b', name: 'Title', category: 'Category 1', description: 'Short description can be added here for each application.', last: 'Last opened: Oct 4, 2026', color: 'blue', accent: '#1477c5', favorite: false },
  { id: 'title-c', name: 'Title', category: 'Category 2', description: 'Short description can be added here for each application.', last: 'Last opened: Nov 2, 2026', color: 'green', accent: '#28894d', favorite: false }
];

function loadScriptUrl(url: string) {
  return import(/* @vite-ignore */ url);
}

function registerMfes() {
  const config = window.__ONEX_RUNTIME_CONFIG__;
  if (!config) return;

  for (const [name, url] of Object.entries(config.mfes)) {
    registerApplication({
      name,
      app: () => loadScriptUrl(url),
      activeWhen: (location) => location.pathname.startsWith(`/${name}`)
    });
  }
}

function Icon({ name, size = 20 }: { name: 'search' | 'grid' | 'list' | 'heart' | 'logout' | 'apps'; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    search: <><circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/></>,
    grid: <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>,
    list: <><path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M14 3h7v18h-7"/></>,
    apps: <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function Login() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function login() {
    setError(undefined);
    setBusy(true);
    try {
      await loginWithGoogle();
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Google sign-in could not be completed.');
    } finally {
      setBusy(false);
    }
  }

  return <div className="login-screen">
    <div className="login-card">
      <div className="brand"><span className="brand-mark">✦</span><strong>One Experience Hub</strong></div>
      <h1>Welcome</h1>
      <p>Sign in with your Google account to continue.</p>
      <button className="google-button" disabled={busy} onClick={login}>
        <span className="google-g">G</span>{busy ? 'Signing in…' : 'Continue with Google'}
      </button>
      {!firebaseConfigured && (
        <small className="auth-error">
          Firebase Google Authentication is not configured. Set `VITE_AUTH_PROVIDER=firebase` and the `VITE_FIREBASE_*` values.
        </small>
      )}
      {firebaseConfigured && <small>Authenticated session · {authProvider}</small>}
      {error && <p className="auth-error" role="alert">{error}</p>}
    </div>
  </div>;
}

function Hub() {
  const [session, setSession] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All applications');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [favorites, setFavorites] = useState(new Set(['transaction-history']));
  const [path, setPath] = useState(window.location.pathname);
  const singleSpaStarted = useRef(false);

  useEffect(() => {
    registerMfes();

    addErrorHandler((error) => {
      console.error('[1X Hub] MFE failed to load or mount:', error);
      document.dispatchEvent(new CustomEvent('onex:mfe-error', {
        detail: error instanceof Error ? error.message : String(error),
      }));
    });

    const unsubscribe = subscribeToAuthenticatedUser((profile) => {
      setSession(profile);
      setAuthLoading(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (authLoading || !session || singleSpaStarted.current) return;
    start({ urlRerouteOnly: true });
    singleSpaStarted.current = true;
  }, [authLoading, session]);

  useEffect(() => {
    const update = () => setPath(window.location.pathname);
    window.addEventListener('popstate', update); return () => window.removeEventListener('popstate', update);
  }, []);

  useEffect(() => {
    localStorage.removeItem('onex-demo-session');
  }, []);

  const logout = async () => {
    await logoutFromGoogle();
  };
  const categories = ['All applications', 'Recently used', 'Favorites', 'Category 1', 'Category 2', 'Category 3', 'Category 4', 'Category 5', 'Category 6'];

  const filtered = useMemo(() => apps.filter((app) => {
    const searchMatch = `${app.name} ${app.description}`.toLowerCase().includes(query.toLowerCase());
    let categoryMatch = category === 'All applications';
    if (category === 'Favorites') categoryMatch = favorites.has(app.id);
    if (category === 'Recently used') categoryMatch = ['associate-communications', 'transaction-history', 'finish-line'].includes(app.id);
    if (category.startsWith('Category')) categoryMatch = app.category === category;
    return searchMatch && categoryMatch;
  }), [query, category, favorites]);

  if (!session && authLoading) return null;
  if (!session) return <Login/>;

  const routeApp = (id: string) => {
    if (id === 'associate-communications' || id === 'transaction-history') {
      setPath(`/${id}`);
      window.requestAnimationFrame(() => navigateToUrl(`/${id}`));
    }
  };

  const isMfe = path.startsWith('/associate-communications') || path.startsWith('/transaction-history');

  if (isMfe) return <div className="mfe-shell">
    <header className="topbar"><button className="brand-button" onClick={() => { setPath('/'); window.requestAnimationFrame(() => navigateToUrl('/')); }}><span className="brand-mark">✦</span><strong>One Experience Hub</strong></button><div className="top-actions"><span className="profile-avatar">{session.initials}</span><button className="icon-button" title="Logout" onClick={logout}><Icon name="logout"/></button></div></header>
    <div id="single-spa-mounts">
      {path.startsWith('/associate-communications') && <div id="associate-communications" />}
      {path.startsWith('/transaction-history') && <div id="transaction-history" />}
    </div>
  </div>;

  return <main className="hub">
    <header className="topbar"><button className="brand-button"><span className="brand-mark">✦</span><strong>One Experience Hub</strong></button><div className="top-actions"><span className="profile-avatar">{session.initials}</span><button className="icon-button" title="Logout" onClick={logout}><Icon name="logout"/></button></div></header>
    <section className="welcome">
      <div><p className="eyebrow">Welcome, {session.name}</p><h1>What would you like to work on today?</h1><p className="subtitle">Search across applications, tools, and resources.</p></div>
      <form className="search" onSubmit={(event) => event.preventDefault()}><Icon name="search"/><input aria-label="Find your application" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find your application"/><button type="submit">Go</button></form>
    </section>
    <section className="applications">
      <h2>Applications</h2>
      <div className="toolbar"><div className="categories">{categories.map((item) => <button key={item} className={`category ${category === item ? 'active' : ''}`} onClick={() => setCategory(item)}>{item}{item === 'All applications' ? ` (${apps.length})` : item === 'Recently used' ? ' (3)' : item === 'Favorites' ? ` (${favorites.size})` : item.startsWith('Category') ? ' (1)' : ''}</button>)}</div><div className="view-toggle"><button aria-label="Grid view" className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')}><Icon name="grid"/></button><button aria-label="List view" className={view === 'list' ? 'active' : ''} onClick={() => setView('list')}><Icon name="list"/></button></div></div>
      <div className={`app-grid ${view === 'list' ? 'list-view' : ''}`}>
        {filtered.map((app) => <article key={app.id} className="app-card" style={{ '--accent': app.accent } as React.CSSProperties}>
          <button className="card-main" disabled={app.id !== 'associate-communications' && app.id !== 'transaction-history'} onClick={() => routeApp(app.id)}>
            <h3>{app.name}</h3><p>{app.description}</p><div className="card-meta"><span>{app.last}</span></div>
          </button>
          <button className={`favorite ${favorites.has(app.id) ? 'selected' : ''}`} aria-label={`${favorites.has(app.id) ? 'Remove from' : 'Add to'} favorites`} onClick={() => setFavorites((current) => { const next = new Set(current); next.has(app.id) ? next.delete(app.id) : next.add(app.id); return next; })}><Icon name="heart" size={18}/></button>
        </article>)}
      </div>
      {filtered.length === 0 && <div className="empty-state"><h3>No applications found</h3><p>Try a different search or category.</p></div>}
    </section>
  </main>;
}

type RuntimeConfig = { environment: string; mfes: Record<string, string> };
declare global {
  interface Window {
    __ONEX_RUNTIME_CONFIG__?: RuntimeConfig;
  }
}

createRoot(document.getElementById('root')!).render(<Hub/>);
