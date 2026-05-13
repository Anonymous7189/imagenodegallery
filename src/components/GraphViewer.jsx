import React, { useState, useEffect } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  useReactFlow
} from '@xyflow/react';
import { toPng } from 'html-to-image';
import '@xyflow/react/dist/style.css';
import { Download } from 'lucide-react';
import CarouselRingNode from './CarouselRingNode';
import ParticleBackground from './ParticleBackground';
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

// We wrap the main graph in a provider in App.js or do it here?
// ReactFlow hook useReactFlow must be inside ReactFlowProvider.
// We will just use the DOM element for html-to-image since it's simpler.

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

  const handleExport = () => {
    const graphElement = document.querySelector('.react-flow__viewport');
    if (!graphElement) return;

    toPng(graphElement, { 
      backgroundColor: '#0B0C10',
      pixelRatio: 2 // High-res export
    })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = `memory-graph-${feature}.png`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error('Failed to export graph', err);
      });
  };

  return (
    <div style={{ width: '100%', height: '100%', flex: 1, position: 'relative' }}>
      <ParticleBackground />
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
        <hr style={{ border: 'none', borderTop: '1px solid rgba(255,255,255,0.1)', margin: '8px 0' }} />
        <button 
          className="glass-button secondary"
          style={{ padding: '6px 12px', fontSize: '0.85rem', width: '100%', justifyContent: 'center' }}
          onClick={handleExport}
        >
          <Download size={16} />
          Save as Image
        </button>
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
        {/* Removed default Background, using ParticleBackground */}
      </ReactFlow>
    </div>
  );
}
