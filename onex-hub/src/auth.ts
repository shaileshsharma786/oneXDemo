import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import type { UserProfile } from '@onex/shared';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

export const authProvider = import.meta.env.VITE_AUTH_PROVIDER || 'demo';

export const firebaseConfigured = authProvider === 'firebase' && Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId && firebaseConfig.appId,
);

let auth: Auth | null = null;

function userProfile(user: User): UserProfile {
  const name = user.displayName?.trim() || user.email?.split('@')[0] || 'Google user';
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'GU';

  return {
    id: user.uid,
    name,
    email: user.email || '',
    initials,
  };
}

export function getFirebaseAuth(): Auth | null {
  if (!firebaseConfigured) return null;
  if (auth) return auth;
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  auth = getAuth(app);
  return auth;
}

export function subscribeToAuthenticatedUser(listener: (profile: UserProfile | null) => void) {
  const firebaseAuth = getFirebaseAuth();
  if (!firebaseAuth) {
    listener(null);
    return () => undefined;
  }

  return onAuthStateChanged(firebaseAuth, (user) => listener(user ? userProfile(user) : null));
}

export async function loginWithGoogle(): Promise<UserProfile> {
  const firebaseAuth = getFirebaseAuth();
  if (!firebaseAuth) {
    throw new Error('Firebase Google Authentication is not configured. Add the VITE_FIREBASE_* values and set VITE_AUTH_PROVIDER=firebase.');
  }

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(firebaseAuth, provider);
  return userProfile(result.user);
}

export async function logoutFromGoogle(): Promise<void> {
  const firebaseAuth = getFirebaseAuth();
  if (firebaseAuth) await signOut(firebaseAuth);
}
