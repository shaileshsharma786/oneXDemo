# One Experience Hub Micro-Frontend PoC

This workspace demonstrates a scalable single-spa architecture for 1X Hub, Associate Communications, and Transaction History.

## Quick start

Requirements: Node.js 24 LTS and npm.

```powershell
npm install
npm run dev
```

Open http://localhost:4300.

## Architecture

- `onex-hub`: GCS-hosted root-config shell, authentication, navigation, profile, app launcher
- `mfe/associate-communications`: independently built and served MFE
- `mfe/transaction-history`: independently built and served MFE
- `onex-hub/src/config/app.json`: application catalog, categories, and local display metadata
- `shared`: contracts and event bus
- `docs`: architecture, setup, authentication, deployment, MFE, and evolution guides

Vite and strict TypeScript are used. single-spa orchestrates dynamic MFE lifecycles. The Hub uses Firebase Authentication for Google sign-in; keep Firebase web configuration in the ignored `onex-hub/.env.local` file. Firebase authentication is not a replacement for server-side authorization. See the authentication and deployment guides before production use.

See `docs/ARCHITECTURE.md` for the full design and `docs/DEVELOPMENT_SETUP.md` for Windows setup.
