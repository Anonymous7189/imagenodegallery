import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export default function GroupGallery({ group, onClose }) {
  if (!group) return null;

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
          zIndex: 100,
          display: 'flex',
          flexDirection: 'column',
          padding: '24px',
          overflowY: 'auto'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 style={{ fontSize: '2rem', margin: 0 }}>{group.title}</h2>
            <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
              {group.images.length} photos
              {group.camera && group.camera !== 'Unknown Camera' ? ` • ${group.camera}` : ''}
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

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
          gap: '16px',
          width: '100%',
          maxWidth: '1400px',
          margin: '0 auto'
        }}>
          {group.images.map((img, idx) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              key={idx} 
              className="glass-panel"
              style={{
                width: '100%',
                aspectRatio: '1',
                backgroundImage: `url(${img.url})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'transform 0.2s ease',
              }}
              onMouseEnter={(e) => e.target.style.transform = 'scale(1.02)'}
              onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
              onClick={() => window.open(img.url, '_blank')}
            />
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
