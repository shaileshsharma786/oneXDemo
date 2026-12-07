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
- `associate-communications`: independently built and served MFE
- `transaction-history`: independently built and served MFE
- `shared`: contracts and event bus
- `docs`: architecture, setup, authentication, deployment, MFE, and evolution guides

Vite and strict TypeScript are used. single-spa orchestrates dynamic MFE lifecycle. The PoC uses a local persisted Google-style login provider that can be replaced with Firebase Authentication and later ForgeRock/OIDC/SAML.

See `docs/ARCHITECTURE.md` for the full design and `docs/DEVELOPMENT_SETUP.md` for Windows setup.
