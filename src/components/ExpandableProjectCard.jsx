'use client';

import React, { useState } from 'react';
import TiltCard from './TiltCard';
import ArchitectureDiagram from './ArchitectureDiagram';

/**
 * ExpandableProjectCard
 * Clicking the card expands it downward to reveal:
 * - An auto-generated Architecture Diagram based on the tech_stack
 * - A Live Demo button if a live_url is in the database
 */
export default function ExpandableProjectCard({ project }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggle = (e) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  // Cap visible tech badges to keep card height uniform
  const MAX_TAGS = 5;
  const visibleTech = project.tech_stack ? project.tech_stack.slice(0, MAX_TAGS) : [];
  const hiddenCount = project.tech_stack ? Math.max(0, project.tech_stack.length - MAX_TAGS) : 0;

  return (
    <TiltCard className={`project-card${isExpanded ? ' expanded' : ''}`}>
      {/* Card Header Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span className="project-card-label">Project / 0{project.id}</span>
        
        {/* Expand / Collapse Toggle */}
        <button
          className={`expand-btn ${isExpanded ? 'open' : ''}`}
          onClick={toggle}
          aria-label="Toggle architecture"
          title="View architecture"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      <h3 className="project-title" style={{ marginTop: '0.5rem' }}>{project.title}</h3>
      <p className="project-desc" style={{
        marginTop: '0.5rem',
        marginBottom: '0.8rem',
        display: '-webkit-box',
        WebkitLineClamp: 3,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      }}>{project.description}</p>

      {/* Tech tags — capped at MAX_TAGS */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {visibleTech.map((tech) => (
          <span key={tech} className="tech-tag">{tech}</span>
        ))}
        {hiddenCount > 0 && (
          <span className="tech-tag" style={{
            background: 'rgba(88,166,255,0.05)',
            borderColor: 'rgba(88,166,255,0.15)',
            color: 'var(--muted)',
          }}>+{hiddenCount} more</span>
        )}
      </div>

      {/* Live Demo link at the bottom of collapsed view */}
      {project.live_url && !isExpanded && (
        <div style={{ marginTop: '1rem' }}>
          <a
            href={project.live_url}
            target="_blank"
            rel="noopener noreferrer"
            className="live-demo-btn"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="pulse-dot" />
            Live Demo
          </a>
        </div>
      )}

      {/* Expanding Architecture Panel */}
      <div
        className="arch-expand-panel"
        style={{
          maxHeight: isExpanded ? '600px' : '0px',
          opacity: isExpanded ? 1 : 0,
          marginTop: isExpanded ? '1.5rem' : '0',
          overflow: 'hidden',
          transition: 'max-height 0.5s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.4s ease, margin-top 0.4s ease',
          pointerEvents: isExpanded ? 'auto' : 'none',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {isExpanded && (
          <>
            <ArchitectureDiagram project={project} />
            
            {project.live_url && (
              <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
                <a
                  href={project.live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="live-demo-btn"
                >
                  <span className="pulse-dot" />
                  Open Live Demo
                </a>
              </div>
            )}
          </>
        )}
      </div>

      <style jsx>{`
        .expand-btn {
          background: rgba(88, 166, 255, 0.08);
          border: 1px solid rgba(88, 166, 255, 0.2);
          color: var(--accent);
          border-radius: 6px;
          width: 26px;
          height: 26px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.25s ease;
          flex-shrink: 0;
        }

        .expand-btn:hover {
          background: rgba(88, 166, 255, 0.15);
          border-color: var(--accent);
        }

        .expand-btn svg {
          transition: transform 0.3s ease;
        }

        .expand-btn.open svg {
          transform: rotate(180deg);
        }

        .live-demo-btn {
          background: rgba(40, 200, 64, 0.1);
          border: 1px solid rgba(40, 200, 64, 0.3);
          color: #28c840;
          font-family: var(--font-mono);
          font-size: 0.65rem;
          padding: 5px 12px;
          border-radius: 99px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s ease;
          text-transform: uppercase;
          letter-spacing: 1px;
          text-decoration: none;
        }

        .live-demo-btn:hover {
          background: rgba(40, 200, 64, 0.2);
          border-color: rgba(40, 200, 64, 0.5);
          transform: translateY(-1px);
        }

        .pulse-dot {
          width: 6px;
          height: 6px;
          background-color: #28c840;
          border-radius: 50%;
          box-shadow: 0 0 0 0 rgba(40, 200, 64, 0.7);
          animation: pulse-green 2s infinite;
          display: inline-block;
          flex-shrink: 0;
        }

        @keyframes pulse-green {
          0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(40, 200, 64, 0.7); }
          70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(40, 200, 64, 0); }
          100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(40, 200, 64, 0); }
        }
      `}</style>
    </TiltCard>
  );
}
