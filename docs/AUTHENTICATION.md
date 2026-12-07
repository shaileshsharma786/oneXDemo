# Authentication Design

## PoC

The current UI uses an auth provider abstraction with a persistent local session. Replace the demo provider with Firebase Authentication after project configuration.

Required behavior:
- Google login
- Logout
- Browser session persistence
- User profile and initials
- Failure handling and retry

## Provider boundary

Create a `AuthenticationProvider` interface with:

```ts
interface AuthenticationProvider {
  login(): Promise<UserProfile>;
  logout(): Promise<void>;
  getSession(): Promise<UserProfile | null>;
  onSessionChanged(listener: (profile: UserProfile | null) => void): () => void;
}
```

## Enterprise migration

- **ForgeRock OIDC:** keep provider contract unchanged; replace SDK implementation and callback handling.
- **OIDC/SAML:** exchange browser authorization for a server-side session. Never store enterprise access tokens in MFE state.
- **Google/Firebase:** suitable only for the PoC and explicitly not a substitute for enterprise authorization.

Production authorization should be capability-based and enforced by APIs and Apigee. UI visibility is not authorization.

## Static Hosting

The static Hub and MFE assets are hosted in GCS. Firebase is used only as an authentication provider and is not the static hosting boundary unless Firebase Hosting is separately selected later.

See `FIREBASE_GCP_SETUP.md` for GCP project creation, Google login setup, GCS buckets, HTTPS, and GitHub Workload Identity.
