const API_BASE = 'http://localhost:8000';

export async function fetchBlogs() {
  const res = await fetch(`${API_BASE}/api/blogs`);
  if (!res.ok) throw new Error('Failed to fetch blogs');
  return res.json();
}

export async function fetchBlog(filename) {
  const res = await fetch(`${API_BASE}/api/blogs/${encodeURIComponent(filename)}`);
  if (!res.ok) throw new Error('Failed to fetch blog');
  return res.json();
}

export async function fetchImages() {
  const res = await fetch(`${API_BASE}/api/images`);
  if (!res.ok) throw new Error('Failed to fetch images');
  return res.json();
}

export function getImageUrl(filename) {
  return `${API_BASE}/api/images/${encodeURIComponent(filename)}`;
}

export function getBundleUrl(blogFilename) {
  return `${API_BASE}/api/download/bundle/${encodeURIComponent(blogFilename)}`;
}

export function getImagesZipUrl() {
  return `${API_BASE}/api/download/images`;
}

/**
 * Start blog generation via SSE stream.
 * @param {string} topic
 * @param {string} asOf - ISO date string
 * @param {object} callbacks - { onNode, onProgress, onComplete, onError }
 * @returns {function} abort function
 */
export function generateBlog(topic, asOf, callbacks) {
  const controller = new AbortController();

  (async () => {
    try {
      const res = await fetch(`${API_BASE}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, as_of: asOf }),
        signal: controller.signal,
      });

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const event = JSON.parse(line.slice(6));
            switch (event.type) {
              case 'node':
                callbacks.onNode?.(event.node);
                break;
              case 'progress':
                callbacks.onProgress?.(event.data);
                break;
              case 'complete':
                callbacks.onComplete?.(event.data);
                break;
              case 'error':
                callbacks.onError?.(event.message);
                break;
            }
          } catch { /* skip malformed lines */ }
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        callbacks.onError?.(err.message);
      }
    }
  })();

  return () => controller.abort();
}
