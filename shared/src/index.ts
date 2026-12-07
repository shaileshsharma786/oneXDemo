export type UserProfile = {
  id: string;
  name: string;
  email: string;
  initials: string;
};

export type PlatformEventName =
  | 'auth:changed'
  | 'theme:changed'
  | 'mfe:navigate'
  | 'mfe:notification';

export type PlatformEvent = {
  name: PlatformEventName;
  payload?: unknown;
};

class PlatformEventBus {
  private listeners = new Map<PlatformEventName, Set<(payload: unknown) => void>>();

  publish(name: PlatformEventName, payload?: unknown) {
    window.dispatchEvent(new CustomEvent(name, { detail: payload }));
    this.listeners.get(name)?.forEach((listener) => listener(payload));
  }

  subscribe(name: PlatformEventName, listener: (payload: unknown) => void) {
    let set = this.listeners.get(name);
    if (!set) {
      set = new Set();
      this.listeners.set(name, set);
    }
    set.add(listener);
    return () => set?.delete(listener);
  }
}

export const platformEventBus = new PlatformEventBus();

export function navigateTo(path: string) {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
