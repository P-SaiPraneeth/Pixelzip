import React, { useState, useCallback, useRef, useEffect } from 'react';
import { validateImageFile } from '../utils/imageValidation.js';
import { useImageCompressor } from '../hooks/useImageCompressor.js';
import ComparisonSlider from './ComparisonSlider.jsx';
import CompressionControls from './CompressionControls.jsx';
import ImageStats from './ImageStats.jsx';
import ImageQueue from './ImageQueue.jsx';

/**
 * Main image compression workspace.
 * Shown after the user uploads one or more images.
 */
export default function ImageWorkspace({ files, onAddMore }) {
  const isSingle = files.length === 1;
  const {
    settings,
    updateSetting,
    imageItem,
    loadFile,
    clearImage,
    result,
    processing,
    error,
    savings,
    downloadResult,
  } = useImageCompressor();

  // Load single file when it changes
  useEffect(() => {
    if (isSingle && files[0]) {
      loadFile(files[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files[0], isSingle]);

  const addMoreRef = useRef(null);
  const handleAddMore = useCallback((e) => {
    addMoreRef.current?.click();
  }, []);

  const handleMoreFiles = useCallback((e) => {
    const newFiles = Array.from(e.target.files);
    const valid = newFiles.filter((f) => validateImageFile(f).valid);
    if (valid.length > 0) onAddMore(valid);
    e.target.value = '';
  }, [onAddMore]);

  return (
    <div className="workspace">
      {/* Workspace toolbar */}
      <div className="workspace-toolbar">
        <div className="toolbar-left">
          {isSingle && imageItem && (
            <span className="toolbar-filename" title={imageItem.file.name}>
              {imageItem.file.name}
            </span>
          )}
          {!isSingle && (
            <span className="toolbar-filename">{files.length} images selected</span>
          )}
        </div>
        <div className="toolbar-right">
          <input
            ref={addMoreRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="file-input-hidden"
            onChange={handleMoreFiles}
            aria-hidden="true"
            tabIndex={-1}
          />
          <button className="btn btn-ghost" onClick={handleAddMore} aria-label="Add more images">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M7.75 2a.75.75 0 01.75.75V7h4.25a.75.75 0 010 1.5H8.5v4.25a.75.75 0 01-1.5 0V8.5H2.75a.75.75 0 010-1.5H7V2.75A.75.75 0 017.75 2z"/>
            </svg>
            Add more
          </button>
          <button className="btn btn-ghost btn-danger" onClick={() => onAddMore([])} aria-label="Start over with new images">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M3.72 3.72a.75.75 0 011.06 0L8 6.94l3.22-3.22a.75.75 0 111.06 1.06L9.06 8l3.22 3.22a.75.75 0 11-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 01-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 010-1.06z"/>
            </svg>
            New upload
          </button>
        </div>
      </div>

      {isSingle ? (
        /* ── Single image workspace ── */
        <div className="workspace-layout">
          {/* Left: preview */}
          <div className="workspace-main">
            {error && (
              <div className="workspace-error" role="alert" aria-live="assertive">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm0 3a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 018 4zm0 8a1 1 0 110-2 1 1 0 010 2z"/>
                </svg>
                {error}
              </div>
            )}

            <ComparisonSlider
              originalUrl={imageItem?.originalUrl}
              compressedUrl={result?.url}
              processing={processing}
            />

            <ImageStats
              imageItem={imageItem}
              result={result}
              processing={processing}
              savings={savings}
            />

            {/* Download */}
            <button
              className="download-btn"
              onClick={downloadResult}
              disabled={!result || processing}
              aria-label="Download compressed image"
            >
              {processing ? (
                <><span className="spinner-sm" aria-hidden="true" /> Compressing…</>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path d="M2.75 14A1.75 1.75 0 011 12.25v-2.5a.75.75 0 011.5 0v2.5c0 .138.112.25.25.25h10.5a.25.25 0 00.25-.25v-2.5a.75.75 0 011.5 0v2.5A1.75 1.75 0 0113.25 14H2.75zM7.25 7.689L5.03 5.47a.75.75 0 111.06-1.06l1.16 1.159V1.75a.75.75 0 011.5 0v3.818l1.16-1.159a.75.75 0 111.06 1.06L8.53 7.69a.75.75 0 01-1.06 0l-.225-.001z"/>
                  </svg>
                  Download Image
                </>
              )}
            </button>
          </div>

          {/* Right: controls */}
          <aside className="workspace-sidebar">
            <CompressionControls
              settings={settings}
              onUpdate={updateSetting}
              imageItem={imageItem}
              processing={processing}
            />

            {/* Privacy card */}
            <div className="privacy-card">
              <div className="privacy-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 1.944l7.5 2.813v5.624c0 4.424-3.2 8.114-7.5 8.944-4.3-.83-7.5-4.52-7.5-8.944V4.757L10 1.944zm0 1.694L4 5.51v4.871c0 3.548 2.46 6.548 6 7.37 3.54-.822 6-3.822 6-7.37V5.51L10 3.638zM9.25 10V8h1.5v2h-1.5zm0 1.5v2.5h1.5v-2.5h-1.5z" clipRule="evenodd"/>
                </svg>
              </div>
              <div>
                <p className="privacy-card-title">100% Private</p>
                <p className="privacy-card-text">
                  Your images are processed locally in your browser and are never uploaded to any server.
                </p>
              </div>
            </div>
          </aside>
        </div>
      ) : (
        /* ── Multi-image workspace ── */
        <div className="workspace-multi">
          <div className="multi-layout">
            <div className="multi-queue">
              <ImageQueue files={files} globalSettings={settings} />
            </div>
            <aside className="multi-controls">
              <p className="multi-controls-label">Global settings</p>
              <CompressionControls
                settings={settings}
                onUpdate={updateSetting}
                imageItem={null}
                processing={false}
              />
              <div className="privacy-card">
                <div className="privacy-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 1.944l7.5 2.813v5.624c0 4.424-3.2 8.114-7.5 8.944-4.3-.83-7.5-4.52-7.5-8.944V4.757L10 1.944zm0 1.694L4 5.51v4.871c0 3.548 2.46 6.548 6 7.37 3.54-.822 6-3.822 6-7.37V5.51L10 3.638zM9.25 10V8h1.5v2h-1.5zm0 1.5v2.5h1.5v-2.5h-1.5z" clipRule="evenodd"/>
                  </svg>
                </div>
                <div>
                  <p className="privacy-card-title">100% Private</p>
                  <p className="privacy-card-text">
                    Your images are processed locally and never uploaded.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}
