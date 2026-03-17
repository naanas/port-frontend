'use client';

import React, { useEffect, useState } from 'react';

/**
 * GitHub Stats Section
 * Fetches real data from GitHub public API using the username
 * stored in the profile data. Displays stats cards and contribution heatmap.
 */
export default function GithubStats({ username }) {
  const [stats, setStats] = useState(null);
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!username) { setLoading(false); return; }

    const fetchData = async () => {
      try {
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${username}`),
          fetch(`https://api.github.com/users/${username}/repos?sort=stars&per_page=100`)
        ]);
        const userData = await userRes.json();
        const reposData = await reposRes.json();
        
        if (userData.message === 'Not Found') throw new Error('Not found');
        
        const totalStars = reposData.reduce((acc, r) => acc + (r.stargazers_count || 0), 0);
        const topLangs = {};
        reposData.forEach(r => { if (r.language) topLangs[r.language] = (topLangs[r.language] || 0) + 1; });
        const sortedLangs = Object.entries(topLangs).sort((a, b) => b[1] - a[1]).slice(0, 5);
        const totalLangCount = sortedLangs.reduce((acc, [, c]) => acc + c, 0);

        setStats({
          name: userData.name || username,
          avatarUrl: userData.avatar_url,
          bio: userData.bio,
          followers: userData.followers,
          following: userData.following,
          publicRepos: userData.public_repos,
          totalStars,
          sortedLangs,
          totalLangCount,
        });
        setRepos(reposData.filter(r => !r.fork).sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 3));
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [username]);

  if (loading) {
    return (
      <div className="gh-loading">
        <span className="gh-loading-dot" /><span className="gh-loading-dot" /><span className="gh-loading-dot" />
        <style jsx>{`
          .gh-loading { display: flex; gap: 6px; align-items: center; padding: 2rem; }
          .gh-loading-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); animation: blink 1s infinite; }
          .gh-loading-dot:nth-child(2) { animation-delay: 0.2s; }
          .gh-loading-dot:nth-child(3) { animation-delay: 0.4s; }
          @keyframes blink { 0%,100% { opacity: 0.2; } 50% { opacity: 1; } }
        `}</style>
      </div>
    );
  }

  if (error || !username || !stats) {
    return (
      <div className="gh-placeholder">
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--muted)' }}>
          // Configure <code>github_username</code> in your profile database to enable live GitHub stats.
        </p>
      </div>
    );
  }

  const langColors = {
    JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5', Go: '#00ADD8',
    Rust: '#dea584', Java: '#b07219', 'C++': '#f34b7d', CSS: '#563d7c', HTML: '#e34c26',
    PHP: '#4F5D95', Ruby: '#701516', Swift: '#F05138', Kotlin: '#A97BFF', Dart: '#00B4AB',
  };

  return (
    <div className="gh-container">
      {/* Profile row */}
      <div className="gh-profile">
        <img src={stats.avatarUrl} alt={stats.name} className="gh-avatar" />
        <div className="gh-profile-info">
          <a href={`https://github.com/${username}`} target="_blank" rel="noopener noreferrer" className="gh-name">
            {stats.name}
          </a>
          {stats.bio && <p className="gh-bio">{stats.bio}</p>}
          <span className="gh-handle">@{username}</span>
        </div>
      </div>

      {/* Stats cards */}
      <div className="gh-stats-grid">
        {[
          { label: 'Repositories', value: stats.publicRepos, icon: '📁' },
          { label: 'Followers', value: stats.followers, icon: '👥' },
          { label: 'Stars Earned', value: stats.totalStars, icon: '⭐' },
          { label: 'Following', value: stats.following, icon: '➕' },
        ].map(({ label, value, icon }) => (
          <div key={label} className="gh-stat-card">
            <span className="gh-stat-icon">{icon}</span>
            <span className="gh-stat-value">{value.toLocaleString()}</span>
            <span className="gh-stat-label">{label}</span>
          </div>
        ))}
      </div>

      {/* Language breakdown */}
      <div className="gh-langs">
        <div className="gh-langs-header">
          <span className="gh-section-label">// Top Languages</span>
        </div>
        <div className="gh-langs-bars">
          {stats.sortedLangs.map(([lang, count]) => {
            const pct = ((count / stats.totalLangCount) * 100).toFixed(1);
            const color = langColors[lang] || '#58a6ff';
            return (
              <div key={lang} className="gh-lang-row">
                <div className="gh-lang-info">
                  <span className="gh-lang-dot" style={{ background: color }} />
                  <span className="gh-lang-name">{lang}</span>
                  <span className="gh-lang-pct">{pct}%</span>
                </div>
                <div className="gh-lang-bar-bg">
                  <div className="gh-lang-bar-fill" style={{ width: `${pct}%`, background: color }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top repos */}
      {repos.length > 0 && (
        <div className="gh-repos">
          <span className="gh-section-label">// Pinned Repositories</span>
          <div className="gh-repos-grid">
            {repos.map(repo => (
              <a key={repo.id} href={repo.html_url} target="_blank" rel="noopener noreferrer" className="gh-repo-card">
                <div className="gh-repo-name">{repo.name}</div>
                {repo.description && <div className="gh-repo-desc">{repo.description}</div>}
                <div className="gh-repo-meta">
                  {repo.language && (
                    <span className="gh-repo-lang">
                      <span className="gh-lang-dot" style={{ background: langColors[repo.language] || '#58a6ff' }} />
                      {repo.language}
                    </span>
                  )}
                  <span>⭐ {repo.stargazers_count}</span>
                  <span>🍴 {repo.forks_count}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Contribution heatmap via GitHub chart service */}
      <div className="gh-heatmap">
        <span className="gh-section-label">// Contribution Activity</span>
        <div className="gh-heatmap-img-wrap">
          <img
            src={`https://ghchart.rshah.org/${username}`}
            alt="GitHub contribution chart"
            className="gh-heatmap-img"
          />
        </div>
      </div>

      <style jsx>{`
        .gh-container {
          background: var(--bg-glass);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 2rem;
          display: flex;
          flex-direction: column;
          gap: 2rem;
          backdrop-filter: blur(12px);
        }

        .gh-profile { display: flex; align-items: center; gap: 1.25rem; }

        .gh-avatar {
          width: 64px; height: 64px;
          border-radius: 50%;
          border: 2px solid var(--border);
          object-fit: cover;
          flex-shrink: 0;
        }

        .gh-profile-info { display: flex; flex-direction: column; gap: 0.25rem; }

        .gh-name {
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--text);
          text-decoration: none;
          transition: color 0.2s;
        }
        .gh-name:hover { color: var(--accent); }

        .gh-bio { font-size: 0.8rem; color: var(--muted); margin: 0; max-width: none; line-height: 1.4; }

        .gh-handle {
          font-family: var(--font-mono);
          font-size: 0.65rem;
          color: var(--accent);
          opacity: 0.7;
        }

        .gh-stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 0.75rem;
        }

        .gh-stat-card {
          background: rgba(22, 27, 34, 0.8);
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 1rem 0.75rem;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.3rem;
        }

        .gh-stat-icon { font-size: 1.2rem; }
        .gh-stat-value { font-size: 1.3rem; font-weight: 800; color: var(--text); }
        .gh-stat-label { font-family: var(--font-mono); font-size: 0.55rem; color: var(--muted); text-transform: uppercase; letter-spacing: 1px; }

        .gh-langs, .gh-repos, .gh-heatmap { display: flex; flex-direction: column; gap: 0.75rem; }

        .gh-section-label {
          font-family: var(--font-mono);
          font-size: 0.62rem;
          color: var(--muted);
          letter-spacing: 1px;
        }

        .gh-langs-bars { display: flex; flex-direction: column; gap: 0.6rem; }

        .gh-lang-row { display: flex; flex-direction: column; gap: 0.25rem; }
        .gh-lang-info { display: flex; align-items: center; gap: 0.5rem; }
        .gh-lang-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
        .gh-lang-name { font-size: 0.8rem; color: var(--text); flex: 1; }
        .gh-lang-pct { font-family: var(--font-mono); font-size: 0.65rem; color: var(--muted); }
        .gh-lang-bar-bg { height: 3px; background: var(--border); border-radius: 99px; overflow: hidden; }
        .gh-lang-bar-fill { height: 100%; border-radius: 99px; transition: width 1s ease; }

        .gh-repos-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 0.75rem;
        }

        .gh-repo-card {
          background: rgba(22, 27, 34, 0.8);
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 1rem;
          text-decoration: none;
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
          transition: all 0.25s ease;
        }
        .gh-repo-card:hover { border-color: var(--accent); transform: translateY(-2px); }

        .gh-repo-name { font-size: 0.85rem; font-weight: 700; color: var(--accent); }
        .gh-repo-desc { font-size: 0.75rem; color: var(--muted); line-height: 1.4; margin: 0; max-width: none; }
        .gh-repo-meta { display: flex; gap: 0.75rem; margin-top: auto; }
        .gh-repo-lang { display: flex; align-items: center; gap: 0.3rem; }
        .gh-repo-meta span { font-family: var(--font-mono); font-size: 0.6rem; color: var(--muted); display: flex; align-items: center; gap: 0.2rem; }

        .gh-heatmap-img-wrap {
          background: rgba(22, 27, 34, 0.6);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 1rem;
          overflow: hidden;
        }

        .gh-heatmap-img {
          width: 100%;
          height: auto;
          display: block;
          filter: hue-rotate(180deg) saturate(0.7) brightness(1.2);
          border-radius: 4px;
        }

        @media (max-width: 640px) {
          .gh-stats-grid { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>
    </div>
  );
}
