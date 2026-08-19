import React from 'react';
import { formatBytes } from '../utils/imageValidation.js';

/**
 * Shows original vs compressed stats and savings.
 * Handles the case where PNG re-encoding produces a larger file.
 */
export default function ImageStats({ imageItem, result, processing, savings }) {
  const origFormat = imageItem?.file?.type?.split('/')[1]?.toUpperCase() || '—';
  const compFormat = result?.mime?.split('/')[1]?.toUpperCase() || '—';

  const isLarger = result && imageItem && result.size > imageItem.originalSize;

  return (
    <div className="image-stats">
      <div className="stats-col">
        <p className="stats-label">Original</p>
        <div className="stat-row">
          <span className="stat-name">Size</span>
          <span className="stat-val">{formatBytes(imageItem?.originalSize || 0)}</span>
        </div>
        <div className="stat-row">
          <span className="stat-name">Dimensions</span>
          <span className="stat-val">
            {imageItem ? `${imageItem.originalWidth} × ${imageItem.originalHeight}` : '—'}
          </span>
        </div>
        <div className="stat-row">
          <span className="stat-name">Format</span>
          <span className="stat-val">{origFormat}</span>
        </div>
      </div>

      <div className="stats-divider" aria-hidden="true" />

      <div className="stats-col">
        <p className="stats-label">Compressed</p>
        <div className="stat-row">
          <span className="stat-name">Size</span>
          <span className={`stat-val ${isLarger ? 'larger' : 'compressed'}`}>
            {processing ? <span className="processing-dot" /> : result ? formatBytes(result.size) : '—'}
          </span>
        </div>
        <div className="stat-row">
          <span className="stat-name">Dimensions</span>
          <span className="stat-val">
            {processing ? <span className="processing-dot" /> : result ? `${result.width} × ${result.height}` : '—'}
          </span>
        </div>
        <div className="stat-row">
          <span className="stat-name">Format</span>
          <span className="stat-val">
            {processing ? <span className="processing-dot" /> : compFormat}
          </span>
        </div>
      </div>

      {!processing && result && (
        isLarger ? (
          /* ── File got LARGER (typical for PNG → PNG) ── */
          <div className="stats-savings larger-warning" aria-live="polite">
            <div className="savings-badge larger">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0114.082 15H1.918a1.75 1.75 0 01-1.543-2.575zM8 5a.75.75 0 01.75.75v2.5a.75.75 0 01-1.5 0v-2.5A.75.75 0 018 5zm1 6a1 1 0 11-2 0 1 1 0 012 0z"/>
              </svg>
              {Math.round(((result.size - imageItem.originalSize) / imageItem.originalSize) * 100)}% larger
            </div>
            <p className="savings-detail larger-detail">PNG is lossless — convert to WEBP to shrink</p>
          </div>
        ) : savings && savings.percent > 0 ? (
          /* ── File got smaller ── */
          <div className="stats-savings" aria-live="polite">
            <div className="savings-badge">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M8 14.5a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM8 16A8 8 0 108 0a8 8 0 000 16zm3.78-9.72a.75.75 0 00-1.06-1.06L6.75 9.19 5.28 7.72a.75.75 0 00-1.06 1.06l2 2a.75.75 0 001.06 0l4.5-4.5z"/>
              </svg>
              {savings.percent}% smaller
            </div>
            <p className="savings-detail">Saved {formatBytes(savings.bytes)}</p>
          </div>
        ) : (
          /* ── Same size ── */
          <div className="stats-savings" aria-live="polite">
            <div className="savings-badge neutral">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M8 0a8 8 0 100 16A8 8 0 008 0zm0 14.5a6.5 6.5 0 110-13 6.5 6.5 0 010 13zM5 8h6a.75.75 0 000-1.5H5A.75.75 0 005 8z"/>
              </svg>
              No savings
            </div>
            <p className="savings-detail">Same size or lossless format</p>
          </div>
        )
      )}
    </div>
  );
}
