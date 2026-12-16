# Authentication Design

## Current implementation

The Hub uses Firebase Authentication with Google's popup sign-in flow. The provider implementation is in `onex-hub/src/auth.ts`; its Firebase web-app configuration is read from `VITE_FIREBASE_*` variables in `onex-hub/.env.local`. Start from `onex-hub/.env.example`, enable Google as a Firebase sign-in provider, and authorize local and deployed Hub domains.

Firebase manages browser authentication state. The Hub maps the Firebase user to a minimal display profile; it does not use this profile as authorization for protected APIs.

## Production authorization

- Enforce authorization in backend APIs and the approved gateway. UI visibility and Firebase client state are not authorization controls.
- Validate Firebase ID tokens server-side if Firebase remains the chosen identity provider.
- Do not store enterprise access tokens in Hub or MFE state.
- Apply environment-specific Firebase projects, authorized domains, API policies, and secrets management before deployment.

## Provider evolution

Keep identity-specific SDK usage behind the Hub's authentication module. A future enterprise integration can replace the Firebase implementation with ForgeRock OIDC, another OIDC provider, or SAML-backed server sessions without changing MFE authorization boundaries.

## Enterprise migration

- **ForgeRock OIDC:** keep provider contract unchanged; replace SDK implementation and callback handling.
- **OIDC/SAML:** exchange browser authorization for a server-side session. Never store enterprise access tokens in MFE state.
- **Google/Firebase:** suitable only for the PoC and explicitly not a substitute for enterprise authorization.

Production authorization should be capability-based and enforced by APIs and Apigee. UI visibility is not authorization.

## Static hosting

The static Hub and MFE assets are hosted in GCS. Firebase is used only as an authentication provider and is not the static hosting boundary unless Firebase Hosting is separately selected later.

See `FIREBASE_GCP_SETUP.md` for GCP project creation, Google login setup, GCS buckets, HTTPS, and GitHub Workload Identity.
