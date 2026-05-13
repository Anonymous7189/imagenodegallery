import React, { memo, useState, useRef, useEffect } from 'react';
import { Handle, Position } from '@xyflow/react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';

const PhotoNode = ({ data, selected }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const images = data.images || [];
  const total = images.length;
  
  // Ref to prevent scrolling the whole page while hovering the image
  const imageContainerRef = useRef(null);

  useEffect(() => {
    const container = imageContainerRef.current;
    if (!container) return;

    const handleWheel = (e) => {
      // Prevent zooming the graph when scrolling over the node
      e.preventDefault();
      e.stopPropagation();

      if (total <= 1) return;

      if (e.deltaY > 0) {
        // Scroll down -> Next image
        setCurrentIndex((prev) => (prev + 1) % total);
      } else {
        // Scroll up -> Prev image
        setCurrentIndex((prev) => (prev - 1 + total) % total);
      }
    };

    // We use passive: false so we can call e.preventDefault()
    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, [total]);

  if (total === 0) return null;

  const currentImg = images[currentIndex];

  return (
    <div 
      className={`glass-panel ${selected ? 'selected' : ''}`}
      style={{
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '260px',
        transition: 'all 0.3s ease',
        boxShadow: selected 
          ? '0 0 0 2px var(--accent-color), 0 8px 32px 0 rgba(102, 252, 241, 0.4)' 
          : '0 8px 32px 0 rgba(0, 0, 0, 0.3)',
        transform: selected ? 'scale(1.05)' : 'scale(1)',
        borderRadius: '16px'
      }}
    >
      <Handle type="target" position={Position.Top} style={{ background: 'var(--accent-color)', width: '8px', height: '8px', border: 'none' }} />
      
      {/* 
        The "nowheel" class tells React Flow to ignore scroll/zoom events on this element.
        The "nodrag" class tells React Flow you can't drag the node by clicking the image.
      */}
      <div 
        ref={imageContainerRef}
        className="nowheel nodrag"
        style={{
          width: '100%',
          aspectRatio: '1',
          borderRadius: '8px',
          overflow: 'hidden',
          position: 'relative',
          marginBottom: '12px',
          backgroundColor: 'rgba(0,0,0,0.5)'
        }}
      >
        <div style={{
          width: '100%',
          height: '100%',
          backgroundImage: `url(${currentImg.url})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          transition: 'background-image 0.2s ease-in-out'
        }} />

        {/* Hover overlay with buttons */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.3)',
          opacity: 0,
          transition: 'opacity 0.2s ease',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px'
        }}
        onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
        onMouseLeave={(e) => e.currentTarget.style.opacity = 0}
        >
          {total > 1 ? (
            <>
              <button 
                className="glass-button secondary" 
                style={{ padding: '4px', background: 'rgba(11,12,16,0.6)', border: 'none' }}
                onClick={(e) => { e.stopPropagation(); setCurrentIndex((prev) => (prev - 1 + total) % total); }}
              >
                <ChevronLeft size={20} />
              </button>
              
              <button 
                className="glass-button secondary" 
                style={{ padding: '8px', background: 'var(--accent-color)', color: '#000', border: 'none', borderRadius: '50%' }}
                onClick={(e) => { e.stopPropagation(); if(data.onOpen) data.onOpen(currentIndex); }}
              >
                <Maximize2 size={20} />
              </button>

              <button 
                className="glass-button secondary" 
                style={{ padding: '4px', background: 'rgba(11,12,16,0.6)', border: 'none' }}
                onClick={(e) => { e.stopPropagation(); setCurrentIndex((prev) => (prev + 1) % total); }}
              >
                <ChevronRight size={20} />
              </button>
            </>
          ) : (
            <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
              <button 
                className="glass-button secondary" 
                style={{ padding: '8px', background: 'var(--accent-color)', color: '#000', border: 'none', borderRadius: '50%' }}
                onClick={(e) => { e.stopPropagation(); if(data.onOpen) data.onOpen(currentIndex); }}
              >
                <Maximize2 size={20} />
              </button>
            </div>
          )}
        </div>

        {/* Scroll indicator badge */}
        {total > 1 && (
          <div style={{
            position: 'absolute',
            bottom: '8px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(11, 12, 16, 0.8)',
            padding: '4px 12px',
            borderRadius: '12px',
            fontSize: '0.75rem',
            color: '#fff',
            pointerEvents: 'none'
          }}>
            {currentIndex + 1} / {total}
          </div>
        )}
      </div>

      <div style={{ textAlign: 'center', width: '100%' }}>
        <h3 style={{ 
          fontSize: '1rem', 
          margin: '0 0 4px 0', 
          whiteSpace: 'nowrap', 
          overflow: 'hidden', 
          textOverflow: 'ellipsis',
          fontWeight: 'bold'
        }}>
          {data.title}
        </h3>
        <p style={{ 
          fontSize: '0.8rem', 
          color: 'var(--text-secondary)',
          margin: 0 
        }}>
          {total} photo{total !== 1 ? 's' : ''} (Scroll to browse)
        </p>
      </div>

      <Handle type="source" position={Position.Bottom} style={{ background: 'var(--accent-color)', width: '8px', height: '8px', border: 'none' }} />
    </div>
  );
};

export default memo(PhotoNode);
