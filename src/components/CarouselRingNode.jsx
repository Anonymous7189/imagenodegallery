import React, { memo, useState, useRef, useEffect } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Maximize2 } from 'lucide-react';

const CarouselRingNode = ({ data, selected }) => {
  const [rotation, setRotation] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const images = data.images ? data.images.slice(0, 60) : []; // Cap at 60 for performance
  const total = images.length;
  
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheel = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (total <= 1) return;

      const angleStep = 360 / total;
      
      if (e.deltaY > 0) {
        setRotation((prev) => prev - angleStep);
      } else {
        setRotation((prev) => prev + angleStep);
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    
    // Intersection Observer for Lazy Loading
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setIsVisible(true);
      } else {
        // Unmount heavy images when completely off-screen to save memory
        setIsVisible(false);
      }
    }, { rootMargin: '800px' });
    
    observer.observe(container);

    return () => {
      container.removeEventListener('wheel', handleWheel);
      observer.disconnect();
    };
  }, [total]);

  if (total === 0) return null;

  const radius = 200 + Math.sqrt(total) * 10;
  const diameter = radius * 2 + 100; // 100px padding for the expanded images

  return (
    <div 
      className={`glass-panel ${selected ? 'selected' : ''}`}
      style={{
        width: `${diameter}px`,
        height: `${diameter}px`,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        background: 'rgba(11, 12, 16, 0.4)',
        boxShadow: selected 
          ? '0 0 0 2px var(--accent-color), inset 0 0 40px rgba(102, 252, 241, 0.2)' 
          : 'inset 0 0 20px rgba(0,0,0,0.5)',
        transition: 'all 0.3s ease',
      }}
    >
      <Handle type="target" position={Position.Top} style={{ background: 'transparent', border: 'none' }} />
      <Handle type="target" position={Position.Bottom} style={{ background: 'transparent', border: 'none' }} />
      <Handle type="target" position={Position.Left} style={{ background: 'transparent', border: 'none' }} />
      <Handle type="target" position={Position.Right} style={{ background: 'transparent', border: 'none' }} />
      
      {/* Central Title */}
      <div style={{
        position: 'absolute',
        textAlign: 'center',
        zIndex: 50,
        pointerEvents: 'none'
      }}>
        <h3 style={{ 
          fontSize: '1.2rem', 
          margin: 0, 
          color: 'var(--accent-color)',
          textShadow: '0 2px 4px rgba(0,0,0,0.8)'
        }}>
          {data.title}
        </h3>
        <p style={{ 
          margin: 0, 
          fontSize: '0.8rem', 
          color: 'var(--text-secondary)' 
        }}>
          {total} photo{total !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Rotating Container */}
      <div 
        ref={containerRef}
        className="nowheel nodrag"
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          transform: `rotate(${rotation}deg)`,
          transition: 'transform 0.3s cubic-bezier(0.25, 0.1, 0.25, 1)',
          borderRadius: '50%'
        }}
      >
        {/* Draw Wires from Center using SVG */}
        {isVisible && (
          <svg style={{ position: 'absolute', width: '100%', height: '100%', top: 0, left: 0, pointerEvents: 'none' }}>
            {images.map((img, i) => {
              const angleStep = 360 / total;
              const angle = i * angleStep;
              const rad = (angle * Math.PI) / 180;
              const cx = diameter / 2;
              const cy = diameter / 2;
              const x2 = cx + radius * Math.cos(rad);
              const y2 = cy + radius * Math.sin(rad);
              return (
                <line 
                  key={`wire-${i}`} 
                  x1={cx} y1={cy} 
                  x2={x2} y2={y2} 
                  stroke="rgba(102, 252, 241, 0.3)" 
                  strokeWidth="1.5" 
                />
              );
            })}
          </svg>
        )}

        {/* Orbiting Images */}
        {isVisible && images.map((img, i) => {
          const angleStep = 360 / total;
          const initialAngle = i * angleStep;
          
          // Calculate absolute angle on screen to determine if it's the "active" right-most spot
          // Right-most spot means absolute angle is near 0 or 360 or multiples of 360.
          const absoluteAngle = (initialAngle + rotation) % 360;
          let normalizedAngle = absoluteAngle;
          if (normalizedAngle < 0) normalizedAngle += 360;
          if (normalizedAngle > 180) normalizedAngle -= 360;
          
          // It's active if it is the closest image to 0 degrees
          const isActive = Math.abs(normalizedAngle) <= angleStep / 2.001;

          return (
            <div
              key={img.id}
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                // Position it radially
                transform: `rotate(${initialAngle}deg) translateX(${radius}px)`,
                width: 0,
                height: 0,
              }}
            >
              {/* Actual Image Node that Counter-Rotates */}
              <div 
                style={{
                  position: 'absolute',
                  // Counter-rotate so image stays upright
                  transform: `translate(-50%, -50%) rotate(${-initialAngle - rotation}deg) scale(${isActive ? 2.5 : 1})`,
                  width: '50px',
                  height: '50px',
                  backgroundImage: `url(${img.url})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  borderRadius: '12px',
                  boxShadow: isActive ? '0 10px 30px rgba(0,0,0,0.8)' : '0 4px 10px rgba(0,0,0,0.5)',
                  border: isActive ? '2px solid var(--accent-color)' : '1px solid rgba(255,255,255,0.1)',
                  transition: 'all 0.3s cubic-bezier(0.25, 0.1, 0.25, 1)',
                  zIndex: isActive ? 100 : 10,
                  cursor: 'pointer',
                  overflow: 'hidden'
                }}
              >
                {/* Expand Overlay */}
                <div style={{
                  position: 'absolute',
                  top: 0, left: 0, right: 0, bottom: 0,
                  background: 'rgba(0,0,0,0.5)',
                  opacity: 0,
                  transition: 'opacity 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                onMouseLeave={(e) => e.currentTarget.style.opacity = 0}
                onClick={(e) => {
                  e.stopPropagation();
                  if (data.onOpen) data.onOpen(i); // i is the index in the group
                }}
                >
                  <Maximize2 size={isActive ? 16 : 12} color="#fff" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Handle type="source" position={Position.Top} style={{ background: 'transparent', border: 'none' }} />
      <Handle type="source" position={Position.Bottom} style={{ background: 'transparent', border: 'none' }} />
      <Handle type="source" position={Position.Left} style={{ background: 'transparent', border: 'none' }} />
      <Handle type="source" position={Position.Right} style={{ background: 'transparent', border: 'none' }} />
    </div>
  );
};

export default memo(CarouselRingNode);
