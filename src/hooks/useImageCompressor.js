import { useState, useEffect, useCallback, useRef } from 'react';
import { compressImage } from '../utils/imageCompression.js';
import { formatBytes, getExtensionForMime } from '../utils/imageValidation.js';

const DEFAULT_SETTINGS = {
  quality: 80,
  format: 'Original',
  mode: 'Custom',
  width: '',
  height: '',
  maintainAspectRatio: true,
};

function loadPrefs() {
  try {
    const stored = localStorage.getItem('imageshrink-prefs');
    if (stored) return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
  } catch {}
  return DEFAULT_SETTINGS;
}

function savePrefs(prefs) {
  try {
    localStorage.setItem('imageshrink-prefs', JSON.stringify({
      quality: prefs.quality,
      format: prefs.format,
      mode: prefs.mode,
      maintainAspectRatio: prefs.maintainAspectRatio,
    }));
  } catch {}
}

/**
 * Core hook for managing compression of a single image.
 */
export function useImageCompressor() {
  const [settings, setSettings] = useState(loadPrefs);
  const [imageItem, setImageItem] = useState(null); // { file, originalUrl, originalSize, originalWidth, originalHeight }
  const [result, setResult] = useState(null); // { blob, url, width, height, mime, size }
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);

  const abortRef = useRef(false);
  const prevResultUrl = useRef(null);

  // Clean up old object URLs
  const revokeResult = useCallback(() => {
    if (prevResultUrl.current) {
      URL.revokeObjectURL(prevResultUrl.current);
      prevResultUrl.current = null;
    }
  }, []);

  // Compress whenever settings or image changes
  const compress = useCallback(async (file, currentSettings) => {
    if (!file) return;

    abortRef.current = false;
    setProcessing(true);
    setError(null);

    try {
      const opts = {
        quality: currentSettings.quality,
        format: currentSettings.format,
        mode: currentSettings.mode,
        width: currentSettings.width ? Number(currentSettings.width) : null,
        height: currentSettings.height ? Number(currentSettings.height) : null,
      };

      const res = await compressImage(file, opts);

      if (abortRef.current) return;

      revokeResult();

      const url = URL.createObjectURL(res.blob);
      prevResultUrl.current = url;

      setResult({
        blob: res.blob,
        url,
        width: res.width,
        height: res.height,
        mime: res.mime,
        size: res.blob.size,
      });
    } catch (err) {
      if (!abortRef.current) {
        setError(err.message || 'Compression failed.');
      }
    } finally {
      if (!abortRef.current) {
        setProcessing(false);
      }
    }
  }, [revokeResult]);

  // Re-compress when settings change
  useEffect(() => {
    if (imageItem?.file) {
      compress(imageItem.file, settings);
    }
    savePrefs(settings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings, imageItem]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      abortRef.current = true;
      revokeResult();
    };
  }, [revokeResult]);

  const loadFile = useCallback(async (file) => {
    abortRef.current = true;
    revokeResult();
    setResult(null);
    setError(null);

    // Get original dimensions
    const originalUrl = URL.createObjectURL(file);
    const img = new Image();
    await new Promise((resolve) => {
      img.onload = resolve;
      img.onerror = resolve;
      img.src = originalUrl;
    });

    const w = img.naturalWidth || 0;
    const h = img.naturalHeight || 0;

    setImageItem({
      file,
      originalUrl,
      originalSize: file.size,
      originalWidth: w,
      originalHeight: h,
    });

    // Reset width/height in settings to original
    setSettings((prev) => ({ ...prev, width: '', height: '' }));
  }, [revokeResult]);

  const clearImage = useCallback(() => {
    abortRef.current = true;
    if (imageItem?.originalUrl) URL.revokeObjectURL(imageItem.originalUrl);
    revokeResult();
    setImageItem(null);
    setResult(null);
    setError(null);
  }, [imageItem, revokeResult]);

  const updateSetting = useCallback((key, value) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: value };

      // Aspect ratio enforcement for width/height (only when value is non-empty)
      if (
        imageItem &&
        imageItem.originalWidth > 0 &&
        imageItem.originalHeight > 0 &&
        prev.maintainAspectRatio &&
        value !== ''
      ) {
        const ratio = imageItem.originalWidth / imageItem.originalHeight;
        if (key === 'width') {
          const n = Number(value);
          if (!isNaN(n) && n > 0) next.height = String(Math.round(n / ratio));
        } else if (key === 'height') {
          const n = Number(value);
          if (!isNaN(n) && n > 0) next.width = String(Math.round(n * ratio));
        }
      }

      return next;
    });
  }, [imageItem]);

  const savings = result && imageItem
    ? {
        bytes: Math.max(0, imageItem.originalSize - result.size),
        percent: imageItem.originalSize > 0
          ? Math.max(0, Math.round(((imageItem.originalSize - result.size) / imageItem.originalSize) * 100))
          : 0,
      }
    : null;

  const downloadResult = useCallback(() => {
    if (!result || !imageItem) return;
    const ext = getExtensionForMime(result.mime);
    const baseName = imageItem.file.name.replace(/\.[^.]+$/, '');
    const filename = `${baseName}-compressed.${ext}`;
    const a = document.createElement('a');
    a.href = result.url;
    a.download = filename;
    a.click();
  }, [result, imageItem]);

  return {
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
  };
}
