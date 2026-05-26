import { useRef, useEffect } from 'react';

export default function LogsTab({ logs }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div>
      <div className="card">
        <h3 className="card-title">🧾 Event Log</h3>
        <div className="log-area">
          {logs.length === 0
            ? 'No events yet. Generate a blog to see real-time logs.'
            : logs.map((log, i) => (
                <div key={i} style={{ marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-muted)', marginRight: 8 }}>[{i + 1}]</span>
                  <span style={{ color: log.startsWith('[error]') ? 'var(--error)' : log.startsWith('[node]') ? 'var(--accent)' : 'var(--text-secondary)' }}>
                    {log}
                  </span>
                </div>
              ))
          }
          <div ref={endRef} />
        </div>
      </div>
    </div>
  );
}
