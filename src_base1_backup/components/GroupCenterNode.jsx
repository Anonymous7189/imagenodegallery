import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

const GroupCenterNode = ({ data, selected }) => {
  return (
    <div 
      className={`glass-panel ${selected ? 'selected' : ''}`}
      style={{
        padding: '12px 24px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: '150px',
        background: 'var(--accent-color)',
        color: '#0B0C10',
        transition: 'all 0.3s ease',
        boxShadow: selected 
          ? '0 0 0 2px #fff, 0 8px 32px 0 rgba(102, 252, 241, 0.6)' 
          : '0 8px 32px 0 rgba(102, 252, 241, 0.2)',
        transform: selected ? 'scale(1.05)' : 'scale(1)',
        borderRadius: '24px',
        cursor: 'pointer'
      }}
      onClick={() => {
        if (data.onOpen) data.onOpen();
      }}
    >
      <Handle type="target" position={Position.Top} style={{ background: '#0B0C10', width: '8px', height: '8px', border: 'none' }} />
      <Handle type="target" position={Position.Bottom} style={{ background: '#0B0C10', width: '8px', height: '8px', border: 'none' }} />
      <Handle type="target" position={Position.Left} style={{ background: '#0B0C10', width: '8px', height: '8px', border: 'none' }} />
      <Handle type="target" position={Position.Right} style={{ background: '#0B0C10', width: '8px', height: '8px', border: 'none' }} />
      
      <h3 style={{ 
        fontSize: '1rem', 
        margin: 0, 
        fontWeight: 'bold',
        textAlign: 'center'
      }}>
        {data.title}
      </h3>
      <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', opacity: 0.8 }}>
        {data.count} photo{data.count !== 1 ? 's' : ''}
      </p>

      <Handle type="source" position={Position.Top} style={{ background: 'transparent', border: 'none' }} />
      <Handle type="source" position={Position.Bottom} style={{ background: 'transparent', border: 'none' }} />
      <Handle type="source" position={Position.Left} style={{ background: 'transparent', border: 'none' }} />
      <Handle type="source" position={Position.Right} style={{ background: 'transparent', border: 'none' }} />
    </div>
  );
};

export default memo(GroupCenterNode);
