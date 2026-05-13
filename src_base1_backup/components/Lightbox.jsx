import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

export default function Lightbox({ group, initialIndex, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex || 0);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, group.images.length]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % group.images.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + group.images.length) % group.images.length);
  };

  if (!group || !group.images[currentIndex]) return null;

  const currentImage = group.images[currentIndex];

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(11, 12, 16, 0.95)',
          backdropFilter: 'blur(20px)',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Top Bar */}
        <div style={{ 
          position: 'absolute', 
          top: 0, left: 0, right: 0, 
          padding: '24px', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'flex-start',
          zIndex: 10
        }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', margin: 0, textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>{group.title}</h2>
            <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0 0', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
              Image {currentIndex + 1} of {group.images.length}
              {currentImage.camera && currentImage.camera !== 'Unknown Camera' ? ` • ${currentImage.camera}` : ''}
            </p>
          </div>
          
          <button 
            className="glass-button secondary"
            onClick={onClose}
            style={{ padding: '8px', borderRadius: '50%' }}
          >
            <X size={24} />
          </button>
        </div>

        {/* Image Container */}
        <div style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '80px 60px',
          position: 'relative'
        }}>
          <motion.img
            key={currentImage.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            src={currentImage.url}
            alt={currentImage.name}
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              objectFit: 'contain',
              borderRadius: '8px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)'
            }}
          />
        </div>

        {/* Navigation Buttons */}
        {group.images.length > 1 && (
          <>
            <button 
              className="glass-button secondary"
              onClick={(e) => { e.stopPropagation(); handlePrev(); }}
              style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', padding: '12px', borderRadius: '50%', zIndex: 10 }}
            >
              <ChevronLeft size={32} />
            </button>

            <button 
              className="glass-button secondary"
              onClick={(e) => { e.stopPropagation(); handleNext(); }}
              style={{ position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)', padding: '12px', borderRadius: '50%', zIndex: 10 }}
            >
              <ChevronRight size={32} />
            </button>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
