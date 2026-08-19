import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header.jsx';
import UploadZone from './components/UploadZone.jsx';
import ImageWorkspace from './components/ImageWorkspace.jsx';
import { validateImageFile } from './utils/imageValidation.js';

function getInitialTheme() {
  try {
    const stored = localStorage.getItem('imageshrink-theme');
    if (stored === 'light' || stored === 'dark') return stored;
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {}
  return 'dark';
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [files, setFiles] = useState([]); // accepted image files

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('imageshrink-theme', theme); } catch {}
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleFilesAccepted = useCallback((newFiles) => {
    // Validate again for safety
    const valid = newFiles.filter((f) => validateImageFile(f).valid);
    if (valid.length > 0) setFiles(valid);
  }, []);

  const handleAddMore = useCallback((moreFiles) => {
    if (moreFiles.length === 0) {
      // User clicked "new upload" — reset
      setFiles([]);
      return;
    }
    setFiles((prev) => {
      // Merge, avoid duplicates by name+size
      const existing = new Set(prev.map((f) => `${f.name}-${f.size}`));
      const novel = moreFiles.filter((f) => !existing.has(`${f.name}-${f.size}`));
      return [...prev, ...novel];
    });
  }, []);

  const hasFiles = files.length > 0;

  return (
    <div className="app-root">
      <Header theme={theme} onToggleTheme={toggleTheme} />
      <main className="app-main">
        {!hasFiles ? (
          <UploadZone onFilesAccepted={handleFilesAccepted} />
        ) : (
          <ImageWorkspace files={files} onAddMore={handleAddMore} />
        )}
      </main>
      <footer className="app-footer">
        <p>
          Developed by Praneeth · All processing happens in your browser · No data ever leaves your device
        </p>
      </footer>
    </div>
  );
}
