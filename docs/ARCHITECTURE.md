# One Experience Hub Architecture

## Target topology

```mermaid
flowchart TD
  U[Colleague Browser] --> H[1X Hub / single-spa Root Config]
  H -->|Google/Firebase SDK| I[Identity Provider]
  H -->|Dynamic manifest import| AC[Associate Communications MFE]
  H -->|Dynamic manifest import| TH[Transaction History MFE]
  AC -->|API through approved gateway| AG[Apigee]
  TH -->|API through approved gateway| AG
  AG --> BE[Enterprise APIs]

  subgraph GCS[Google Cloud Storage]
    H
    AC
    TH
  end
```

## Technology decisions
- **Build:** Vite for all projects. It provides fast development and independently deployable ES bundle entries.
- **Language:** TypeScript with strict project checks.
- **Orchestration:** single-spa root-config registrations and lifecycle contracts.
- **State:** Context API for shell/MFE UI state; a typed event bus for cross-MFE communication. Add Zustand only for non-identity complex local state. Use Redux Toolkit only where a team introduces durable workflow state.
- **Authentication:** provider adapter interface with Firebase SDK for the PoC and replaceable ForgeRock/OIDC/SAML adapters later.
- **Styling:** CSS custom properties now; migrate tokens and components to `@thread/tokens`, `@thread/styles`, and `@thread/react` without changing MFE ownership.

## Repository boundaries

| Package | Responsibility |
|---|---|
| `onex-hub` | Navigation shell, auth, runtime manifest, profile, application registry |
| `mfe/associate-communications` | Independent communications MFE and deployment |
| `mfe/transaction-history` | Independent transaction MFE and deployment |
| `shared` | Cross-project contracts, event bus, auth identity types |
| `docs` | Architecture and operations documentation |

The Hub's application catalog and category definitions are maintained in `onex-hub/src/config/app.json` and imported by the Hub shell.

## Runtime manifest

The Hub reads `public/runtime-config.js` today. Production deployment replaces it with a resolver endpoint or an environment-generated manifest:

```json
{
  "associate-communications": "https://mfe.example.com/ac/associate-communications.js",
  "transaction-history": "https://mfe.example.com/th/transaction-history.js"
}
```
