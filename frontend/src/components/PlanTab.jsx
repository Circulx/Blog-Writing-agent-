import { useState } from 'react';

export default function PlanTab({ plan }) {
  const [expanded, setExpanded] = useState(false);

  if (!plan) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🧩</div>
        <div className="empty-state-text">No plan available yet. Generate a blog to see the plan.</div>
      </div>
    );
  }

  const planData = plan.tasks ? plan : {};
  const tasks = planData.tasks || [];

  return (
    <div>
      <div className="card" style={{ marginBottom: 16 }}>
        <h2 className="card-title">📋 Blog Plan</h2>
        <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>
          {planData.blog_title || 'Untitled'}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          <div>
            <div className="sidebar-label">Audience</div>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{planData.audience || '—'}</div>
          </div>
          <div>
            <div className="sidebar-label">Tone</div>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{planData.tone || '—'}</div>
          </div>
          <div>
            <div className="sidebar-label">Blog Kind</div>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{planData.blog_kind || '—'}</div>
          </div>
        </div>
        {planData.constraints && planData.constraints.length > 0 && (
          <div style={{ marginTop: 12 }}>
            <div className="sidebar-label">Constraints</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{planData.constraints.join(' · ')}</div>
          </div>
        )}
      </div>

      {tasks.length > 0 && (
        <div className="card">
          <h3 className="card-title">📝 Tasks ({tasks.length})</h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Words</th>
                  <th>Research</th>
                  <th>Citations</th>
                  <th>Code</th>
                  <th>Tags</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map(t => (
                  <tr key={t.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>{t.id}</td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{t.title}</td>
                    <td>{t.target_words}</td>
                    <td><span className={`badge badge-${t.requires_research}`}>{t.requires_research ? '✓' : '—'}</span></td>
                    <td><span className={`badge badge-${t.requires_citations}`}>{t.requires_citations ? '✓' : '—'}</span></td>
                    <td><span className={`badge badge-${t.requires_code}`}>{t.requires_code ? '✓' : '—'}</span></td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{(t.tags || []).join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="expandable-header" onClick={() => setExpanded(!expanded)}>
            <span className={`expand-icon ${expanded ? 'open' : ''}`}>▶</span>
            Task Details (JSON)
          </div>
          {expanded && (
            <div className="json-viewer">
              {JSON.stringify(tasks, null, 2)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
