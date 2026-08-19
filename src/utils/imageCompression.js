/**
 * Core image compression engine using Canvas API.
 * All processing happens in the browser — no server, no uploads.
 */

/**
 * Load a File or Blob as an HTMLImageElement.
 */
export function loadImage(source) {
  return new Promise((resolve, reject) => {
    const url = source instanceof File || source instanceof Blob
      ? URL.createObjectURL(source)
      : source;

    const img = new Image();
    img.onload = () => {
      if (!(source instanceof File) && !(source instanceof Blob)) {
        // External URL — no revoke needed
      }
      resolve({ img, url });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to decode image. The file may be corrupted.'));
    };
    img.src = url;
  });
}

/**
 * Get compression quality based on mode and user quality value.
 */
function resolveQuality(mode, quality) {
  switch (mode) {
    case 'Maximum Compression': return Math.min(quality, 40) / 100;
    case 'High Quality': return Math.max(quality, 85) / 100;
    case 'Balanced': return Math.max(Math.min(quality, 75), 50) / 100;
    case 'Custom':
    default: return quality / 100;
  }
}

/**
 * Compress an image file using the Canvas API.
 * Returns a Blob of the compressed image.
 *
 * @param {File} file - The original image file
 * @param {object} options
 * @param {number} options.quality - 1–100
 * @param {string} options.format - 'Original' | 'JPEG' | 'PNG' | 'WEBP'
 * @param {number|null} options.width - target width (null = original)
 * @param {number|null} options.height - target height (null = original)
 * @param {string} options.mode - compression mode
 * @param {function} [options.onProgress] - progress callback
 */
export async function compressImage(file, options = {}) {
  const {
    quality = 80,
    format = 'Original',
    width: targetWidth = null,
    height: targetHeight = null,
    mode = 'Custom',
  } = options;

  const { img, url } = await loadImage(file);

  try {
    const originalWidth = img.naturalWidth;
    const originalHeight = img.naturalHeight;

    if (originalWidth === 0 || originalHeight === 0) {
      throw new Error('Image has invalid dimensions.');
    }

    // Determine output dimensions
    let outWidth = originalWidth;
    let outHeight = originalHeight;

    if (targetWidth && targetWidth > 0) {
      outWidth = Math.round(targetWidth);
    }
    if (targetHeight && targetHeight > 0) {
      outHeight = Math.round(targetHeight);
    }

    // Clamp to reasonable max to prevent canvas memory issues
    const MAX_DIM = 16384;
    outWidth = Math.min(outWidth, MAX_DIM);
    outHeight = Math.min(outHeight, MAX_DIM);

    // Determine output MIME
    let outMime;
    switch (format) {
      case 'JPEG': outMime = 'image/jpeg'; break;
      case 'PNG': outMime = 'image/png'; break;
      case 'WEBP': outMime = 'image/webp'; break;
      default: outMime = file.type || 'image/jpeg';
    }

    // PNG doesn't support quality — use max quality
    const resolvedQuality = outMime === 'image/png'
      ? 1.0
      : resolveQuality(mode, quality);

    // Draw on canvas
    const canvas = document.createElement('canvas');
    canvas.width = outWidth;
    canvas.height = outHeight;
    const ctx = canvas.getContext('2d');

    // Fill white background for JPEG (no transparency)
    if (outMime === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, outWidth, outHeight);
    }

    ctx.drawImage(img, 0, 0, outWidth, outHeight);

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => {
          if (b) resolve(b);
          else reject(new Error('Canvas compression failed.'));
        },
        outMime,
        resolvedQuality
      );
    });

    return {
      blob,
      width: outWidth,
      height: outHeight,
      mime: outMime,
      originalWidth,
      originalHeight,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}
