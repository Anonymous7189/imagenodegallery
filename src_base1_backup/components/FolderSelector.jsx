import React, { useState, useRef } from 'react';
import { FolderOpen, Image as ImageIcon, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { processImagesFromFiles } from '../utils/imageProcessor';

export default function FolderSelector({ onProcessed }) {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stats, setStats] = useState({ current: 0, total: 0 });
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  // Fallback for browsers that don't support showDirectoryPicker
  const handleFallbackSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    // Filter for images
    const imageFiles = files.filter(f => f.name.match(/\.(jpe?g|png|webp|heic|heif|gif|bmp|tiff)$/i));
    
    if (imageFiles.length === 0) {
      setError(`Found ${files.length} files, but no compatible images (.jpg, .png, etc).`);
      return;
    }

    startProcessing(imageFiles);
  };

  const handleSelectFolder = async () => {
    try {
      setError(null);
      // Try using the modern API first
      if ('showDirectoryPicker' in window) {
        const dirHandle = await window.showDirectoryPicker({
          id: 'image-viewer-dir',
          mode: 'read'
        });
        
        setLoading(true);
        // Recursively get all files, including non-images just to check total count
        const allFiles = await getFilesRecursively(dirHandle, '', false);
        const imageEntries = allFiles.filter(e => e.name.match(/\.(jpe?g|png|webp|heic|heif|gif|bmp|tiff)$/i));
        
        if (imageEntries.length === 0) {
          setError(`Found ${allFiles.length} files in the folder, but no compatible images.`);
          setLoading(false);
          return;
        }

        const files = await Promise.all(imageEntries.map(entry => entry.handle.getFile()));
        startProcessing(files);
      } else {
        // Fallback to hidden input click
        fileInputRef.current.click();
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error(err);
        // If it failed, try the fallback
        fileInputRef.current.click();
      }
      setLoading(false);
    }
  };

  async function getFilesRecursively(dirHandle, path = '', filterImages = true) {
    let files = [];
    for await (const entry of dirHandle.values()) {
      if (entry.kind === 'file') {
        if (!filterImages || entry.name.match(/\.(jpe?g|png|webp|heic|heif|gif|bmp|tiff)$/i)) {
          files.push({ handle: entry, path: `${path}/${entry.name}`, name: entry.name });
        }
      } else if (entry.kind === 'directory') {
        const nestedFiles = await getFilesRecursively(entry, `${path}/${entry.name}`, filterImages);
        files.push(...nestedFiles);
      }
    }
    return files;
  }

  const startProcessing = async (files) => {
    setLoading(true);
    setError(null);
    try {
      const processedImages = await processImagesFromFiles(files, (pct, current, total) => {
        setProgress(pct);
        setStats({ current, total });
      });
      onProcessed(processedImages);
    } catch (err) {
      console.error(err);
      setError('An error occurred while processing the images.');
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      width: '100vw',
      padding: '20px'
    }}>
      <input 
        type="file" 
        ref={fileInputRef} 
        style={{ display: 'none' }} 
        webkitdirectory="true" 
        directory="true" 
        multiple 
        onChange={handleFallbackSelect}
      />
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel"
        style={{
          padding: '48px',
          maxWidth: '500px',
          width: '100%',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '24px'
        }}
      >
        <div style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          background: 'rgba(102, 252, 241, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '8px'
        }}>
          <ImageIcon size={40} color="var(--accent-color)" />
        </div>
        
        <div>
          <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>Memory Graph</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.5' }}>
            Select a local folder containing your images. We will automatically group them by date, location, or camera.
          </p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(255, 74, 74, 0.1)',
            color: 'var(--error)',
            padding: '12px 16px',
            borderRadius: '8px',
            fontSize: '0.9rem',
            border: '1px solid rgba(255, 74, 74, 0.3)'
          }}>
            {error}
          </div>
        )}

        {!loading ? (
          <button className="glass-button" onClick={handleSelectFolder}>
            <FolderOpen size={20} />
            Select Image Folder
          </button>
        ) : (
          <div style={{ width: '100%', marginTop: '16px' }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              gap: '12px',
              marginBottom: '16px',
              color: 'var(--accent-color)'
            }}>
              <Loader2 className="animate-spin" size={24} style={{ animation: 'spin 2s linear infinite' }} />
              <span style={{ fontWeight: 500 }}>Processing Images...</span>
            </div>
            
            <div style={{
              width: '100%',
              height: '6px',
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '3px',
              overflow: 'hidden'
            }}>
              <div style={{
                height: '100%',
                background: 'var(--accent-color)',
                width: `${progress}%`,
                transition: 'width 0.2s ease-out'
              }} />
            </div>
            <p style={{ 
              marginTop: '8px', 
              fontSize: '0.85rem', 
              color: 'var(--text-secondary)' 
            }}>
              {stats.current} / {stats.total} files processed
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
