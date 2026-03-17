'use client';

import React, { useState } from 'react';

/**
 * Dynamic Architecture Diagram
 * Accepts a `project` prop and renders a system architecture diagram
 * based on the project's tech_stack data from the database.
 * The nodes are built dynamically so each project has a unique view.
 */

// Maps known tech names to system-layer categories
function inferNodes(techStack) {
  const tech = techStack.map(t => t.toLowerCase());

  const layers = [];

  // Always add Client layer
  layers.push({
    id: 'client',
    title: 'Client',
    tech: 'Browser / UI',
    desc: 'User-facing interface running in the browser.',
    icon: '🌐',
    color: '#58a6ff'
  });

  // Frontend layer
  const frontendKeywords = ['react', 'next.js', 'nextjs', 'vue', 'svelte', 'angular', 'typescript', 'tailwind'];
  const hasFrontend = tech.some(t => frontendKeywords.some(k => t.includes(k)));
  if (hasFrontend) {
    const frontendTech = techStack.filter(t => frontendKeywords.some(k => t.toLowerCase().includes(k))).slice(0, 2).join(', ');
    layers.push({
      id: 'frontend',
      title: 'Presentation',
      tech: frontendTech || 'Frontend Framework',
      desc: 'Renders SSR/CSR pages with optimized bundles.',
      icon: '▲',
      color: '#bc8cff'
    });
  }

  // Backend / API layer
  const backendKeywords = ['node', 'express', 'fastapi', 'django', 'flask', 'spring', 'go', 'ruby', 'laravel', 'php'];
  const hasBackend = tech.some(t => backendKeywords.some(k => t.includes(k)));
  if (hasBackend) {
    const backendTech = techStack.filter(t => backendKeywords.some(k => t.toLowerCase().includes(k))).slice(0, 2).join(', ');
    layers.push({
      id: 'backend',
      title: 'API Layer',
      tech: backendTech || 'Backend Server',
      desc: 'REST/GraphQL endpoints, business logic, middleware, and auth.',
      icon: '⚙️',
      color: '#e3b341'
    });
  }

  // Cache / Queue
  const cacheKeywords = ['redis', 'rabbitmq', 'kafka', 'memcached'];
  const hasCache = tech.some(t => cacheKeywords.some(k => t.includes(k)));
  if (hasCache) {
    const cacheTech = techStack.filter(t => cacheKeywords.some(k => t.toLowerCase().includes(k))).slice(0, 2).join(', ');
    layers.push({
      id: 'cache',
      title: 'Cache / Queue',
      tech: cacheTech,
      desc: 'High-speed in-memory cache and async message brokering.',
      icon: '⚡',
      color: '#f78166'
    });
  }

  // Database layer
  const dbKeywords = ['postgresql', 'postgres', 'mysql', 'sqlite', 'mongodb', 'firestore', 'dynamodb', 'd3', 'supabase'];
  const hasDB = tech.some(t => dbKeywords.some(k => t.includes(k)));
  if (hasDB) {
    const dbTech = techStack.filter(t => dbKeywords.some(k => t.toLowerCase().includes(k))).slice(0, 2).join(', ');
    layers.push({
      id: 'database',
      title: 'Data Layer',
      tech: dbTech || 'Database',
      desc: 'Persistent data storage for all application state and records.',
      icon: '🗄️',
      color: '#3fb950'
    });
  }

  // Infra / Cloud
  const infraKeywords = ['docker', 'aws', 'gcp', 'azure', 'vercel', 'ci/cd', 'kubernetes', 'k8s', 'github actions'];
  const hasInfra = tech.some(t => infraKeywords.some(k => t.includes(k)));
  if (hasInfra) {
    const infraTech = techStack.filter(t => infraKeywords.some(k => t.toLowerCase().includes(k))).slice(0, 2).join(', ');
    layers.push({
      id: 'infra',
      title: 'Infrastructure',
      tech: infraTech || 'Cloud / DevOps',
      desc: 'Containerized deployment, CI/CD pipelines, and cloud hosting.',
      icon: '☁️',
      color: '#79c0ff'
    });
  }

  // Fallback: if nothing was matched (only 1 node = client), add a generic app layer
  if (layers.length === 1) {
    layers.push({
      id: 'app',
      title: 'Application',
      tech: techStack.join(', '),
      desc: 'Core application logic built with the listed technology stack.',
      icon: '📦',
      color: '#bc8cff'
    });
  }

  return layers;
}

export default function ArchitectureDiagram({ project }) {
  const [activeNode, setActiveNode] = useState(null);
  const nodes = inferNodes(project.tech_stack || []);

  const activeNodeData = nodes.find(n => n.id === activeNode);

  return (
    <div className="arch-container">
      <div className="arch-header">
        <span className="arch-label">System Design</span>
        <span className="arch-stack">{(project.tech_stack || []).join(' · ')}</span>
      </div>

      <div className="arch-scroll-row">
        {nodes.map((node, index) => (
          <React.Fragment key={node.id}>
            <div
              className={`arch-node ${activeNode === node.id ? 'active' : ''}`}
              style={{ '--node-color': node.color }}
              onMouseEnter={() => setActiveNode(node.id)}
              onMouseLeave={() => setActiveNode(null)}
            >
              <div className="node-icon">{node.icon}</div>
              <div className="node-title">{node.title}</div>
              <div className="node-tech">{node.tech}</div>
            </div>
            {index < nodes.length - 1 && (
              <div className="arch-arrow-connector">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M12 5L19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="arch-info-panel">
        <div className="info-content" key={activeNode}>
          <span className="info-label" style={{ color: activeNodeData?.color || 'var(--muted)' }}>
            {activeNodeData ? `// ${activeNode.toUpperCase()} LAYER` : '// Hover a node to inspect'}
          </span>
          <p className="info-desc">
            {activeNodeData?.desc || 'Each module represents a layer in the system architecture.'}
          </p>
        </div>
      </div>

      <style jsx>{`
        .arch-container {
          background: rgba(13, 17, 23, 0.8);
          border: 1px solid rgba(48, 54, 61, 0.8);
          border-radius: 12px;
          padding: 1.5rem;
          position: relative;
          overflow: hidden;
        }

        .arch-container::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image: 
            linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px);
          background-size: 24px 24px;
          pointer-events: none;
        }

        .arch-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          gap: 1rem;
        }

        .arch-label {
          font-family: var(--font-mono);
          font-size: 0.6rem;
          color: var(--accent);
          text-transform: uppercase;
          letter-spacing: 2px;
        }

        .arch-stack {
          font-family: var(--font-mono);
          font-size: 0.55rem;
          color: var(--muted);
          text-align: right;
          word-break: break-all;
          opacity: 0.7;
        }

        .arch-scroll-row {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          overflow-x: auto;
          padding-bottom: 0.5rem; /* For scrollbar */
          -webkit-overflow-scrolling: touch;
          scrollbar-width: thin;
          scrollbar-color: var(--accent) transparent;
        }

        .arch-scroll-row::-webkit-scrollbar {
          height: 6px;
        }

        .arch-scroll-row::-webkit-scrollbar-track {
          background: transparent;
        }

        .arch-scroll-row::-webkit-scrollbar-thumb {
          background-color: rgba(88, 166, 255, 0.3);
          border-radius: 3px;
        }

        .arch-arrow-connector {
          flex-shrink: 0;
          width: 30px; /* Adjust as needed */
          height: 24px;
          color: rgba(88, 166, 255, 0.5);
          animation: flow-arrow 2s linear infinite;
        }

        .arch-arrow-connector svg {
          display: block;
          width: 100%;
          height: 100%;
        }

        @keyframes flow-arrow {
          0% { transform: translateX(-5px); opacity: 0.5; }
          50% { transform: translateX(0px); opacity: 1; }
          100% { transform: translateX(5px); opacity: 0.5; }
        }

        .arch-node {
          background: rgba(22, 27, 34, 0.95);
          border: 1px solid rgba(48, 54, 61, 0.6);
          border-radius: 10px;
          padding: 1rem 0.7rem;
          min-width: 80px;
          text-align: center;
          cursor: crosshair;
          transition: all 0.25s ease;
          position: relative;
          z-index: 2;
          flex-shrink: 0; /* Prevent nodes from shrinking */
        }

        .arch-node:hover, .arch-node.active {
          border-color: var(--node-color, var(--accent));
          box-shadow: 0 0 16px rgba(from var(--node-color, #58a6ff) r g b / 0.2);
          transform: translateY(-3px);
        }

        .node-icon {
          font-size: 1.4rem;
          margin-bottom: 0.5rem;
        }

        .node-title {
          font-size: 0.65rem;
          font-weight: 700;
          color: var(--text);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 0.2rem;
        }

        .node-tech {
          font-family: var(--font-mono);
          font-size: 0.55rem;
          color: var(--node-color, var(--accent));
          word-break: break-word;
        }

        .arch-info-panel {
          margin-top: 1.25rem;
          padding-top: 1rem;
          border-top: 1px dashed rgba(255,255,255,0.08);
          min-height: 60px;
        }

        .info-content {
          animation: fade-in 0.25s ease;
        }

        @keyframes fade-in {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .info-label {
          display: block;
          font-family: var(--font-mono);
          font-size: 0.6rem;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          margin-bottom: 0.4rem;
        }

        .info-desc {
          color: var(--muted);
          font-size: 0.8rem;
          line-height: 1.6;
          margin: 0;
          max-width: none;
        }
      `}</style>
    </div>
  );
}
