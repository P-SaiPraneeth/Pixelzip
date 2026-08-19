import React, { useState, useCallback, useRef } from 'react';
import { compressImage } from '../utils/imageCompression.js';
import { validateImageFile, formatBytes, getExtensionForMime, getMimeForFormat } from '../utils/imageValidation.js';
import JSZip from 'jszip';

/**
 * Multi-image queue: shows all uploaded images with individual compression stats,
 * per-image download, and Download All as ZIP.
 */
export default function ImageQueue({ files, globalSettings }) {
  const [items, setItems] = useState(() =>
    files.map((file) => ({
      id: `${file.name}-${file.size}-${Date.now() + Math.random()}`,
      file,
      status: 'pending', // 'pending' | 'processing' | 'done' | 'error'
      result: null,
      error: null,
      thumbUrl: URL.createObjectURL(file),
    }))
  );
  const [downloadingAll, setDownloadingAll] = useState(false);
  const processingRef = useRef(false);

  // Start compression for all pending items
  const compressAll = useCallback(async () => {
    if (processingRef.current) return;
    processingRef.current = true;

    setItems((prev) => prev.map((item) =>
      item.status === 'pending' ? { ...item, status: 'processing' } : item
    ));

    const snapshot = items.filter((i) => i.status === 'pending' || i.status === 'error');

    for (const item of snapshot) {
      setItems((prev) => prev.map((i) =>
        i.id === item.id ? { ...i, status: 'processing' } : i
      ));

      try {
        const outMime = getMimeForFormat(globalSettings.format) || item.file.type || 'image/jpeg';
        const res = await compressImage(item.file, {
          quality: globalSettings.quality,
          format: globalSettings.format,
          mode: globalSettings.mode,
          width: globalSettings.width ? Number(globalSettings.width) : null,
          height: globalSettings.height ? Number(globalSettings.height) : null,
        });

        const url = URL.createObjectURL(res.blob);
        setItems((prev) => prev.map((i) =>
          i.id === item.id ? {
            ...i,
            status: 'done',
            result: { blob: res.blob, url, width: res.width, height: res.height, mime: res.mime, size: res.blob.size },
            error: null,
          } : i
        ));
      } catch (err) {
        setItems((prev) => prev.map((i) =>
          i.id === item.id ? { ...i, status: 'error', error: err.message } : i
        ));
      }
    }

    processingRef.current = false;
  }, [items, globalSettings]);

  const removeItem = useCallback((id) => {
    setItems((prev) => {
      const item = prev.find((i) => i.id === id);
      if (item?.thumbUrl) URL.revokeObjectURL(item.thumbUrl);
      if (item?.result?.url) URL.revokeObjectURL(item.result.url);
      return prev.filter((i) => i.id !== id);
    });
  }, []);

  const downloadOne = useCallback((item) => {
    if (!item.result) return;
    const ext = getExtensionForMime(item.result.mime);
    const base = item.file.name.replace(/\.[^.]+$/, '');
    const a = document.createElement('a');
    a.href = item.result.url;
    a.download = `${base}-compressed.${ext}`;
    a.click();
  }, []);

  const downloadAll = useCallback(async () => {
    const done = items.filter((i) => i.status === 'done' && i.result);
    if (done.length === 0) return;
    setDownloadingAll(true);
    try {
      const zip = new JSZip();
      for (const item of done) {
        const ext = getExtensionForMime(item.result.mime);
        const base = item.file.name.replace(/\.[^.]+$/, '');
        zip.file(`${base}-compressed.${ext}`, item.result.blob);
      }
      const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'imageshrink-compressed.zip';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (err) {
      console.error('ZIP generation failed:', err);
    }
    setDownloadingAll(false);
  }, [items]);

  const doneCount = items.filter((i) => i.status === 'done').length;
  const pendingCount = items.filter((i) => i.status === 'pending' || i.status === 'error').length;

  return (
    <div className="image-queue">
      <div className="queue-header">
        <div>
          <h2 className="queue-title">
            {items.length} {items.length === 1 ? 'Image' : 'Images'}
          </h2>
          <p className="queue-subtitle">
            {doneCount} compressed · {pendingCount} pending
          </p>
        </div>
        <div className="queue-actions">
          {pendingCount > 0 && (
            <button className="btn btn-primary" onClick={compressAll} disabled={processingRef.current}>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M8 0a8 8 0 100 16A8 8 0 008 0zm-.75 4.75a.75.75 0 011.5 0v3.69l2.22 2.22a.75.75 0 11-1.06 1.06l-2.5-2.5a.75.75 0 01-.22-.53V4.75z" opacity=".5"/>
                <path d="M3.5 9a.5.5 0 000 1h2.25l-1.5 1.5a.5.5 0 00.7.7l2.35-2.35L5.5 7.5l-2 1.5z"/>
              </svg>
              Compress All
            </button>
          )}
          {doneCount > 0 && (
            <button
              className="btn btn-secondary"
              onClick={downloadAll}
              disabled={downloadingAll}
              aria-label="Download all compressed images as ZIP"
            >
              {downloadingAll ? (
                <><span className="spinner-sm" /> Zipping…</>
              ) : (
                <>
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path d="M2.75 14A1.75 1.75 0 011 12.25v-2.5a.75.75 0 011.5 0v2.5c0 .138.112.25.25.25h10.5a.25.25 0 00.25-.25v-2.5a.75.75 0 011.5 0v2.5A1.75 1.75 0 0113.25 14H2.75zM7.25 7.689L5.03 5.47a.75.75 0 011.06-1.06l1.16 1.159V1.75a.75.75 0 011.5 0v3.818l1.16-1.159a.75.75 0 111.06 1.06L8.53 7.69a.75.75 0 01-1.06 0l-.225-.001z"/>
                  </svg>
                  Download All (.zip)
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <div className="queue-list" role="list">
        {items.map((item) => (
          <QueueItem
            key={item.id}
            item={item}
            onDownload={downloadOne}
            onRemove={removeItem}
          />
        ))}
      </div>
    </div>
  );
}

function QueueItem({ item, onDownload, onRemove }) {
  const savings = item.result
    ? Math.max(0, Math.round(((item.file.size - item.result.size) / item.file.size) * 100))
    : null;

  return (
    <div className={`queue-item ${item.status}`} role="listitem">
      <div className="queue-thumb-wrap">
        <img src={item.thumbUrl} alt={item.file.name} className="queue-thumb" />
        {item.status === 'processing' && (
          <div className="queue-thumb-overlay">
            <div className="spinner-sm" aria-label="Processing" />
          </div>
        )}
        {item.status === 'done' && (
          <div className="queue-thumb-overlay done">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="white">
              <path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z"/>
            </svg>
          </div>
        )}
      </div>

      <div className="queue-info">
        <p className="queue-filename" title={item.file.name}>{item.file.name}</p>
        <div className="queue-sizes">
          <span className="queue-orig">{formatBytes(item.file.size)}</span>
          {item.result && (
            <>
              <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor" opacity="0.4">
                <path d="M8.22 2.97a.75.75 0 011.06 0l4.25 4.25a.75.75 0 010 1.06l-4.25 4.25a.75.75 0 01-1.06-1.06l2.97-2.97H3.75a.75.75 0 010-1.5h7.44L8.22 4.03a.75.75 0 010-1.06z"/>
              </svg>
              <span className="queue-comp">{formatBytes(item.result.size)}</span>
            </>
          )}
        </div>
        {item.status === 'error' && (
          <p className="queue-error" role="alert">{item.error}</p>
        )}
        {item.status === 'pending' && (
          <p className="queue-status-text">Pending</p>
        )}
        {item.status === 'processing' && (
          <p className="queue-status-text processing">Compressing…</p>
        )}
      </div>

      {savings !== null && item.status === 'done' && (
        <div className="queue-savings" aria-label={`${savings}% saved`}>
          <span className={`savings-chip ${savings > 0 ? 'positive' : 'neutral'}`}>
            {savings > 0 ? `−${savings}%` : '~same'}
          </span>
        </div>
      )}

      <div className="queue-btns">
        {item.status === 'done' && item.result && (
          <button
            className="queue-download-btn"
            onClick={() => onDownload(item)}
            aria-label={`Download compressed ${item.file.name}`}
            title="Download compressed image"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <path d="M2.75 14A1.75 1.75 0 011 12.25v-2.5a.75.75 0 011.5 0v2.5c0 .138.112.25.25.25h10.5a.25.25 0 00.25-.25v-2.5a.75.75 0 011.5 0v2.5A1.75 1.75 0 0113.25 14H2.75zM7.25 7.689L5.03 5.47a.75.75 0 111.06-1.06l1.16 1.159V1.75a.75.75 0 011.5 0v3.818l1.16-1.159a.75.75 0 111.06 1.06L8.53 7.69a.75.75 0 01-1.06 0l-.225-.001z"/>
            </svg>
          </button>
        )}
        <button
          className="queue-remove-btn"
          onClick={() => onRemove(item.id)}
          aria-label={`Remove ${item.file.name}`}
          title="Remove image"
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
            <path d="M3.72 3.72a.75.75 0 011.06 0L8 6.94l3.22-3.22a.75.75 0 111.06 1.06L9.06 8l3.22 3.22a.75.75 0 11-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 01-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 010-1.06z"/>
          </svg>
        </button>
      </div>
    </div>
  );
}
