'use client';

import React, { useEffect, useState } from 'react';

/**
 * Blog / Writing Section
 * Fetches articles from Dev.to API (free, no auth needed).
 * Username is pulled from profile.devto_username or profile.github_username.
 * Falls back to a "no articles" state with a link to the user's Dev.to.
 */
export default function BlogSection({ username }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!username) { setLoading(false); return; }
    fetch(`https://dev.to/api/articles?username=${username}&per_page=4`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setArticles(data.slice(0, 4));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [username]);

  if (loading) return (
    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--muted)', padding: '1rem' }}>
      // Fetching articles...
    </div>
  );

  if (articles.length === 0) return (
    <div className="blog-placeholder">
      <div className="blog-placeholder-inner">
        <span className="blog-placeholder-icon">✍️</span>
        <p className="blog-placeholder-title">Writing Coming Soon</p>
        <p className="blog-placeholder-sub">
          // Set <code>devto_username</code> in your profile to auto-populate articles from Dev.to.
        </p>
        {username && (
          <a href={`https://dev.to/${username}`} target="_blank" rel="noopener noreferrer" className="blog-placeholder-link">
            View on Dev.to →
          </a>
        )}
      </div>
      <style jsx>{`
        .blog-placeholder { display: flex; justify-content: center; align-items: center; min-height: 200px; }
        .blog-placeholder-inner { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 0.75rem; }
        .blog-placeholder-icon { font-size: 2.5rem; }
        .blog-placeholder-title { font-size: 1rem; font-weight: 700; color: var(--text); }
        .blog-placeholder-sub { font-family: var(--font-mono); font-size: 0.65rem; color: var(--muted); max-width: 380px; }
        .blog-placeholder-sub code { color: var(--accent); }
        .blog-placeholder-link { font-family: var(--font-mono); font-size: 0.75rem; color: var(--accent); text-decoration: none; border-bottom: 1px solid rgba(88,166,255,0.3); padding-bottom: 2px; }
      `}</style>
    </div>
  );

  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="blog-grid">
      {articles.map((article, i) => (
        <a
          key={article.id}
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`blog-card ${i === 0 ? 'blog-card-featured' : ''}`}
        >
          {article.cover_image && i === 0 && (
            <div className="blog-cover" style={{ backgroundImage: `url(${article.cover_image})` }} />
          )}
          <div className="blog-card-body">
            {article.tag_list && article.tag_list.length > 0 && (
              <div className="blog-tags">
                {article.tag_list.slice(0, 3).map(tag => (
                  <span key={tag} className="blog-tag">#{tag}</span>
                ))}
              </div>
            )}
            <h3 className="blog-title">{article.title}</h3>
            {i === 0 && article.description && (
              <p className="blog-desc">{article.description}</p>
            )}
            <div className="blog-meta">
              <span className="blog-date">{formatDate(article.published_at)}</span>
              <span className="blog-stats">
                ❤️ {article.positive_reactions_count}
                &nbsp;&nbsp;💬 {article.comments_count}
                &nbsp;&nbsp;⏱ {article.reading_time_minutes}m
              </span>
            </div>
          </div>
        </a>
      ))}

      <style jsx>{`
        .blog-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          grid-template-rows: auto auto;
          gap: 1rem;
        }

        .blog-card {
          background: var(--bg-glass);
          border: 1px solid var(--border);
          border-radius: 12px;
          text-decoration: none;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          transition: all 0.25s ease;
          backdrop-filter: blur(8px);
        }

        .blog-card:hover {
          border-color: rgba(88, 166, 255, 0.4);
          transform: translateY(-3px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        }

        /* Featured (first) card spans full width */
        .blog-card-featured {
          grid-column: 1 / -1;
        }

        .blog-cover {
          width: 100%;
          height: 180px;
          background-size: cover;
          background-position: center;
        }

        .blog-card-body {
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
          flex: 1;
        }

        .blog-tags { display: flex; flex-wrap: wrap; gap: 0.4rem; }

        .blog-tag {
          font-family: var(--font-mono);
          font-size: 0.6rem;
          color: var(--purple);
          background: rgba(188, 140, 255, 0.1);
          border: 1px solid rgba(188, 140, 255, 0.2);
          border-radius: 4px;
          padding: 1px 6px;
        }

        .blog-title {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--text);
          line-height: 1.4;
          margin: 0;
        }

        .blog-card-featured .blog-title { font-size: 1.1rem; }

        .blog-desc {
          font-size: 0.8rem;
          color: var(--muted);
          line-height: 1.6;
          margin: 0;
          max-width: none;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .blog-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: auto;
          padding-top: 0.75rem;
          border-top: 1px solid rgba(255,255,255,0.06);
        }

        .blog-date {
          font-family: var(--font-mono);
          font-size: 0.6rem;
          color: var(--muted);
        }

        .blog-stats {
          font-family: var(--font-mono);
          font-size: 0.6rem;
          color: var(--muted);
        }

        @media (max-width: 640px) {
          .blog-grid { grid-template-columns: 1fr; }
          .blog-card-featured { grid-column: auto; }
        }
      `}</style>
    </div>
  );
}
