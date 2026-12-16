import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { registerApplication, start, navigateToUrl, addErrorHandler } from 'single-spa';
import type { UserProfile } from '@onex/shared';
import appCatalog from './config/app.json';
import {
  authProvider,
  firebaseConfigured,
  loginWithGoogle,
  logoutFromGoogle,
  subscribeToAuthenticatedUser,
} from './auth';
import { appActivity, currentRoute, isAppRoute, resolveRouteMode, routeUrl, type RouteMode } from './routing';
import './styles.css';

const routeMode = resolveRouteMode(window.__ONEX_RUNTIME_CONFIG__?.routeMode, window.location);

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
      activeWhen: appActivity(name, routeMode)
    });
  }
}

function goTo(route: string) {
  navigateToUrl(routeUrl(routeMode, route));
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
  const { applications: apps, categories: appCategories, recentApplicationIds } = appCatalog;
  const [session, setSession] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(appCategories[0].id);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [favorites, setFavorites] = useState(new Set(apps.filter((app) => app.favorite).map((app) => app.id)));
  const [path, setPath] = useState(() => currentRoute(routeMode, window.location));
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
    const update = () => setPath(currentRoute(routeMode, window.location));
    window.addEventListener('popstate', update);
    window.addEventListener('hashchange', update);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener('hashchange', update);
    };
  }, []);

  useEffect(() => {
    localStorage.removeItem('onex-demo-session');
  }, []);

  const logout = async () => {
    await logoutFromGoogle();
  };
  const filtered = useMemo(() => apps.filter((app) => {
    const searchMatch = `${app.name} ${app.description}`.toLowerCase().includes(query.toLowerCase());
    const selectedCategory = appCategories.find((item) => item.id === category);
    let categoryMatch = selectedCategory?.filter === 'all';
    if (selectedCategory?.filter === 'favorites') categoryMatch = favorites.has(app.id);
    if (selectedCategory?.filter === 'recent') categoryMatch = recentApplicationIds.includes(app.id);
    if (selectedCategory?.filter === 'category') categoryMatch = app.category === selectedCategory.id;
    return searchMatch && categoryMatch;
  }), [apps, appCategories, recentApplicationIds, query, category, favorites]);

  if (!session && authLoading) return null;
  if (!session) return <Login/>;

  const routeApp = (id: string) => {
    if (window.__ONEX_RUNTIME_CONFIG__?.mfes[id]) {
      setPath(`/${id}`);
      window.requestAnimationFrame(() => goTo(`/${id}`));
    }
  };

  const availableMfes = window.__ONEX_RUNTIME_CONFIG__?.mfes ?? {};
  const activeMfe = Object.keys(availableMfes).find((id) => isAppRoute(path, id));

  if (activeMfe) return <div className="mfe-shell">
    <header className="topbar"><button className="brand-button" onClick={() => { setPath('/'); window.requestAnimationFrame(() => goTo('/')); }}><span className="brand-mark">✦</span><strong>One Experience Hub</strong></button><div className="top-actions"><span className="profile-avatar">{session.initials}</span><button className="icon-button" title="Logout" onClick={logout}><Icon name="logout"/></button></div></header>
    <div id="single-spa-mounts">
      <div id={activeMfe} />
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
      <div className="toolbar"><div className="categories">{appCategories.map((item) => {
        const count = item.filter === 'all'
          ? apps.length
          : item.filter === 'recent'
            ? recentApplicationIds.length
            : item.filter === 'favorites'
              ? favorites.size
              : apps.filter((app) => app.category === item.id).length;
        return <button key={item.id} className={`category ${category === item.id ? 'active' : ''}`} onClick={() => setCategory(item.id)}>{item.label} ({count})</button>;
      })}</div><div className="view-toggle"><button aria-label="Grid view" className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')}><Icon name="grid"/></button><button aria-label="List view" className={view === 'list' ? 'active' : ''} onClick={() => setView('list')}><Icon name="list"/></button></div></div>
      <div className={`app-grid ${view === 'list' ? 'list-view' : ''}`}>
        {filtered.map((app) => <article key={app.id} className="app-card" style={{ '--accent': app.accent } as React.CSSProperties}>
          <button className="card-main" disabled={!availableMfes[app.id]} onClick={() => routeApp(app.id)}>
            <h3>{app.name}</h3><p>{app.description}</p><div className="card-meta"><span>{app.lastOpened}</span></div>
          </button>
          <button className={`favorite ${favorites.has(app.id) ? 'selected' : ''}`} aria-label={`${favorites.has(app.id) ? 'Remove from' : 'Add to'} favorites`} onClick={() => setFavorites((current) => { const next = new Set(current); next.has(app.id) ? next.delete(app.id) : next.add(app.id); return next; })}><Icon name="heart" size={18}/></button>
        </article>)}
      </div>
      {filtered.length === 0 && <div className="empty-state"><h3>No applications found</h3><p>Try a different search or category.</p></div>}
    </section>
  </main>;
}

type RuntimeConfig = {
  environment: string;
  /** `path` needs a host that rewrites app paths to index.html; `hash` works on any static host. */
  routeMode?: RouteMode;
  mfes: Record<string, string>;
};
declare global {
  interface Window {
    __ONEX_RUNTIME_CONFIG__?: RuntimeConfig;
  }
}

createRoot(document.getElementById('root')!).render(<Hub/>);
