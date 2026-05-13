import React, { useState } from 'react';
import FolderSelector from './components/FolderSelector';
import GraphViewer from './components/GraphViewer';
import Lightbox from './components/Lightbox';
import { Network, ArrowLeft } from 'lucide-react';
import './App.css';

function App() {
  const [images, setImages] = useState(null);
  const [lightboxData, setLightboxData] = useState(null);

  const handleReset = () => {
    setImages(null);
    setLightboxData(null);
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-container">
          <Network className="logo-icon" size={28} />
          <h1 className="logo-text">MemoryGraph</h1>
        </div>
        
        {images && (
          <button 
            className="glass-button secondary" 
            onClick={handleReset}
            style={{ padding: '8px 16px', fontSize: '0.9rem' }}
          >
            <ArrowLeft size={16} />
            Choose Another Folder
          </button>
        )}
      </header>

      {!images ? (
        <FolderSelector onProcessed={setImages} />
      ) : (
        <GraphViewer images={images} onOpenGroup={(group, index) => setLightboxData({ group, index })} />
      )}

      {lightboxData && (
        <Lightbox 
          group={lightboxData.group} 
          initialIndex={lightboxData.index} 
          onClose={() => setLightboxData(null)} 
        />
      )}
    </div>
  );
}

export default App;
