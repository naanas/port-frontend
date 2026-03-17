'use client';

import React, { useEffect, useRef, useState } from 'react';

// Map tech names to logo SVG paths from devicons (via CDN)
function getTechIcon(name) {
  const lower = name.toLowerCase();
  
  // Map to devicon slug
  const iconMap = {
    'react': 'react',
    'next.js': 'nextjs',
    'nextjs': 'nextjs',
    'typescript': 'typescript',
    'javascript': 'javascript',
    'vue': 'vuejs',
    'tailwind': 'tailwindcss',
    'node.js': 'nodejs',
    'node': 'nodejs',
    'express': 'express',
    'postgresql': 'postgresql',
    'postgres': 'postgresql',
    'mysql': 'mysql',
    'mongodb': 'mongodb',
    'redis': 'redis',
    'docker': 'docker',
    'aws': 'amazonwebservices',
    'python': 'python',
    'go': 'go',
    'rust': 'rust',
    'graphql': 'graphql',
    'kubernetes': 'kubernetes',
    'git': 'git',
    'github': 'github',
    'vercel': 'vercel',
    'nginx': 'nginx',
    'linux': 'linux',
    'flutter': 'flutter',
    'dart': 'dart',
    'svelte': 'svelte',
    'angular': 'angularjs',
    'figma': 'figma',
    'd3.js': 'd3js',
    'jest': 'jest',
    'php': 'php',
    'laravel': 'laravel',
    'django': 'django',
    'flask': 'flask',
  };

  for (const [keyword, slug] of Object.entries(iconMap)) {
    if (lower.includes(keyword)) {
      return `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${slug}/${slug}-original.svg`;
    }
  }

  return null; // No icon found, will show first letter
}

// Circular SVG progress ring
function ProgressRing({ pct, color = '#58a6ff', size = 56 }) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;
  
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* Background ring */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="rgba(48,54,61,0.8)"
        strokeWidth="4"
      />
      {/* Filled ring */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.2, 0.8, 0.2, 1)' }}
      />
      {/* Percentage label */}
      <text
        x="50%"
        y="50%"
        dominantBaseline="middle"
        textAnchor="middle"
        fill={color}
        fontSize="10"
        fontFamily="'JetBrains Mono', monospace"
        fontWeight="700"
      >
        {pct}
      </text>
    </svg>
  );
}

// Single skill card
function SkillCard({ skill, isVisible }) {
  const iconUrl = getTechIcon(skill.name);
  const [displayPct, setDisplayPct] = useState(0);

  useEffect(() => {
    if (!isVisible) return;
    // Animate the percentage after reveal
    const timeout = setTimeout(() => setDisplayPct(skill.proficiency), 200);
    return () => clearTimeout(timeout);
  }, [isVisible, skill.proficiency]);

  return (
    <div className="skill-card">
      {/* Icon area */}
      <div className="skill-icon-area">
        {iconUrl ? (
          <img
            src={iconUrl}
            alt={skill.name}
            className="skill-icon-img"
            onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
          />
        ) : null}
        <div className="skill-icon-fallback" style={{ display: iconUrl ? 'none' : 'flex' }}>
          {skill.name.charAt(0).toUpperCase()}
        </div>
      </div>

      {/* Name */}
      <div className="skill-card-name">{skill.name}</div>

      {/* Radial progress */}
      <div className="skill-ring">
        <ProgressRing pct={displayPct} />
      </div>

      <style jsx>{`
        .skill-card {
          background: var(--bg-glass);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 1.2rem 0.9rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          text-align: center;
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          transition: all 0.3s ease;
          cursor: default;
        }

        .skill-card:hover {
          border-color: rgba(88, 166, 255, 0.4);
          transform: translateY(-4px);
          box-shadow: 0 8px 24px rgba(88, 166, 255, 0.08);
        }

        .skill-icon-area {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .skill-icon-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          filter: brightness(0.9);
        }

        .skill-icon-fallback {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          background: rgba(88, 166, 255, 0.1);
          border: 1px solid rgba(88, 166, 255, 0.25);
          align-items: center;
          justify-content: center;
          font-family: var(--font-mono);
          font-size: 1rem;
          font-weight: 800;
          color: var(--accent);
        }

        .skill-card-name {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text);
          line-height: 1.2;
        }

        .skill-ring { margin-top: 0.25rem; }
      `}</style>
    </div>
  );
}

export default function TechStackSection({ groupedSkills }) {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const categoryColors = {
    'Frontend': '#bc8cff',
    'Backend': '#e3b341',
    'Infrastructure': '#3fb950',
    'DevOps': '#3fb950',
    'Database': '#58a6ff',
    'Mobile': '#f78166',
  };

  return (
    <div ref={sectionRef} className="techstack-wrapper">
      {Object.entries(groupedSkills).map(([category, skills], catIndex) => {
        const color = categoryColors[category] || '#58a6ff';
        return (
          <div key={category} className="techstack-category">
            {/* Category header */}
            <div className="category-header">
              <span className="category-dot" style={{ background: color }} />
              <span className="category-label" style={{ color }}>{category}</span>
              <div className="category-line" />
              <span className="category-count">{skills.length} skill{skills.length > 1 ? 's' : ''}</span>
            </div>

            {/* Skills grid */}
            <div className="skill-cards-grid">
              {skills.map((skill) => (
                <SkillCard key={skill.id} skill={skill} isVisible={isVisible} />
              ))}
            </div>
          </div>
        );
      })}

      <style jsx>{`
        .techstack-wrapper {
          display: flex;
          flex-direction: column;
          gap: 3rem;
        }

        .techstack-category {}

        .category-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.25rem;
        }

        .category-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .category-label {
          font-family: var(--font-mono);
          font-size: 0.68rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 2px;
          white-space: nowrap;
        }

        .category-line {
          flex: 1;
          height: 1px;
          background: var(--border);
        }

        .category-count {
          font-family: var(--font-mono);
          font-size: 0.6rem;
          color: var(--muted);
          white-space: nowrap;
        }

        .skill-cards-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
          gap: 0.75rem;
        }
      `}</style>
    </div>
  );
}
