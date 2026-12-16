// Copy and customize this file as runtime-config.js for each environment.
//
// routeMode:
//   'path' - URLs like /transaction-history. Needs a host that returns index.html for app
//            paths: the Vite dev server, or the GCP load balancer URL map rewrite.
//   'hash' - URLs like index.html#/transaction-history. Works on any static file host,
//            including https://storage.googleapis.com/<bucket>/... with no load balancer.
//   Omitted: 'hash' on storage.googleapis.com, 'path' everywhere else.
window.__ONEX_RUNTIME_CONFIG__ = {
  environment: 'dev',
  routeMode: 'hash',
  mfes: {
    'associate-communications': 'https://storage.googleapis.com/<mfe-bucket>/mfe/ac/<version>/associate-communications.js',
    'transaction-history': 'https://storage.googleapis.com/<mfe-bucket>/mfe/th/<version>/transaction-history.js'
  }
};
