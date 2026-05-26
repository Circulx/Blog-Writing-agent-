import { useState, useEffect } from 'react';
import { fetchImages, getImageUrl, getImagesZipUrl } from '../api';

export default function ImagesTab({ imageSpecs }) {
  const [images, setImages] = useState([]);

  useEffect(() => {
    fetchImages().then(setImages).catch(() => {});
  }, [imageSpecs]);

  const [specsExpanded, setSpecsExpanded] = useState(false);

  return (
    <div>
      {imageSpecs && imageSpecs.length > 0 && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="expandable-header" onClick={() => setSpecsExpanded(!specsExpanded)}>
            <span className={`expand-icon ${specsExpanded ? 'open' : ''}`}>▶</span>
            <span className="card-title" style={{ margin: 0 }}>🎨 Image Plan ({imageSpecs.length} images)</span>
          </div>
          {specsExpanded && (
            <div className="json-viewer">
              {JSON.stringify(imageSpecs, null, 2)}
            </div>
          )}
        </div>
      )}

      {images.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🖼️</div>
          <div className="empty-state-text">No images generated yet.</div>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{images.length} image{images.length !== 1 ? 's' : ''}</span>
            <a className="btn btn-secondary btn-sm" href={getImagesZipUrl()} download style={{ textDecoration: 'none' }}>
              ⬇️ Download All (zip)
            </a>
          </div>
          <div className="image-grid">
            {images.map(name => (
              <div className="image-card" key={name}>
                <img src={getImageUrl(name)} alt={name} />
                <div className="image-card-name">{name}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
