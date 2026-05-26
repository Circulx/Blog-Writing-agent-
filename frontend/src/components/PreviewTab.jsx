import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { getImageUrl, getBundleUrl } from '../api';

function transformImageSrc(src) {
  if (!src) return src;
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  // Local image path like "images/foo.png" → API URL
  const filename = src.replace(/^(\.\/)?images\//, '');
  return getImageUrl(filename);
}

export default function PreviewTab({ finalMd, plan }) {
  if (!finalMd) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📝</div>
        <div className="empty-state-text">No markdown preview available. Generate a blog first.</div>
      </div>
    );
  }

  const blogTitle = plan?.blog_title || 'blog';
  const slug = blogTitle.toLowerCase().replace(/[^a-z0-9 _-]+/g, '').replace(/\s+/g, '_').replace(/^_|_$/g, '') || 'blog';
  const mdFilename = `${slug}.md`;

  const handleDownloadMd = () => {
    const blob = new Blob([finalMd], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = mdFilename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="download-row" style={{ marginBottom: 16 }}>
        <button className="btn btn-secondary btn-sm" onClick={handleDownloadMd}>
          ⬇️ Download Markdown
        </button>
        <a className="btn btn-secondary btn-sm" href={getBundleUrl(mdFilename)} download style={{ textDecoration: 'none' }}>
          📦 Download Bundle
        </a>
      </div>

      <div className="card">
        <div className="md-preview">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              img({ src, alt, ...props }) {
                return <img src={transformImageSrc(src)} alt={alt || ''} loading="lazy" {...props} />;
              },
              a({ href, children, ...props }) {
                return <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}</a>;
              }
            }}
          >
            {finalMd}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
