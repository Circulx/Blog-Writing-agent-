export default function EvidenceTab({ evidence }) {
  if (!evidence || evidence.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🔎</div>
        <div className="empty-state-text">No evidence returned (closed_book mode or no search results).</div>
      </div>
    );
  }

  const rows = evidence.map(e => (typeof e === 'object' && e.model_dump ? e.model_dump() : e));

  return (
    <div className="card">
      <h3 className="card-title">🔎 Evidence ({rows.length} sources)</h3>
      <div style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Published</th>
              <th>Source</th>
              <th>URL</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((e, i) => (
              <tr key={i}>
                <td style={{ color: 'var(--text-primary)', fontWeight: 500, maxWidth: 300 }}>{e.title || '—'}</td>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{e.published_at || '—'}</td>
                <td>{e.source || '—'}</td>
                <td>
                  {e.url ? (
                    <a href={e.url} target="_blank" rel="noopener noreferrer" className="link">
                      {e.url.length > 50 ? e.url.slice(0, 50) + '…' : e.url}
                    </a>
                  ) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
