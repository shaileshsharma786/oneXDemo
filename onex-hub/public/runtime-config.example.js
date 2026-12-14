// Copy and customize this file as runtime-config.js for each environment.
window.__ONEX_RUNTIME_CONFIG__ = {
  environment: 'dev',
  mfes: {
    'associate-communications': {
      entry: 'https://storage.googleapis.com/onexpoc-associate-communications-dev/v1/1.0.0/associate-communications.js',
      route: '/associate-communications'
    },
    'transaction-history': {
      entry: 'https://storage.googleapis.com/onexpoc-transaction-history-dev/v1/1.0.0/transaction-history.js',
      route: '/transaction-history'
    }
  }
};
