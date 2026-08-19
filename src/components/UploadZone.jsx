import React, { useCallback, useRef, useState } from 'react';
import { validateImageFile, SUPPORTED_TYPES, MAX_FILE_SIZE_MB } from '../utils/imageValidation.js';

/**
 * Drag-and-drop / click-to-upload zone.
 * Accepts multiple image files, validates each, and fires onFilesAccepted.
 */
export default function UploadZone({ onFilesAccepted }) {
  const inputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [dragError, setDragError] = useState(null);

  const processFiles = useCallback((fileList) => {
    const files = Array.from(fileList);
    const valid = [];
    const errors = [];

    for (const file of files) {
      const { valid: ok, error } = validateImageFile(file);
      if (ok) valid.push(file);
      else errors.push(error);
    }

    setDragError(errors.length ? errors[0] : null);

    if (valid.length > 0) {
      onFilesAccepted(valid);
    }
  }, [onFilesAccepted]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
    setDragError(null);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const files = e.dataTransfer?.files;
    if (files && files.length > 0) processFiles(files);
  }, [processFiles]);

  const handleInputChange = useCallback((e) => {
    const files = e.target.files;
    if (files && files.length > 0) processFiles(files);
    // Reset so same file can be re-uploaded
    e.target.value = '';
  }, [processFiles]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      inputRef.current?.click();
    }
  }, []);

  return (
    <section className="upload-section">
      <div className="upload-hero">
        <h1 className="upload-headline">
          Compress images.<br />
          <span className="headline-accent">Keep the quality.</span>
        </h1>
        <p className="upload-subtext">
          Fast, private image compression that happens entirely in your browser.
        </p>
      </div>

      {/* Drop zone */}
      <div
        className={`drop-zone ${dragActive ? 'drag-active' : ''} ${dragError ? 'drag-error' : ''}`}
        onDragOver={handleDragOver}
        onDragEnter={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        onKeyDown={handleKeyDown}
        role="button"
        tabIndex={0}
        aria-label="Upload images by clicking or dragging and dropping"
      >
        <input
          ref={inputRef}
          type="file"
          accept={SUPPORTED_TYPES.join(',')}
          multiple
          onChange={handleInputChange}
          className="file-input-hidden"
          aria-hidden="true"
          tabIndex={-1}
        />

        <div className="drop-zone-content">
          {dragActive ? (
            <>
              <div className="drop-icon drop-icon-active" aria-hidden="true">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                  <circle cx="20" cy="20" r="19" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3"/>
                  <path d="M20 28V14M20 14L14 20M20 14L26 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <p className="drop-label">Drop images here</p>
            </>
          ) : (
            <>
              <div className="drop-icon" aria-hidden="true">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                  <rect x="1" y="1" width="38" height="38" rx="11" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 3"/>
                  <path d="M20 26V18M20 18L15 23M20 18L25 23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M13 29h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.4"/>
                </svg>
              </div>
              <p className="drop-label">
                Drag &amp; drop images here
              </p>
              <p className="drop-sublabel">or</p>
              <button
                className="browse-btn"
                type="button"
                onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }}
                aria-label="Browse and select image files"
              >
                Browse Files
              </button>
            </>
          )}
        </div>
      </div>

      {dragError && (
        <div className="upload-error" role="alert" aria-live="polite">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M8 1a7 7 0 100 14A7 7 0 008 1zm0 3a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 018 4zm0 8a1 1 0 110-2 1 1 0 010 2z"/></svg>
          {dragError}
        </div>
      )}

      <div className="upload-meta">
        <span className="meta-pill">JPG</span>
        <span className="meta-pill">JPEG</span>
        <span className="meta-pill">PNG</span>
        <span className="meta-pill">WEBP</span>
        <span className="meta-dot">·</span>
        <span className="meta-text">Max {MAX_FILE_SIZE_MB} MB per file</span>
      </div>

      {/* Privacy badge */}
      <div className="privacy-badge">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M8 1.5l6 2.25v4.5c0 3.54-2.56 6.49-6 7.15C4.56 14.75 2 11.79 2 8.25V3.75L8 1.5zm0 1.597L3.5 4.683v3.567c0 2.817 1.96 5.226 4.5 5.847 2.54-.621 4.5-3.03 4.5-5.847V4.683L8 3.097zM7.5 8v3h1V8h-1zm0-3v1.5h1V5h-1z" clipRule="evenodd"/>
        </svg>
        Your images never leave your device.
      </div>
    </section>
  );
}
