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

## Run locally

```powershell
npm run dev
```

Open http://localhost:4300. Use Continue with Google in the demo; it is a provider simulation until Firebase credentials are configured.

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

Copy `onex-hub/.env.example` to `onex-hub/.env.local` when Firebase configuration becomes available:

```powershell
Copy-Item onex-hub\.env.example onex-hub\.env.local
```

The demo remains on `VITE_AUTH_PROVIDER=demo` until real Firebase credentials are configured. The example also includes the MFE URLs and all Firebase web-app values.

For GCP and deployment variables, copy the root `.env.example` as a local reference. Never commit populated credentials or service-account keys.

See `FIREBASE_GCP_SETUP.md` for GCP project setup, Firebase Google login, GCS buckets, HTTPS, and GitHub Workload Identity.
