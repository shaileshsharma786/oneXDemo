import React, { useEffect, useMemo, useState } from 'react';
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

type RemoteModule = {
  bootstrap?: (props?: Record<string, unknown>) => Promise<void> | void;
  mount: (props?: Record<string, unknown>) => Promise<void> | void;
  unmount: (props?: Record<string, unknown>) => Promise<void> | void;
};

type RemoteLifecycle = {
  bootstrap: (props: Record<string, unknown>) => Promise<void>;
  mount: (props: Record<string, unknown>) => Promise<void>;
  unmount: (props: Record<string, unknown>) => Promise<void>;
};

function loadScriptUrl(url: string) {
  return import(/* @vite-ignore */ url);
}

function ensureGenericMount(): HTMLElement {
  const mount = document.querySelector<HTMLElement>('[data-onex-mfe-mount="true"]');
  if (mount) return mount;

  const mountRegion = document.getElementById('single-spa-mounts') ?? document.body;
  const fallback = document.createElement('div');
  fallback.id = 'onex-mfe-mount';
  fallback.dataset.onexMfeMount = 'true';
  mountRegion.appendChild(fallback);
  return fallback;
}

async function createMfeLifecycle(name: string, entryUrl: string): Promise<RemoteLifecycle> {
  const module = await loadScriptUrl(entryUrl) as RemoteModule;
  if (typeof module.mount !== 'function' || typeof module.unmount !== 'function') {
    throw new Error(`MFE '${name}' must export mount and unmount lifecycle functions`);
  }

  return {
    bootstrap: async (props) => {
      await module.bootstrap?.({ ...props, mfeName: name });
    },
    mount: async (props) => {
      const mountElement = ensureGenericMount();
      await module.mount({
        ...props,
        mfeName: name,
        mountElement,
        mountElementId: mountElement.id,
      });
    },
    unmount: async (props) => {
      await module.unmount({ ...props, mfeName: name });
    },
  };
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
  const runtimeConfig = getRuntimeConfig();
  const apps = runtimeConfig.applications ?? [];
  const [session, setSession] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All applications');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [favorites, setFavorites] = useState(() =>
    new Set(apps.filter((app) => app.favorite).map((app) => app.id)),
  );
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    registerMfes();

    addErrorHandler((error) => {
      console.error('[1X Hub] MFE failed to load or mount:', error);
      document.dispatchEvent(new CustomEvent('onex:mfe-error', {
        detail: error instanceof Error ? error.message : String(error),
      }));
    });

    start({ urlRerouteOnly: true });

    const unsubscribe = subscribeToAuthenticatedUser((profile) => {
      setSession(profile);
      setAuthLoading(false);
    });

    return unsubscribe;
  }, []);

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
  const categories = [
    'All applications',
    'Recently used',
    'Favorites',
    ...Array.from(new Set(apps.map((app) => app.category))).sort(),
  ];

  const filtered = useMemo(() => {
    return apps.filter((app) => {
      const searchMatch = `${app.name} ${app.description}`.toLowerCase().includes(query.toLowerCase());
      let categoryMatch = category === 'All applications';
      if (category === 'Favorites') categoryMatch = favorites.has(app.id);
      if (category === 'Recently used') categoryMatch = Boolean(app.recent);
      if (!['All applications', 'Recently used', 'Favorites'].includes(category)) {
        categoryMatch = app.category === category;
      }
      return searchMatch && categoryMatch;
    });
  }, [apps, query, category, favorites]);

  if (!session && authLoading) return null;
  if (!session) return <Login/>;

  const routeApp = (applicationId: string) => {
    const application = runtimeConfig.applications?.find((app) => app.id === applicationId);
    if (!application) return;

    const registered = getRegisteredApplications(runtimeConfig).find((app) => app.id === applicationId);
    if (!registered) return;

    const route = registered.route?.startsWith('/')
      ? registered.route
      : `/${registered.id}`;

    setPath(route);
    window.requestAnimationFrame(() => navigateToUrl(route));
  };

  const activeMfe = getActiveMfe(path);

  if (activeMfe) return <div className="mfe-shell">
    <header className="topbar"><button className="brand-button" onClick={() => { setPath('/'); window.requestAnimationFrame(() => navigateToUrl('/')); }}><span className="brand-mark">✦</span><strong>One Experience Hub</strong></button><div className="top-actions"><span className="profile-avatar">{session.initials}</span><button className="icon-button" title="Logout" onClick={logout}><Icon name="logout"/></button></div></header>
    <div id="single-spa-mounts">
      <div data-onex-mfe-mount="true" id="onex-mfe-mount" />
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
      <div className="toolbar"><div className="categories">{categories.map((item) => {
        const count = item === 'All applications'
          ? apps.length
          : item === 'Recently used'
            ? apps.filter((app) => app.recent).length
            : item === 'Favorites'
              ? favorites.size
              : apps.filter((app) => app.category === item).length;
        return <button key={item} className={`category ${category === item ? 'active' : ''}`} onClick={() => setCategory(item)}>{item} ({count})</button>;
      })}</div><div className="view-toggle"><button aria-label="Grid view" className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')}><Icon name="grid"/></button><button aria-label="List view" className={view === 'list' ? 'active' : ''} onClick={() => setView('list')}><Icon name="list"/></button></div></div>
      <div className={`app-grid ${view === 'list' ? 'list-view' : ''}`}>
        {filtered.map((app) => <article key={app.id} className="app-card" style={{ '--accent': app.accent } as React.CSSProperties}>
          <button className="card-main" disabled={!runtimeConfig.mfes[app.id]} onClick={() => routeApp(app.id)}>
            <h3>{app.name}</h3><p>{app.description}</p><div className="card-meta"><span>{app.last}</span></div>
          </button>
          <button className={`favorite ${favorites.has(app.id) ? 'selected' : ''}`} aria-label={`${favorites.has(app.id) ? 'Remove from' : 'Add to'} favorites`} onClick={() => setFavorites((current) => { const next = new Set(current); next.has(app.id) ? next.delete(app.id) : next.add(app.id); return next; })}><Icon name="heart" size={18}/></button>
        </article>)}
      </div>
      {filtered.length === 0 && <div className="empty-state"><h3>No applications found</h3><p>Try a different search or category.</p></div>}
    </section>
  </main>;
}

type CatalogApplication = {
  id: string;
  name: string;
  category: string;
  description: string;
  last: string;
  accent: string;
  favorite?: boolean;
  recent?: boolean;
  route?: string;
};

type MfeDefinition = string | {
  entry: string;
  route?: string;
};

type RegisteredApplication = {
  id: string;
  entry: string;
  route?: string;
};

type RuntimeConfig = {
  environment: string;
  mfes: Record<string, MfeDefinition>;
  applications?: CatalogApplication[];
};

declare global {
  interface Window {
    __ONEX_RUNTIME_CONFIG__?: RuntimeConfig;
  }
}

function getRuntimeConfig(): RuntimeConfig {
  return window.__ONEX_RUNTIME_CONFIG__ ?? { environment: 'local', mfes: {} };
}

function getRegisteredApplications(config: RuntimeConfig): RegisteredApplication[] {
  return Object.entries(config.mfes).map(([id, definition]) => {
    const catalogApplication = config.applications?.find((application) => application.id === id);

    if (typeof definition === 'string') {
      return {
        id,
        entry: definition,
        route: catalogApplication?.route,
      };
    }

    return {
      id,
      entry: definition.entry,
      route: definition.route ?? catalogApplication?.route,
    };
  }).filter((application) => Boolean(application.entry));
}

function getActiveMfe(pathname: string): RegisteredApplication | null {
  const config = getRuntimeConfig();
  return getRegisteredApplications(config).find((application) => {
    const route = application.route?.startsWith('/')
      ? application.route
      : `/${application.id}`;
    return pathname === route || pathname.startsWith(`${route}/`);
  }) ?? null;
}

function registerMfes() {
  const config = getRuntimeConfig();

  for (const application of getRegisteredApplications(config)) {
    const route = application.route?.startsWith('/')
      ? application.route
      : `/${application.id}`;

    registerApplication({
      name: application.id,
      app: () => createMfeLifecycle(application.id, application.entry),
      activeWhen: (location) =>
        location.pathname === route || location.pathname.startsWith(`${route}/`),
      customProps: {
        mfeName: application.id,
        route,
        application,
      },
    });
  }
}

createRoot(document.getElementById('root')!).render(<Hub/>);
