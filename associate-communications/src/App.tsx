import React, { useState } from 'react';

const docs = [
  { id: 'AC-10482', title: 'Updated return policy for holiday season', category: 'Policy', date: 'Nov 14, 2026', status: 'Active' },
  { id: 'AC-10477', title: 'Store safety and severe weather guidance', category: 'Training', date: 'Nov 12, 2026', status: 'Active' },
  { id: 'AC-10461', title: 'Black Friday associate communication', category: 'Operations', date: 'Nov 10, 2026', status: 'Archived' },
];

export default function App() {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<(typeof docs)[number] | null>(null);
  const filtered = docs.filter((doc) => `${doc.title} ${doc.category}`.toLowerCase().includes(query.toLowerCase()));

  if (selected) return <section className="mfe-page"><div className="page-header"><button className="back" onClick={() => setSelected(null)}>← Back to communications</button><span className="status">{selected.status}</span></div><h1>{selected.title}</h1><dl className="detail-grid"><div><dt>Document ID</dt><dd>{selected.id}</dd></div><div><dt>Category</dt><dd>{selected.category}</dd></div><div><dt>Published</dt><dd>{selected.date}</dd></div></dl><article className="document"><h2>Associate guidance</h2><p>This is a demonstration of the existing Associate Communications journey. Review the current policy, identify action items, and apply guidance in your store operation.</p><ul><li>Share updates with all shift leads.</li><li>Retain applicable materials for associate reference.</li><li>Escalate exceptions through the normal store support channel.</li></ul></article></section>;

  return <section className="mfe-page"><div className="page-header"><div><p className="eyebrow">Associate Communications</p><h1>Communications</h1></div><button className="primary" onClick={() => setQuery('')}>Clear filters</button></div><div className="filters"><label>Search documents<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by title or category"/></label><label>FOB<select><option>All groups</option><option>Apparel</option><option>Home</option><option>Beauty</option></select></label></div><div className="table-wrap"><table><thead><tr><th>Document</th><th>Category</th><th>Published</th><th>Status</th><th></th></tr></thead><tbody>{filtered.map((doc) => <tr key={doc.id}><td><strong>{doc.title}</strong><small>{doc.id}</small></td><td>{doc.category}</td><td>{doc.date}</td><td><span className="status">{doc.status}</span></td><td><button className="text-button" onClick={() => setSelected(doc)}>View</button></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="empty">No communications match your search.</div>}</div></section>;
}
