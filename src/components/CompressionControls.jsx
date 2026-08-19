import React from 'react';

const MODES = ['Balanced', 'Maximum Compression', 'High Quality', 'Custom'];
const FORMATS = ['Original', 'JPEG', 'PNG', 'WEBP'];

/**
 * Right-panel controls: quality, format, resize, and compression mode.
 *
 * Key behaviour:
 * - Dragging the quality slider automatically switches to "Custom" mode
 *   so the exact slider value is always respected (no mode overrides).
 * - A hint banner explains when a non-Custom mode would otherwise override
 *   the slider, giving the user a one-click escape.
 * - PNG output disables the quality slider with a clear "N/A (lossless)" label.
 */
export default function CompressionControls({ settings, onUpdate, imageItem, processing }) {
  const origW = imageItem?.originalWidth || '';
  const origH = imageItem?.originalHeight || '';

  // Detect effective output format
  const origMime = imageItem?.file?.type || '';
  const isOriginalPng = origMime === 'image/png';
  const effectiveFormat = settings.format === 'Original'
    ? (isOriginalPng ? 'PNG' : 'JPEG')
    : settings.format;
  const isPngOutput = effectiveFormat === 'PNG';

  const qualityDisabled = processing || isPngOutput;

  // When mode is not Custom, the slider value may be overridden internally
  const modeOverrides = !isPngOutput && settings.mode !== 'Custom';

  // Handle slider drag — always switches to Custom so slider value is exact
  function handleQualityChange(e) {
    const val = Number(e.target.value);
    if (settings.mode !== 'Custom') onUpdate('mode', 'Custom');
    onUpdate('quality', val);
  }

  return (
    <div className="controls-panel">
      {/* PNG lossless warning */}
      {isOriginalPng && settings.format === 'Original' && (
        <div className="png-warning-banner" role="alert">
          <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }}>
            <path d="M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0114.082 15H1.918a1.75 1.75 0 01-1.543-2.575zM8 5a.75.75 0 01.75.75v2.5a.75.75 0 01-1.5 0v-2.5A.75.75 0 018 5zm1 6a1 1 0 11-2 0 1 1 0 012 0z"/>
          </svg>
          <div>
            <p className="png-warning-title">PNG cannot be compressed smaller</p>
            <p className="png-warning-text">
              PNG is lossless — the quality slider has no effect and re-encoding often makes it <em>larger</em>.
            </p>
            <div className="png-warning-actions">
              <button className="png-suggest-btn" onClick={() => onUpdate('format', 'WEBP')} disabled={processing}>
                Convert to WEBP (best)
              </button>
              <button className="png-suggest-btn secondary" onClick={() => onUpdate('format', 'JPEG')} disabled={processing}>
                Convert to JPEG
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── COMPRESSION SECTION ── */}
      <div className="controls-section">
        <div className="section-header">
          <h3 className="section-title">Compression</h3>
        </div>

        {/* Mode buttons */}
        <div className="control-group">
          <label className="control-label" id="mode-label">Mode</label>
          <div className="mode-grid" role="group" aria-labelledby="mode-label">
            {MODES.map((m) => (
              <button
                key={m}
                className={`mode-btn ${settings.mode === m ? 'active' : ''}`}
                onClick={() => onUpdate('mode', m)}
                aria-pressed={settings.mode === m}
                disabled={processing || isPngOutput}
                title={isPngOutput ? 'Modes only apply to lossy formats (JPEG/WEBP)' : undefined}
              >
                {m === 'Maximum Compression' ? 'Max Compress' : m}
              </button>
            ))}
          </div>
        </div>

        {/* Quality slider */}
        <div className={`control-group ${qualityDisabled ? 'group-disabled' : ''}`}>
          <div className="control-label-row">
            <label className="control-label" htmlFor="quality-slider">Quality</label>
            {isPngOutput ? (
              <span className="control-value-na" title="PNG is lossless — quality has no effect">N/A (lossless)</span>
            ) : (
              <span className="control-value" aria-live="polite">{settings.quality}%</span>
            )}
          </div>

          {/* Override hint — shown when a preset mode would clamp the slider */}
          {modeOverrides && (
            <div className="mode-override-hint" role="status" aria-live="polite">
              <svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM0 8a8 8 0 1116 0A8 8 0 010 8zm9 3a1 1 0 11-2 0 1 1 0 012 0zm-.25-6.25a.75.75 0 00-1.5 0v3.5a.75.75 0 001.5 0v-3.5z"/>
              </svg>
              <span>
                <strong>{settings.mode}</strong> is active — drag the slider to override it automatically.
              </span>
            </div>
          )}

          <div className="slider-track-wrap">
            <input
              id="quality-slider"
              type="range"
              min={1}
              max={100}
              value={settings.quality}
              onChange={handleQualityChange}
              className="quality-slider"
              disabled={qualityDisabled}
              aria-label={isPngOutput ? 'Quality not applicable for PNG' : `Quality: ${settings.quality}%`}
              aria-valuemin={1}
              aria-valuemax={100}
              aria-valuenow={settings.quality}
            />
            <div className="slider-fill" style={{ width: `${settings.quality}%` }} />
          </div>

          {isPngOutput ? (
            <p className="quality-na-note">PNG is lossless — change format to WEBP or JPEG to reduce file size.</p>
          ) : (
            <div className="slider-labels">
              <span>Smaller file</span>
              <span>Better quality</span>
            </div>
          )}
        </div>
      </div>

      {/* ── FORMAT SECTION ── */}
      <div className="controls-section">
        <div className="section-header">
          <h3 className="section-title">Format</h3>
        </div>
        <div className="control-group">
          <label className="control-label" htmlFor="format-select">Output format</label>
          <select
            id="format-select"
            className="format-select"
            value={settings.format}
            onChange={(e) => onUpdate('format', e.target.value)}
            disabled={processing}
            aria-label="Output format"
          >
            {FORMATS.map((f) => (
              <option key={f} value={f}>{f === 'Original' ? 'Original (keep format)' : f}</option>
            ))}
          </select>
          {settings.format === 'PNG' && (
            <p className="format-note">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM0 8a8 8 0 1116 0A8 8 0 010 8zm9 3a1 1 0 11-2 0 1 1 0 012 0zm-.25-6.25a.75.75 0 00-1.5 0v3.5a.75.75 0 001.5 0v-3.5z"/>
              </svg>
              PNG is lossless — quality slider has no effect. Use WEBP or JPEG for smaller files.
            </p>
          )}
        </div>
      </div>

      {/* ── RESIZE SECTION ── */}
      <div className="controls-section">
        <div className="section-header">
          <h3 className="section-title">Resize</h3>
          {imageItem && (
            <span className="section-hint">{origW} × {origH} px</span>
          )}
        </div>
        <div className="control-group">
          <div className="resize-grid">
            <div className="resize-field">
              <label className="control-label" htmlFor="width-input">Width (px)</label>
              <input
                id="width-input"
                type="number"
                className="resize-input"
                placeholder={origW || 'auto'}
                value={settings.width}
                min={1}
                max={16384}
                onChange={(e) => onUpdate('width', e.target.value)}
                disabled={processing}
                aria-label="Width in pixels"
              />
            </div>
            <div className="resize-field">
              <label className="control-label" htmlFor="height-input">Height (px)</label>
              <input
                id="height-input"
                type="number"
                className="resize-input"
                placeholder={origH || 'auto'}
                value={settings.height}
                min={1}
                max={16384}
                onChange={(e) => onUpdate('height', e.target.value)}
                disabled={processing}
                aria-label="Height in pixels"
              />
            </div>
          </div>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={settings.maintainAspectRatio}
              onChange={(e) => onUpdate('maintainAspectRatio', e.target.checked)}
              disabled={processing}
              aria-label="Maintain aspect ratio"
            />
            <span className="checkbox-custom" aria-hidden="true" />
            Maintain aspect ratio
          </label>

          {(settings.width || settings.height) && (
            <button
              className="reset-size-btn"
              onClick={() => { onUpdate('width', ''); onUpdate('height', ''); }}
              disabled={processing}
              aria-label="Reset to original dimensions"
            >
              Reset to original
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
