window.__ONEX_RUNTIME_CONFIG__ = {
  environment: 'local',
  mfes: {
    'associate-communications': {
      entry: 'https://storage.googleapis.com/onexpoc-associate-communications-dev/v1/1.0.0/associate-communications.js',
      route: '/associate-communications'
    },
    'transaction-history': {
      entry: 'https://storage.googleapis.com/onexpoc-transaction-history-dev/v1/1.0.0/transaction-history.js',
      route: '/transaction-history'
    }
  },
  applications: [
    { id: 'associate-communications', name: 'Associate Communications', category: 'Communications', description: 'Find associate announcements, policies, and operational communications.', last: 'Last opened: Yesterday', accent: '#1477c5', recent: true, route: '/associate-communications' },
    { id: 'finish-line', name: 'Finish Line', category: 'Operations', description: 'Complete operational tasks and finish-line workflows.', last: 'Last opened: Oct 10, 2026', accent: '#c45324', recent: true },
    { id: 'point-of-sale', name: 'POS', category: 'Operations', description: 'Support register and point-of-sale associate tools.', last: 'Last opened: —', accent: '#9a9aa0' },
    { id: 'transaction-history', name: 'Transaction History', category: 'Transactions', description: 'Search transactions, review details, and print receipts.', last: 'Last opened: Today 5:20 PM', accent: '#c60065', favorite: true, recent: true, route: '/transaction-history' },
    { id: 'title-a', name: 'Title', category: 'Category 1', description: 'Short description can be added here for each application.', last: 'Last opened: Yesterday', accent: '#6f42c1' },
    { id: 'title-b', name: 'Title', category: 'Category 1', description: 'Short description can be added here for each application.', last: 'Last opened: Oct 4, 2026', accent: '#1477c5' },
    { id: 'title-c', name: 'Title', category: 'Category 2', description: 'Short description can be added here for each application.', last: 'Last opened: Nov 2, 2026', accent: '#28894d' }
  ]
};
