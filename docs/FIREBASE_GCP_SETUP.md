# Firebase and Google Cloud Setup

This guide prepares a personal GCP project for static 1X Hub and MFE hosting. It does not enable Firebase authentication in the PoC until values are configured.

## 1. Create a GCP project

1. Open https://console.cloud.google.com/
2. Create or select a project.
3. Record:
   - Project ID
   - Project number
   - Preferred region, for example `us-central1`
4. Link an account or billing account to the project.

Use a separate GCP project for dev and QA where practical. Production should use a separately governed project in an enterprise environment.

## 2. Enable required APIs

In **APIs & Services > Library**, enable:

- Cloud Storage JSON API
- Cloud Resource Manager API
- IAM Service Account Credentials API
- Firebase Management API
- Identity Toolkit API
- Secure Token API
- (Later) Artifact Registry API if CI also publishes containers

## 3. Register Firebase

1. Open https://console.firebase.google.com/
2. Add or select the GCP project.
3. Open **Project settings > General**.
4. Add a Web app named `1x-hub-poc`.
5. Register the app and copy the Firebase web configuration.
6. Copy these values into `onex-hub/.env.local`:

```text
VITE_FIREBASE_API_KEY=<apiKey>
VITE_FIREBASE_AUTH_DOMAIN=<authDomain>
VITE_FIREBASE_PROJECT_ID=<projectId>
VITE_FIREBASE_STORAGE_BUCKET=<storageBucket>
VITE_FIREBASE_MESSAGING_SENDER_ID=<messagingSenderId>
VITE_FIREBASE_APP_ID=<appId>
VITE_FIREBASE_MEASUREMENT_ID=<measurementId>
VITE_AUTH_PROVIDER=firebase
```

Do not commit `.env.local`. `.env.example` contains blank placeholders only.

## 4. Configure Google login

1. In Firebase, open **Authentication > Get started**.
2. Open **Sign-in method**.
3. Enable **Google**.
4. Set the support email.
5. For local development, add `localhost` and `127.0.0.1` to authorized domains if Google sign-in is used through Firebase Hosting or local popups.
6. Add every deployed Hub origin to **Authentication > Settings > Authorized domains**.
7. Configure OAuth consent if prompted in Google Cloud Console.

Firebase web API keys identify the project and are not secret passwords. Security still requires authenticated-user rules and backend authorization.

## 5. Create static storage buckets

Create separate buckets or one versioned bucket. Separate buckets are clearer for independent MFE ownership.

Recommended:

```text
<project>-onex-hub-<environment>
<project>-associate-communications-<environment>
<project>-transaction-history-<environment>
```

PowerShell using Google Cloud CLI:

```powershell
gcloud auth login
gcloud config set project <PROJECT_ID>

$REGION="us-central1"
$ENV="dev"

$HUB_BUCKET="<PROJECT_ID>-onex-hub-$ENV"
$AC_BUCKET="<PROJECT_ID>-associate-communications-$ENV"
$TH_BUCKET="<PROJECT_ID>-transaction-history-$ENV"

foreach ($bucket in @($HUB_BUCKET, $AC_BUCKET, $TH_BUCKET)) {
  gsutil mb -l $REGION "gs://$bucket"
}
```

For production static hosting, place public storage behind Cloud CDN and an HTTPS Load Balancer, or use a separately approved static-site delivery mechanism. For the PoC, direct GCS static access can be used only if it meets the demonstration requirements and correct SPA/CORS behavior.

## 6. Bucket organization

Hub:

```text
gs://<hub-bucket>/<environment>/index.html
gs://<hub-bucket>/<environment>/runtime-config.js
gs://<hub-bucket>/<environment>/assets/... 
```

MFEs:

```text
gs://<ac-bucket>/v1/<build-version>/associate-communications.js
gs://<th-bucket>/v1/<build-version>/transaction-history.js
```

Prefer immutable build prefixes and update `runtime-config.js` only after successful upload.

## 7. Public access and IAM

For public demonstration assets:

- Grant the public principal only read access to the Hub and MFE objects.
- Do not grant public access to source repositories or deployment configuration.
- Block public access only if all traffic is routed through an HTTPS Load Balancer with authorized identity.
- The 1X Hub and each MFE should share the correct CORS policy with the Hub origin.

Example CORS file:

```json
[
  {
    "origin": ["https://hub.example.com", "http://localhost:4300"],
    "method": ["GET", "HEAD"],
    "responseHeader": ["Content-Type", "Cache-Control"],
    "maxAgeSeconds": 3600
  }
]
```

Apply:

```powershell
gsutil cors set cors.json "gs://$AC_BUCKET"
gsutil cors set cors.json "gs://$TH_BUCKET"
```

## 8. GitHub Actions deployment without keys

1. Create a service account, for example `github-onex-deployer`.
2. Grant only deployment-required roles:
   - `roles/storage.objectAdmin` on Hub/MFE buckets
   - `roles/iam.serviceAccountTokenCreator` if required for Workload Identity
3. Open GitHub repository **Settings > Secrets and variables > Actions**.
4. Configure Workload Identity Federation in GCP:
   - Create a Workload Identity Pool.
   - Add a GitHub OpenID Connect provider.
   - Restrict subject by repository, for example `repo:<owner>/<repo>:ref:refs/heads/main`.
   - Bind the GitHub principal to the deployment service account.
5. Store:
   - `GCP_WORKLOAD_IDENTITY_PROVIDER`
   - `GCP_SERVICE_ACCOUNT`
6. Store these variables:
   - `GCP_PROJECT_ID`
   - `GCP_REGION`
   - `GCP_HUB_BUCKET`
   - `GCP_AC_BUCKET`
   - `GCP_TH_BUCKET`

Do not commit service-account JSON keys.

## 9. Deployment commands

Build:

```powershell
npm install
npm run build
```

Upload:

```powershell
$VERSION=(git rev-parse --short HEAD)

gsutil -m rsync -d -r onex-hub/dist "gs://$HUB_BUCKET/dev/$VERSION"
gsutil -m rsync -d -r mfe/associate-communications/dist "gs://$AC_BUCKET/dev/$VERSION"
gsutil -m rsync -d -r mfe/transaction-history/dist "gs://$TH_BUCKET/dev/$VERSION"

# Publish runtime manifest and no-cache index separately.
```

Set caching:

```powershell
gsutil -m setmeta -h "Cache-Control:public, max-age=31536000, immutable" "gs://$HUB_BUCKET/dev/$VERSION/assets/**"
gsutil -m setmeta -h "Cache-Control:no-cache" "gs://$HUB_BUCKET/dev/$VERSION/index.html"
gsutil -m setmeta -h "Cache-Control:no-cache" "gs://$HUB_BUCKET/dev/$VERSION/runtime-config.js"
```

## 10. Domain and HTTPS

For client deployment:

1. Reserve or configure the enterprise/custom domain in DNS.
2. Create a global external HTTPS Load Balancer.
3. Use GCS backend buckets for Hub and MFE origins.
4. Configure URL map routes or subdomains:
   - `/` -> Hub bucket
   - `/mfes/associate-communications/*` -> AC bucket
   - `/mfes/transaction-history/*` -> TH bucket
5. Attach a Google-managed SSL certificate.
6. Configure Cloud CDN cache rules.
7. Add the final HTTPS origin to Firebase authorized domains.

## 11. Firebase migration sequence

1. Keep the demo auth provider active initially.
2. Add Firebase configuration values.
3. Implement `FirebaseAuthenticationProvider` behind the existing authentication interface.
4. Replace demo login/logout/session methods.
5. Test Google login, refresh, logout, and browser-session persistence.
6. Validate authorized domains and popup/redirect behavior.
7. Replace Firebase with ForgeRock/OIDC/SAML only through the provider adapter boundary.
