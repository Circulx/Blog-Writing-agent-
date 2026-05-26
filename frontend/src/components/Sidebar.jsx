import { useState, useEffect } from 'react';
import { fetchBlogs, fetchBlog } from '../api';

export default function Sidebar({ topic, setTopic, asOf, setAsOf, onGenerate, isRunning, onLoadBlog }) {
  const [blogs, setBlogs] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    fetchBlogs().then(setBlogs).catch(() => {});
  }, []);

  const refreshBlogs = () => {
    fetchBlogs().then(setBlogs).catch(() => {});
  };

  const handleLoad = async () => {
    if (!selectedFile) return;
    try {
      const data = await fetchBlog(selectedFile);
      onLoadBlog(data);
    } catch (err) {
      console.error('Failed to load blog:', err);
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1>✦ Blog Writer Agent</h1>
        <p>Powered by LangGraph + Gemini</p>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-label">Topic</div>
        <textarea
          value={topic}
          onChange={e => setTopic(e.target.value)}
          placeholder="Enter blog topic…"
        />

        <div className="sidebar-label" style={{ marginTop: 14 }}>As-of Date</div>
        <input
          type="date"
          value={asOf}
          onChange={e => setAsOf(e.target.value)}
        />

        <button
          className="btn btn-primary"
          style={{ marginTop: 16 }}
          onClick={onGenerate}
          disabled={isRunning || !topic.trim()}
        >
          {isRunning ? '⏳ Generating…' : '🚀 Generate Blog'}
        </button>
      </div>

      <div className="sidebar-section" style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="sidebar-label" style={{ marginBottom: 0 }}>Past Blogs</div>
          <button className="btn btn-secondary btn-sm" onClick={refreshBlogs} style={{ padding: '4px 10px', fontSize: 11 }}>↻</button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', marginTop: 8 }}>
          {blogs.length === 0 ? (
            <p style={{ fontSize: 12, color: 'var(--text-muted)', padding: '8px 0' }}>No saved blogs found.</p>
          ) : (
            <ul className="blog-list">
              {blogs.map(b => (
                <li
                  key={b.filename}
                  className={`blog-item ${selectedFile === b.filename ? 'active' : ''}`}
                  onClick={() => setSelectedFile(b.filename)}
                >
                  <div className="blog-item-title">{b.title}</div>
                  <div className="blog-item-file">{b.filename}</div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {selectedFile && (
          <button className="btn btn-secondary btn-sm" onClick={handleLoad} style={{ marginTop: 8 }}>
            📂 Load Selected Blog
          </button>
        )}
      </div>
    </aside>
  );
}
