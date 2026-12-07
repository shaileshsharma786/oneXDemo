# GCP Deployment Guide

## GCS static hosting — 1X Hub and micro frontends

The PoC deploys every browser application to Google Cloud Storage. Cloud Run is not used for Hub or MFE hosting.

1. Create a GCP project and enable Cloud Storage APIs.
2. Create one Hub bucket and one bucket for each MFE, or use environment-prefixed buckets.
3. Build all Vite applications locally or in GitHub Actions.
4. Upload immutable build assets under versioned prefixes.
5. Publish an environment `runtime-config.js` from the Hub that points to the MFE bundle URLs.
6. Publish the Hub as the entry application from the Hub bucket.
7. Configure a public HTTPS endpoint with Cloud CDN and HTTPS Load Balancing or use an approved enterprise static-hosting pattern.
8. Configure CORS so the Hub origin can dynamically import MFE bundles.

## Bucket layout

```text
gs://<hub-bucket>/<environment>/<build-version>/
gs://<ac-bucket>/<environment>/<build-version>/
gs://<th-bucket>/<environment>/<build-version>/
```

Publish the manifest separately with `Cache-Control: no-cache`:

```text
gs://<hub-bucket>/<environment>/runtime-config.js
```

## 1X Hub upload

```powershell
npm run build
$VERSION=(git rev-parse --short HEAD)
gsutil -m rsync -d -r onex-hub/dist "gs://<hub-bucket>/<environment>/$VERSION"
gsutil -m setmeta -h "Cache-Control:no-cache" "gs://<hub-bucket>/<environment>/runtime-config.js"
```

## MFE uploads

```powershell
gsutil -m rsync -d -r associate-communications/dist "gs://<ac-bucket>/<environment>/$VERSION"
gsutil -m rsync -d -r transaction-history/dist "gs://<th-bucket>/<environment>/$VERSION"
```

Use `-d` carefully; independent MFE releases must not remove older immutable versions until rollback is no longer needed.

## Runtime manifest

Update the Hub's manifest to reference the exact immutable MFE version:

```javascript
window.__ONEX_RUNTIME_CONFIG__ = {
  environment: "<environment>",
  mfes: {
    "associate-communications": "https://cdn.example.com/ac/<build-version>/associate-communications.js",
    "transaction-history": "https://cdn.example.com/th/<build-version>/transaction-history.js"
  }
};
```

## IAM

- GitHub uses Workload Identity Federation; do not use long-lived JSON keys.
- Grant the deploy identity only bucket object-admin permissions for the three platform buckets.
- Public bucket roles should apply only to static browser assets, not deployment credentials or source files.

## Environments

| Environment | Hub | MFEs |
|---|---|---|
| Local | localhost:4300 | localhost:4311/4312 |
| Dev | dev GCS prefix | dev GCS prefixes |
| QA | qa GCS prefix | qa GCS prefixes |
| Production | immutable production GCS prefix | immutable production GCS prefixes |

See `FIREBASE_GCP_SETUP.md` for project creation, Firebase Authentication, bucket setup, custom domains, HTTPS, and Workload Identity Federation.
