import React, { useState } from 'react';

const transactions = [
  { id: 'TXN-902014', date: 'Nov 14, 2026', store: '00812', register: '04', customer: 'Visa ending 4201', total: '$68.42', status: 'Completed', items: 4 },
  { id: 'TXN-902011', date: 'Nov 14, 2026', store: '00812', register: '02', customer: 'Cash', total: '$22.18', status: 'Completed', items: 2 },
  { id: 'TXN-901988', date: 'Nov 13, 2026', store: '00812', register: '07', customer: 'Mastercard ending 9812', total: '$141.05', status: 'Refunded', items: 6 },
];

export default function App() {
  const [tab, setTab] = useState<'search' | 'detail'>('search');
  const [selected, setSelected] = useState<(typeof transactions)[number] | null>(null);
  const [upc, setUpc] = useState('000123456789');
  const [submitted, setSubmitted] = useState(false);

  if (tab === 'detail' && selected) return <section className="mfe-page"><div className="page-header"><button className="back" onClick={() => setTab('search')}>← Back to search</button><button className="primary" onClick={() => window.print()}>Print receipt</button></div><h1>Transaction {selected.id}</h1><dl className="detail-grid"><div><dt>Transaction date</dt><dd>{selected.date}</dd></div><div><dt>Store / Register</dt><dd>{selected.store} / {selected.register}</dd></div><div><dt>Payment</dt><dd>{selected.customer}</dd></div></dl><div className="receipt"><div className="receipt-head"><span>✦</span><h2>Macy's</h2><p>SYNTHETIC RECEIPT · DEMONSTRATION</p></div>{[['Subtotal','$62.34'],['Tax','$6.08'],['Total',selected.total]].map(([label,value]) => <div className="receipt-row" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div></section>;

  return <section className="mfe-page"><div className="page-header"><div><p className="eyebrow">Transactions</p><h1>Transaction History</h1></div></div><div className="search-panel"><h2>Search transactions</h2><div className="query-grid"><label>UPC or SKU<input value={upc} onChange={(event) => setUpc(event.target.value)} /></label><label>From date<input type="date" defaultValue="2026-11-01" /></label><label>To date<input type="date" defaultValue="2026-11-14" /></label><button className="primary" onClick={() => setSubmitted(true)}>Search</button></div></div><div className="results"><div className="results-title"><h2>Transactions</h2><span>{submitted ? '3 results' : 'Recent transactions'}</span></div><div className="table-wrap"><table><thead><tr><th>Transaction</th><th>Date</th><th>Store</th><th>Customer</th><th>Amount</th><th>Status</th><th></th></tr></thead><tbody>{transactions.map((txn) => <tr key={txn.id}><td><strong>{txn.id}</strong><small>{txn.items} items</small></td><td>{txn.date}</td><td>{txn.store}</td><td>{txn.customer}</td><td><strong>{txn.total}</strong></td><td><span className="status">{txn.status}</span></td><td><button className="text-button" onClick={() => { setSelected(txn); setTab('detail'); }}>View</button></td></tr>)}</tbody></table></div></div></section>;
}
