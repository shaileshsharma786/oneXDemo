# Development Setup — Windows

## Prerequisites
- Node.js 24 LTS
- npm 11 or the npm version bundled with Node 24
- Git
- VS Code
- Recommended extensions: ESLint, Prettier, TypeScript Nightly, Vitest, Docker, GitHub Actions

## Install

```powershell
cd F:\Projects\new-projects\oneXDemo\oneXApp\oneXDemo
npm install
```

## Configure Firebase

Copy `onex-hub/.env.example` to `onex-hub/.env.local`, then fill in the Firebase Web App values. Enable Google under Firebase Authentication and add `localhost` to the authorized domains. The `.env.local` file is ignored by Git.

```powershell
Copy-Item onex-hub\.env.example onex-hub\.env.local
```

## Run locally

```powershell
npm run dev
```

Open http://localhost:4300 and sign in with Google using the configured Firebase project.

- Hub: http://localhost:4300
- Associate Communications standalone: http://localhost:4311
- Transaction History standalone: http://localhost:4312

## Build

```powershell
npm run build
npm run typecheck
npm test
```

## Environment variables

Vite reads Firebase authentication settings from the Hub's environment file. MFE URLs are configured separately in `onex-hub/public/runtime-config.js`. Never commit populated environment files or service-account keys.

For GCP and deployment variables, use the root `.env.example` as a local reference.

See `FIREBASE_GCP_SETUP.md` for GCP project setup, Firebase Google login, GCS buckets, HTTPS, and GitHub Workload Identity.
