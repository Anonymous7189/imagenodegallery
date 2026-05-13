import React, { useState, useEffect } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import CarouselRingNode from './CarouselRingNode';
import { clusterImagesByFeature } from '../utils/imageProcessor';

const nodeTypes = {
  carouselRing: CarouselRingNode,
};

const getFerrisWheelLayout = (groups, onOpenGroup) => {
  const finalNodes = [];
  const finalEdges = [];

  const columns = 2;
  const spacing = 1200;

  groups.forEach((group, i) => {
    // Calculate Grid Position for the Ferris Wheel Island
    const groupX = (i % columns) * spacing;
    const groupY = Math.floor(i / columns) * spacing;

    // Add the single Ferris Wheel Node for the entire group
    finalNodes.push({
      id: group.id,
      type: 'carouselRing',
      position: { x: groupX, y: groupY },
      data: {
        title: group.title,
        images: group.images,
        date: group.date,
        onOpen: (index) => onOpenGroup(group, index)
      },
    });
    
    // No external edges! Each group is an isolated island.
  });

  return { nodes: finalNodes, edges: finalEdges };
};

export default function GraphViewer({ images, onOpenGroup }) {
  const [feature, setFeature] = useState('time');
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useEffect(() => {
    const groups = clusterImagesByFeature(images, feature);
    const layout = getFerrisWheelLayout(groups, onOpenGroup);
    
    setNodes(layout.nodes);
    setEdges(layout.edges);
  }, [images, feature, setNodes, setEdges, onOpenGroup]);

  return (
    <div style={{ width: '100%', height: '100%', flex: 1, position: 'relative' }}>
      <div style={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        zIndex: 10,
        background: 'var(--surface-1)',
        backdropFilter: 'blur(12px)',
        border: '1px solid var(--border-color)',
        borderRadius: '12px',
        padding: '16px',
        boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3)',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}>
        <h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Constellation Feature</h4>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            className={`glass-button ${feature === 'time' ? '' : 'secondary'}`}
            style={{ padding: '6px 12px', fontSize: '0.85rem' }}
            onClick={() => setFeature('time')}
          >
            Time
          </button>
          <button 
            className={`glass-button ${feature === 'location' ? '' : 'secondary'}`}
            style={{ padding: '6px 12px', fontSize: '0.85rem' }}
            onClick={() => setFeature('location')}
          >
            Location
          </button>
          <button 
            className={`glass-button ${feature === 'camera' ? '' : 'secondary'}`}
            style={{ padding: '6px 12px', fontSize: '0.85rem' }}
            onClick={() => setFeature('camera')}
          >
            Camera
          </button>
        </div>
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.05}
        maxZoom={2}
      >
        <Controls />
        <MiniMap 
          nodeColor={(node) => 'var(--accent-color)'}
          maskColor="rgba(11, 12, 16, 0.8)"
          style={{ background: 'var(--surface-2)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
        />
        <Background color="#ffffff" gap={16} size={1} opacity={0.05} />
      </ReactFlow>
    </div>
  );
}
