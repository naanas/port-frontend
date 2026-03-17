'use client';

import React, { useState, useRef, useEffect } from 'react';
import ScrollSequence from './ScrollSequence';
import RevealOnScroll from './RevealOnScroll';
import ExpandableProjectCard from './ExpandableProjectCard';
import TechStackSection from './TechStackSection';
import GithubStats from './GithubStats';
import ExperienceTimeline from './ExperienceTimeline';
import BlogSection from './BlogSection';
import ContactSection from './ContactSection';

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const BOOT_SEQUENCE = [
  { label: 'Initializing portfolio runtime', ms: 600 },
  { label: 'Loading projects', ms: 900 },
  { label: 'Resolving tech stack', ms: 700 },
  { label: 'Fetching GitHub activity', ms: 1000 },
  { label: 'Reading experience logs', ms: 750 },
  { label: 'Pulling articles', ms: 650 },
  { label: 'Opening contact channels', ms: 600 },
];
// Each step maps to a section (step 0 = none, step 1 = projects, ...)
// visibleSections: 0 = only hero, 1 = +projects, 2 = +skills, ...

export default function PortfolioShell({ profile, projects, groupedSkills }) {
  const [input, setInput] = useState('');
  const [logs, setLogs] = useState([]);        // { text, type: 'info'|'loading'|'ok'|'error' }
  const [isProcessing, setIsProcessing] = useState(false);
  const [visibleSections, setVisibleSections] = useState(0); // 0 = hidden, 1..6 = revealed
  const [done, setDone] = useState(false);
  const inputRef = useRef(null);
  const logsEndRef = useRef(null);
  const logsContainerRef = useRef(null);
  const firstSectionRef = useRef(null);

  // Scroll INSIDE the terminal box, not the window
  useEffect(() => {
    const el = logsContainerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [logs]);

  const addLog = (text, type) =>
    setLogs(prev => [...prev, { text, type }]);

  const replaceLastLog = (text, type) =>
    setLogs(prev => {
      const next = [...prev];
      next[next.length - 1] = { text, type };
      return next;
    });

  const handleKey = async (e) => {
    if (e.key !== 'Enter' || isProcessing) return;
    const cmd = input.trim().toLowerCase();
    setInput('');

    if (cmd === '') return;

    if (cmd !== 'start') {
      addLog(`~$ ${cmd}`, 'cmd');
      addLog(`bash: ${cmd}: command not found. Type 'start' to begin.`, 'error');
      return;
    }

    // ── Boot sequence ──────────────────────────────────────
    setIsProcessing(true);
    addLog('~$ start', 'cmd');
    await sleep(300);
    addLog('> Initializing portfolio runtime...', 'loading');
    await sleep(BOOT_SEQUENCE[0].ms);
    replaceLastLog('> Initializing portfolio runtime... ✓', 'ok');

    for (let i = 1; i < BOOT_SEQUENCE.length; i++) {
      const step = BOOT_SEQUENCE[i];
      await sleep(200);
      addLog(`> ${step.label}...`, 'loading');
      await sleep(step.ms);
      replaceLastLog(`> ${step.label}... ✓`, 'ok');
      setVisibleSections(i); // reveal section i
    }

    await sleep(300);
    addLog('', 'spacer');
    addLog('> Portfolio loaded successfully 🚀', 'success');
    addLog('> Scroll down to explore ↓', 'info');
    setDone(true);
    setIsProcessing(false);

    // Wait for user to read the success message, then auto-scroll
    await sleep(3000);
    firstSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Sections metadata for rendering
  const sections = [
    {
      id: 'projects',
      jsx: (
        <section className="section-pad section-reveal">
          <div className="container">
            <RevealOnScroll>
              <div style={{ marginBottom: '3rem' }}>
                <div className="section-eyebrow">01 — Selected Works</div>
                <h2>Things I've Built</h2>
                <p style={{ marginTop: '0.75rem' }}>
                  A selection of projects spanning frontend, backend, and infrastructure.
                </p>
              </div>
            </RevealOnScroll>
            <div className="project-grid">
              {projects.map((project, index) => (
                <RevealOnScroll key={project.id} delay={index * 110}>
                  <ExpandableProjectCard project={project} />
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </section>
      ),
    },
    {
      id: 'skills',
      jsx: (
        <section className="section-pad section-reveal">
          <div className="container">
            <RevealOnScroll>
              <div style={{ marginBottom: '3rem' }}>
                <div className="section-eyebrow">02 — Technical Skills</div>
                <h2>Tech Stack</h2>
                <p style={{ marginTop: '0.75rem' }}>
                  Tools and technologies I use across the full development lifecycle.
                </p>
              </div>
            </RevealOnScroll>
            <TechStackSection groupedSkills={groupedSkills} />
          </div>
        </section>
      ),
    },
    {
      id: 'github',
      jsx: (
        <section className="section-pad section-reveal">
          <div className="container">
            <RevealOnScroll>
              <div style={{ marginBottom: '2.5rem' }}>
                <div className="section-eyebrow">03 — Open Source</div>
                <h2>GitHub Activity</h2>
                <p style={{ marginTop: '0.75rem' }}>
                  Live data from GitHub — repositories, stars, languages, and contributions.
                </p>
              </div>
            </RevealOnScroll>
            <RevealOnScroll delay={100}>
              <GithubStats username={profile.github_username} />
            </RevealOnScroll>
          </div>
        </section>
      ),
    },
    {
      id: 'experience',
      jsx: (
        <section className="section-pad section-reveal">
          <div className="container">
            <RevealOnScroll>
              <div style={{ marginBottom: '2.5rem' }}>
                <div className="section-eyebrow">04 — Career</div>
                <h2>Experience</h2>
                <p style={{ marginTop: '0.75rem' }}>A git-log of my professional journey.</p>
              </div>
            </RevealOnScroll>
            <RevealOnScroll delay={100}><ExperienceTimeline /></RevealOnScroll>
          </div>
        </section>
      ),
    },
    {
      id: 'blog',
      jsx: (
        <section className="section-pad section-reveal">
          <div className="container">
            <RevealOnScroll>
              <div style={{ marginBottom: '2.5rem' }}>
                <div className="section-eyebrow">05 — Writing</div>
                <h2>Articles</h2>
                <p style={{ marginTop: '0.75rem' }}>Technical writing and thoughts on engineering.</p>
              </div>
            </RevealOnScroll>
            <RevealOnScroll delay={100}>
              <BlogSection username={profile.devto_username || profile.github_username} />
            </RevealOnScroll>
          </div>
        </section>
      ),
    },
    {
      id: 'contact',
      jsx: (
        <section className="section-pad section-reveal">
          <div className="container">
            <RevealOnScroll>
              <div style={{ marginBottom: '2.5rem' }}>
                <div className="section-eyebrow">06 — Contact</div>
                <h2>Let&apos;s Connect</h2>
                <p style={{ marginTop: '0.75rem' }}>Have a project in mind or just want to say hello?</p>
              </div>
            </RevealOnScroll>
            <RevealOnScroll delay={100}><ContactSection profile={profile} /></RevealOnScroll>
          </div>
        </section>
      ),
    },
  ];

  return (
    <main style={{ background: 'transparent', position: 'relative', zIndex: 1 }}>

      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="hero-section">
        <ScrollSequence />

        <div className="hero-content container">

          {/* Sub-label */}
          <RevealOnScroll delay={80}>
            <p style={{
              fontFamily: 'var(--font-mono)', fontSize: '0.72rem', letterSpacing: '3px',
              textTransform: 'uppercase', color: 'var(--green)', maxWidth: 'none',
            }}>
              {'>'} Available for work
            </p>
          </RevealOnScroll>

          {/* Heading */}
          <RevealOnScroll delay={180}>
            <h1 style={{ maxWidth: '640px' }}>{profile.name}</h1>
          </RevealOnScroll>

          {/* Role badge */}
          <RevealOnScroll delay={300}>
            <span style={{
              fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--accent)',
              background: 'rgba(88,166,255,0.08)', border: '1px solid rgba(88,166,255,0.2)',
              borderRadius: '99px', padding: '4px 14px', display: 'inline-block',
            }}>
              {profile.title}
            </span>
          </RevealOnScroll>

          {/* ── Interactive Terminal ───────────────────────── */}
          <RevealOnScroll delay={440}>
            <div
              className="terminal-block"
              style={{ marginTop: '0.5rem', cursor: 'text' }}
              onClick={() => inputRef.current?.focus()}
            >
              {/* Traffic lights */}
              <div className="terminal-traffic">
                <div className={`traffic-dot red ${isProcessing ? 'traffic-blink' : ''}`} />
                <div className="traffic-dot amber" />
                <div className={`traffic-dot green ${done ? 'traffic-pulse' : ''}`} />
              </div>

              {/* Scrollable terminal body — scrolls internally, not the window */}
              <div
                ref={logsContainerRef}
                style={{ maxHeight: '260px', overflowY: 'auto' }}
              >
                <div className="terminal-line">
                  <span className="terminal-prompt">~$</span>
                  <span className="terminal-cmd">whoami</span>
                </div>
                <div className="terminal-out">
                  <span className="terminal-str">{profile.bio}</span>
                </div>
                <div className="terminal-line" style={{ marginTop: '0.25rem' }}>
                  <span className="terminal-prompt">~$</span>
                  <span className="terminal-cmd">cat <span className="terminal-val">stack.json</span></span>
                </div>
                <div className="terminal-out">
                  <span className="terminal-key">{'{ '}</span>
                  {Object.entries(groupedSkills).slice(0, 4).map(([cat, items], i, arr) => (
                    <span key={cat}>
                      <span className="terminal-key">"{cat.toLowerCase()}"</span>
                      <span className="terminal-val">: </span>
                      <span className="terminal-str">"{items.slice(0, 4).map(s => s.name).join(', ')}"</span>
                      {i < arr.length - 1 && <span className="terminal-key">, </span>}
                    </span>
                  ))}
                  <span className="terminal-key"> {'}'}</span>
                </div>

                {/* Dynamic logs from boot sequence */}
                {logs.map((log, i) => (
                  <div
                    key={i}
                    className={`terminal-log terminal-log-${log.type}`}
                    style={{ marginTop: log.type === 'spacer' ? '0.4rem' : '0.15rem' }}
                  >
                    {log.type === 'loading' && <span className="terminal-spinner">⠋</span>}
                    {log.text}
                  </div>
                ))}

                <div ref={logsEndRef} />

                {/* Input line */}
                {!done && (
                  <div className="terminal-line" style={{ marginTop: '0.5rem' }}>
                    <span className="terminal-prompt">~$</span>
                    {isProcessing
                      ? <span className="terminal-cmd terminal-cursor" />
                      : (
                        <input
                          ref={inputRef}
                          value={input}
                          onChange={e => setInput(e.target.value)}
                          onKeyDown={handleKey}
                          className="terminal-input"
                          placeholder="type 'start' and press Enter"
                          autoComplete="off"
                          spellCheck="false"
                          autoFocus
                        />
                      )
                    }
                  </div>
                )}

                {done && (
                  <div className="terminal-line" style={{ marginTop: '0.5rem' }}>
                    <span className="terminal-prompt">~$</span>
                    <span className="terminal-cursor" />
                  </div>
                )}
              </div>
            </div>
          </RevealOnScroll>

        </div>
      </section>

      {/* ── Sections — only mount when revealed ──────────── */}
      {sections.map((section, i) => (
        visibleSections > i ? (
          <div
            key={section.id}
            className="section-enter"
            ref={i === 0 ? firstSectionRef : null}
          >
            {section.jsx}
          </div>
        ) : null
      ))}

      {/* ── Footer ─────────────────────────────────────── */}
      {done && (
        <footer style={{ padding: '3rem 0', textAlign: 'center' }}>
          <RevealOnScroll>
            <p className="container" style={{
              maxWidth: '100%', fontSize: '0.8rem',
              fontFamily: 'var(--font-mono)', color: 'var(--muted)', letterSpacing: '0.5px',
            }}>
              <span style={{ color: 'var(--green)' }}>{'>'}</span> {profile.name} · {new Date().getFullYear()} · Built with Next.js
            </p>
          </RevealOnScroll>
        </footer>
      )}

      <style>{`
        /* ── Section reveal animation ── */
        .section-enter {
          animation: section-slide-in 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @keyframes section-slide-in {
          from { opacity: 0; transform: translateY(36px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* ── Terminal input ── */
        .terminal-input {
          background: transparent;
          border: none;
          outline: none;
          color: var(--accent);
          font-family: var(--font-mono);
          font-size: 0.78rem;
          flex: 1;
          caret-color: var(--accent);
          width: 100%;
        }
        .terminal-input::placeholder {
          color: rgba(88,166,255,0.3);
          font-style: italic;
        }

        /* ── Log line types ── */
        .terminal-log {
          font-family: var(--font-mono);
          font-size: 0.75rem;
          display: flex;
          align-items: center;
          gap: 6px;
          line-height: 1.6;
        }
        .terminal-log-cmd   { color: var(--accent); }
        .terminal-log-info  { color: var(--muted); }
        .terminal-log-loading { color: rgba(250,200,60,0.9); }
        .terminal-log-ok    { color: var(--green); }
        .terminal-log-success { color: var(--green); font-weight: 600; }
        .terminal-log-error { color: #ff6b6b; }
        .terminal-log-spacer { height: 0; }

        /* ── Spinner ── */
        .terminal-spinner {
          display: inline-block;
          animation: spin-chars 0.4s steps(8, end) infinite;
        }
        @keyframes spin-chars {
          0%   { content: '⠋'; }
          12%  { opacity: 0.8; }
          100% { opacity: 0.3; }
        }

        /* ── Traffic light states ── */
        .traffic-blink {
          animation: traffic-blink 0.6s ease-in-out infinite !important;
        }
        @keyframes traffic-blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.2; }
        }
        .traffic-pulse {
          animation: traffic-pulse 1.5s ease-in-out infinite !important;
          box-shadow: 0 0 8px 2px rgba(40,200,64,0.5) !important;
        }
        @keyframes traffic-pulse {
          0%, 100% { box-shadow: 0 0 8px 2px rgba(40,200,64,0.5); }
          50%       { box-shadow: 0 0 16px 4px rgba(40,200,64,0.8); }
        }
      `}</style>
    </main>
  );
}
