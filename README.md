# Pixelzip

> **Compress images. Keep the quality.**

A fast, private, browser-based image compressor — no uploads, no servers, no data leaving your device.

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## Features

- **100% Private** — All compression happens locally in your browser. Your images are never uploaded to any server.
- **Real Compression** — Uses the browser native Canvas API to genuinely compress images.
- **Full Control** — Adjust quality (1-100%), output format, and resize dimensions.
- **Before / After Slider** — Drag to compare the original and compressed image side by side.
- **Batch Processing** — Upload multiple images, compress them all, and download as a ZIP file.
- **Dark / Light Mode** — Theme toggle with localStorage persistence.
- **Fully Responsive** — Works seamlessly on desktop, tablet, and mobile.

---

## Live Demo

[Visit Pixelzip](https://pixelzip.vercel.app)

---

## Tech Stack

| Technology | Purpose |
|---|---|
| React 18 | UI framework |
| Vite 5 | Build tool and dev server |
| Canvas API | Core image compression engine |
| Blob API | File handling and download |
| JSZip | Client-side ZIP generation |
| CSS Custom Properties | Design system and theming |

---

## Project Structure

```
src/
+-- components/
¦   +-- Header.jsx               # Logo, theme toggle, nav
¦   +-- UploadZone.jsx           # Drag and drop / click-to-browse
¦   +-- ImageWorkspace.jsx       # Single and multi-image layout
¦   +-- ComparisonSlider.jsx     # Before/after draggable slider
¦   +-- CompressionControls.jsx  # Quality, format, resize controls
¦   +-- ImageStats.jsx           # Original vs compressed stats
¦   +-- ImageQueue.jsx           # Multi-image queue + ZIP download
+-- hooks/
¦   +-- useImageCompressor.js    # Compression state and lifecycle
+-- utils/
¦   +-- imageCompression.js      # Canvas API compression engine
¦   +-- imageValidation.js       # File validation and MIME helpers
+-- App.jsx                      # Root component
+-- index.css                    # Full design system
```

---

## Run Locally

```bash
# Clone the repository
git clone https://github.com/P-SaiPraneeth/Pixelzip.git

# Navigate to the project folder
cd Pixelzip

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open http://localhost:5173 in your browser.

---

## Build for Production

```bash
npm run build
```

The output will be in the `dist/` folder.

---

## How It Works

All compression is done using browser-native APIs — no third-party image processing libraries needed:

1. User drops or selects an image file.
2. File is loaded via `URL.createObjectURL()` into an `HTMLImageElement`.
3. Image is drawn onto an offscreen `<canvas>` at the target dimensions.
4. `canvas.toBlob(mime, quality)` compresses and returns the actual compressed Blob.
5. Stats (size, dimensions) are read directly from the real Blob.
6. Download is triggered via a programmatic anchor tag click.

> **PNG Note:** PNG is a lossless format — the quality slider does not apply. Convert to WEBP or JPEG for significant size reduction.

---

## Supported Formats

| Format | Compression | Notes |
|---|---|---|
| JPEG | Lossy | Best for photos |
| WEBP | Lossy | Best overall — smallest size |
| PNG | Lossless | Quality slider has no effect |

---

## Developed By

**Praneeth** — [GitHub](https://github.com/P-SaiPraneeth)

---

## License

This project is open source and available under the [MIT License](LICENSE).
