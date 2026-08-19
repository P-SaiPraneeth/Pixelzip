import React, { useState, useRef, useEffect, useCallback } from 'react';

/**
 * Side-by-side or slider comparison between original and compressed images.
 */
export default function ComparisonSlider({ originalUrl, compressedUrl, processing }) {
  const [mode, setMode] = useState('split'); // 'original' | 'compressed' | 'split'
  const [sliderX, setSliderX] = useState(50); // percent
  const [zoom, setZoom] = useState(1);
  const containerRef = useRef(null);
  const dragging = useRef(false);

  const handleMouseMove = useCallback((e) => {
    if (!dragging.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    setSliderX(Math.max(0, Math.min(100, x)));
  }, []);

  const handleTouchMove = useCallback((e) => {
    if (!dragging.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const touch = e.touches[0];
    const x = ((touch.clientX - rect.left) / rect.width) * 100;
    setSliderX(Math.max(0, Math.min(100, x)));
  }, []);

  const stopDrag = useCallback(() => { dragging.current = false; }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', stopDrag);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', stopDrag);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', stopDrag);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', stopDrag);
    };
  }, [handleMouseMove, handleTouchMove, stopDrag]);

  const zoomIn = () => setZoom(z => Math.min(z + 0.25, 3));
  const zoomOut = () => setZoom(z => Math.max(z - 0.25, 0.5));
  const zoomReset = () => setZoom(1);

  return (
    <div className="comparison-wrapper">
      {/* Mode tabs */}
      <div className="comparison-tabs" role="tablist" aria-label="Preview mode">
        {['original', 'split', 'compressed'].map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={mode === m}
            className={`comparison-tab ${mode === m ? 'active' : ''}`}
            onClick={() => setMode(m)}
          >
            {m === 'split' ? 'Compare' : m.charAt(0).toUpperCase() + m.slice(1)}
          </button>
        ))}
      </div>

      {/* Zoom controls */}
      <div className="zoom-controls" aria-label="Zoom controls">
        <button className="zoom-btn" onClick={zoomOut} disabled={zoom <= 0.5} aria-label="Zoom out" title="Zoom out">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
            <path d="M6.5 11a4.5 4.5 0 100-9 4.5 4.5 0 000 9zm0 1.5a6 6 0 114.396-1.896l2.55 2.55a.75.75 0 01-1.061 1.06l-2.55-2.55A6 6 0 016.5 12.5zM4 6.25h5a.75.75 0 010 1.5H4a.75.75 0 010-1.5z"/>
          </svg>
        </button>
        <button className="zoom-val" onClick={zoomReset} aria-label={`Zoom: ${Math.round(zoom * 100)}%. Click to reset`} title="Reset zoom">
          {Math.round(zoom * 100)}%
        </button>
        <button className="zoom-btn" onClick={zoomIn} disabled={zoom >= 3} aria-label="Zoom in" title="Zoom in">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
            <path d="M6.5 11a4.5 4.5 0 100-9 4.5 4.5 0 000 9zm0 1.5a6 6 0 114.396-1.896l2.55 2.55a.75.75 0 01-1.061 1.06l-2.55-2.55A6 6 0 016.5 12.5zM7.25 4v2.25H9.5a.75.75 0 010 1.5H7.25V10a.75.75 0 01-1.5 0V7.75H3.5a.75.75 0 010-1.5h2.25V4a.75.75 0 011.5 0z"/>
          </svg>
        </button>
        <button className="zoom-btn" onClick={zoomReset} aria-label="Fit to screen" title="Fit to screen">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
            <path d="M1.75 10a.75.75 0 01.75.75v2.5c0 .138.112.25.25.25h2.5a.75.75 0 010 1.5h-2.5A1.75 1.75 0 011 13.25v-2.5A.75.75 0 011.75 10zm12.5 0a.75.75 0 01.75.75v2.5A1.75 1.75 0 0113.25 15h-2.5a.75.75 0 010-1.5h2.5a.25.25 0 00.25-.25v-2.5a.75.75 0 01.75-.75zM2.75 2.5a.25.25 0 00-.25.25v2.5a.75.75 0 01-1.5 0v-2.5C1 1.784 1.784 1 2.75 1h2.5a.75.75 0 010 1.5h-2.5zm10.5 0h-2.5a.75.75 0 010-1.5h2.5C14.216 1 15 1.784 15 2.75v2.5a.75.75 0 01-1.5 0v-2.5a.25.25 0 00-.25-.25z"/>
          </svg>
        </button>
      </div>

      {/* Preview area */}
      <div
        className={`comparison-container ${mode}`}
        ref={containerRef}
        style={{ cursor: mode === 'split' ? 'col-resize' : 'default' }}
        aria-label={`Image preview — ${mode} mode`}
      >
        {/* Original layer */}
        {(mode === 'original' || mode === 'split') && (
          <div
            className="comp-layer comp-original"
            style={mode === 'split' ? { clipPath: `inset(0 ${100 - sliderX}% 0 0)` } : {}}
          >
            {originalUrl && (
              <img
                src={originalUrl}
                alt="Original"
                style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                draggable={false}
              />
            )}
            {mode === 'split' && (
              <span className="comp-badge comp-badge-left">Original</span>
            )}
          </div>
        )}

        {/* Compressed layer */}
        {(mode === 'compressed' || mode === 'split') && (
          <div
            className="comp-layer comp-compressed"
            style={mode === 'split' ? { clipPath: `inset(0 0 0 ${sliderX}%)` } : {}}
          >
            {processing ? (
              <div className="comp-processing">
                <div className="spinner" aria-label="Processing…" />
                <p>Compressing…</p>
              </div>
            ) : compressedUrl ? (
              <img
                src={compressedUrl}
                alt="Compressed"
                style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                draggable={false}
              />
            ) : null}
            {mode === 'split' && !processing && (
              <span className="comp-badge comp-badge-right">Compressed</span>
            )}
          </div>
        )}

        {/* Slider handle */}
        {mode === 'split' && (
          <div
            className="slider-handle"
            style={{ left: `${sliderX}%` }}
            onMouseDown={(e) => { e.preventDefault(); dragging.current = true; }}
            onTouchStart={() => { dragging.current = true; }}
            role="separator"
            aria-label="Comparison slider"
            aria-valuenow={Math.round(sliderX)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="slider-line" />
            <div className="slider-pill">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                <path d="M5.22 4.22a.75.75 0 011.06 0L8 5.94l1.72-1.72a.75.75 0 111.06 1.06L9.06 7l1.72 1.72a.75.75 0 11-1.06 1.06L8 8.06l-1.72 1.72a.75.75 0 01-1.06-1.06L6.94 7 5.22 5.28a.75.75 0 010-1.06z"/>
              </svg>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
