'use client';

import React, { useEffect, useState, useRef } from 'react';

/**
 * Experience Timeline
 * Fetches experience data from /api/experience and renders
 * a vertical timeline with git-log style entries.
 */
export default function ExperienceTimeline() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeEntry, setActiveEntry] = useState(null);

  useEffect(() => {
    fetch('https://port-backend-production-4bb5.up.railway.app/api/experience')
      .then(r => r.json())
      .then(data => {
        setEntries(data);
        if (data.length > 0) setActiveEntry(data[0].id);
      })
      .catch(() => {
        // Fallback if endpoint doesn't exist
        const fallback = [
          {
            id: 1,
            role: 'Full Stack Developer',
            company: 'Your Company',
            start_date: '2023-01',
            end_date: null,
            description: 'Building scalable full-stack applications with modern technologies.',
            tech_stack: ['Next.js', 'Node.js', 'PostgreSQL'],
            commit_hash: 'a1b2c3d',
          },
          {
            id: 2,
            role: 'Junior Developer',
            company: 'Previous Company',
            start_date: '2022-01',
            end_date: '2022-12',
            description: 'Developed frontend features and integrated REST APIs.',
            tech_stack: ['React', 'Express', 'MySQL'],
            commit_hash: 'e4f5g6h',
          },
        ];
        setEntries(fallback);
        setActiveEntry(fallback[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Present';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  if (loading) return (
    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--muted)', padding: '1rem' }}>
      // Loading experience log...
    </div>
  );

  const activeData = entries.find(e => e.id === activeEntry);

  return (
    <div className="exp-container">
      {/* Left: scrollable log list */}
      <div className="exp-log">
        <div className="exp-log-header">
          <span className="exp-log-label">$ git log --oneline --experience</span>
        </div>
        <div className="exp-log-list">
          {entries.map((entry, i) => (
            <div
              key={entry.id}
              className={`exp-log-entry ${activeEntry === entry.id ? 'active' : ''}`}
              onClick={() => setActiveEntry(entry.id)}
            >
              <span className="exp-hash">{entry.commit_hash || (Math.random().toString(16).slice(2, 9))}</span>
              <div className="exp-entry-info">
                <span className="exp-role">{entry.role}</span>
                <span className="exp-company">@ {entry.company}</span>
              </div>
              {!entry.end_date && <span className="exp-current-badge">current</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Right: detail panel */}
      <div className="exp-detail" key={activeEntry}>
        {activeData && (
          <>
            <div className="exp-detail-header">
              <span className="exp-detail-hash">commit {activeData.commit_hash || 'a1b2c3d'}</span>
              <span className="exp-detail-date">
                {formatDate(activeData.start_date)} → {formatDate(activeData.end_date)}
              </span>
            </div>
            <h3 className="exp-detail-role">{activeData.role}</h3>
            <p className="exp-detail-company">@ {activeData.company}</p>
            <p className="exp-detail-desc">{activeData.description}</p>
            {activeData.tech_stack && activeData.tech_stack.length > 0 && (
              <div className="exp-detail-tags">
                {activeData.tech_stack.map(t => (
                  <span key={t} className="exp-tag">{t}</span>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <style jsx>{`
        .exp-container {
          display: grid;
          grid-template-columns: 280px 1fr;
          gap: 1.5rem;
          background: var(--bg-glass);
          border: 1px solid var(--border);
          border-radius: 16px;
          overflow: hidden;
          backdrop-filter: blur(12px);
          min-height: 280px;
        }

        .exp-log {
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
        }

        .exp-log-header {
          padding: 0.85rem 1rem;
          background: rgba(13, 17, 23, 0.6);
          border-bottom: 1px solid var(--border);
        }

        .exp-log-label {
          font-family: var(--font-mono);
          font-size: 0.6rem;
          color: var(--green);
        }

        .exp-log-list {
          flex: 1;
          overflow-y: auto;
          padding: 0.5rem 0;
        }

        .exp-log-entry {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.7rem 1rem;
          cursor: pointer;
          transition: background 0.2s;
          border-left: 2px solid transparent;
        }

        .exp-log-entry:hover {
          background: rgba(88, 166, 255, 0.05);
        }

        .exp-log-entry.active {
          background: rgba(88, 166, 255, 0.08);
          border-left-color: var(--accent);
        }

        .exp-hash {
          font-family: var(--font-mono);
          font-size: 0.62rem;
          color: var(--purple);
          flex-shrink: 0;
        }

        .exp-entry-info {
          display: flex;
          flex-direction: column;
          gap: 1px;
          overflow: hidden;
        }

        .exp-role {
          font-size: 0.77rem;
          font-weight: 600;
          color: var(--text);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .exp-company {
          font-family: var(--font-mono);
          font-size: 0.6rem;
          color: var(--muted);
        }

        .exp-current-badge {
          font-family: var(--font-mono);
          font-size: 0.55rem;
          background: rgba(63, 185, 80, 0.15);
          border: 1px solid rgba(63, 185, 80, 0.4);
          color: var(--green);
          border-radius: 99px;
          padding: 2px 7px;
          flex-shrink: 0;
        }

        /* Right panel */
        .exp-detail {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          animation: fade-slide 0.3s ease;
        }

        @keyframes fade-slide {
          from { opacity: 0; transform: translateX(8px); }
          to { opacity: 1; transform: translateX(0); }
        }

        .exp-detail-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
        }

        .exp-detail-hash {
          font-family: var(--font-mono);
          font-size: 0.62rem;
          color: var(--purple);
        }

        .exp-detail-date {
          font-family: var(--font-mono);
          font-size: 0.6rem;
          color: var(--muted);
        }

        .exp-detail-role {
          font-size: 1.2rem;
          font-weight: 800;
          color: var(--text);
          margin: 0;
        }

        .exp-detail-company {
          font-family: var(--font-mono);
          font-size: 0.75rem;
          color: var(--accent);
          margin: 0;
          max-width: none;
        }

        .exp-detail-desc {
          font-size: 0.9rem;
          color: var(--muted);
          line-height: 1.7;
          margin: 0;
          max-width: none;
        }

        .exp-detail-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: auto;
        }

        .exp-tag {
          font-family: var(--font-mono);
          font-size: 0.62rem;
          background: rgba(88, 166, 255, 0.1);
          border: 1px solid rgba(88, 166, 255, 0.25);
          color: var(--accent);
          border-radius: 4px;
          padding: 2px 8px;
        }

        @media (max-width: 700px) {
          .exp-container { grid-template-columns: 1fr; }
          .exp-log { border-right: none; border-bottom: 1px solid var(--border); }
        }
      `}</style>
    </div>
  );
}
