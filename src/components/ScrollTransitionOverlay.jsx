'use client';

import React, { useEffect, useRef, useCallback } from 'react';

/**
 * ScrollTransitionOverlay
 * Full-screen canvas that blends with section content using mix-blend-mode: screen.
 * No dark background — only glowing particles/traces play ON TOP of visible content.
 */

const DURATION = 900;

// ── Helpers ──────────────────────────────────────────────────────
// Clear without black fill — keeps content underneath visible
function clear(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
}

// ── CODE RAIN ─────────────────────────────────────────────────────
function playCode(ctx, w, h, done) {
  const chars = '01{}[]=>()\\/const async import class'.split('');
  const fontSize = 14;
  const cols = Math.floor(w / fontSize);
  const drops = Array.from({ length: cols }, () => -Math.random() * 30);
  let start = null;

  const frame = (ts) => {
    if (!start) start = ts;
    const elapsed = ts - start;
    const alpha = Math.max(0, 1 - (elapsed / DURATION) ** 2);

    // Soft trail fade — semi-transparent clear creates motion blur
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    ctx.fillRect(0, 0, w, h);

    ctx.font = `${fontSize}px "JetBrains Mono", monospace`;
    ctx.fillStyle = `rgba(88, 166, 255, ${alpha * 0.85})`;

    for (let i = 0; i < drops.length; i++) {
      ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * fontSize, drops[i] * fontSize);
      if (drops[i] * fontSize > h && Math.random() > 0.97) drops[i] = 0;
      drops[i] += 0.7;
    }

    if (elapsed < DURATION) requestAnimationFrame(frame);
    else done();
  };
  requestAnimationFrame(frame);
}

// ── CIRCUIT BOARD ────────────────────────────────────────────────
function playCircuit(ctx, w, h, done) {
  const nodes = Array.from({ length: 30 }, () => ({
    x: Math.random() * w, y: Math.random() * h,
    r: Math.random() * 3 + 1,
    vx: (Math.random() - 0.5) * 1.2, vy: (Math.random() - 0.5) * 1.2,
  }));
  let start = null;

  const frame = (ts) => {
    if (!start) start = ts;
    const elapsed = ts - start;
    const alpha = Math.max(0, 1 - (elapsed / DURATION) ** 2);

    ctx.fillStyle = 'rgba(0,0,0,0.07)';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < nodes.length; i++) {
      nodes[i].x += nodes[i].vx;
      nodes[i].y += nodes[i].vy;
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 180) {
          const a = (1 - d / 180) * alpha * 0.7;
          ctx.strokeStyle = `rgba(188, 140, 255, ${a})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
      ctx.shadowColor = `rgba(188, 140, 255, ${alpha * 0.8})`;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(nodes[i].x, nodes[i].y, nodes[i].r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(188, 140, 255, ${alpha})`;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    if (elapsed < DURATION) requestAnimationFrame(frame);
    else done();
  };
  requestAnimationFrame(frame);
}

// ── COMMIT GRID ──────────────────────────────────────────────────
function playCommits(ctx, w, h, done) {
  const size = 12, gap = 3;
  const cols = Math.floor(w / (size + gap));
  const rows = 7;
  const startX = (w - cols * (size + gap)) / 2;
  const startY = (h - rows * (size + gap)) / 2;
  const COLORS = ['rgba(14,68,41,0.7)', 'rgba(0,109,50,0.8)', 'rgba(38,166,65,0.9)', 'rgba(57,211,83,1)'];
  const total = cols * rows;
  let start = null;

  const frame = (ts) => {
    if (!start) start = ts;
    const elapsed = ts - start;
    const alpha = Math.max(0, 1 - (elapsed / DURATION) ** 2);

    clear(ctx, w, h);

    const filled = Math.floor((elapsed / (DURATION * 0.7)) * total);
    for (let i = 0; i < Math.min(filled, total); i++) {
      const col = i % cols, row = Math.floor(i / cols);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = COLORS[Math.floor(Math.random() * COLORS.length)];
      ctx.shadowColor = 'rgba(57,211,83,0.6)';
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.roundRect(startX + col * (size + gap), startY + row * (size + gap), size, size, 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    if (elapsed < DURATION) requestAnimationFrame(frame);
    else done();
  };
  requestAnimationFrame(frame);
}

// ── GIT LOG ──────────────────────────────────────────────────────
function playGitlog(ctx, w, h, done) {
  const lines = [
    { text: '$ git log --oneline', color: 'rgba(63,185,80,' },
    { text: '* a4f2b1c  feat: joined new company', color: 'rgba(88,166,255,' },
    { text: '* 8e3d9a0  feat: launched product v1', color: 'rgba(188,140,255,' },
    { text: '* 2c1f5b3  feat: first freelance client', color: 'rgba(88,166,255,' },
    { text: '* 0a9d3f1  init: started career', color: 'rgba(63,185,80,' },
  ];
  const fs = 15;
  let start = null;
  ctx.font = `${fs}px "JetBrains Mono", monospace`;

  const frame = (ts) => {
    if (!start) start = ts;
    const elapsed = ts - start;
    const alpha = Math.max(0, 1 - (elapsed / DURATION) ** 2);

    clear(ctx, w, h);

    const shown = Math.floor((elapsed / (DURATION * 0.6)) * lines.length);
    const totalH = lines.length * (fs + 10);
    lines.slice(0, Math.min(shown + 1, lines.length)).forEach((line, i) => {
      const y = h / 2 - totalH / 2 + i * (fs + 10) + fs;
      const lineAlpha = i < shown ? alpha : alpha * ((elapsed % (DURATION * 0.2)) / (DURATION * 0.2));
      ctx.shadowColor = line.color + '0.6)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = line.color + Math.max(0, lineAlpha).toFixed(2) + ')';
      ctx.fillText(line.text, Math.max(40, (w - ctx.measureText(lines[3].text).width) / 2), y);
    });
    ctx.shadowBlur = 0;

    if (elapsed < DURATION) requestAnimationFrame(frame);
    else done();
  };
  requestAnimationFrame(frame);
}

// ── DATA STREAM ──────────────────────────────────────────────────
function playDataStream(ctx, w, h, done) {
  const rows = 9;
  const packets = Array.from({ length: 35 }, (_, i) => ({
    x: Math.random() * w,
    y: Math.floor(i % rows) * (h / rows) + h / rows / 2,
    speed: Math.random() * 6 + 3,
    len: Math.random() * 120 + 60,
  }));
  let start = null;

  const frame = (ts) => {
    if (!start) start = ts;
    const elapsed = ts - start;
    const alpha = Math.max(0, 1 - (elapsed / DURATION) ** 2);

    ctx.fillStyle = 'rgba(0,0,0,0.05)';
    ctx.fillRect(0, 0, w, h);

    packets.forEach(p => {
      p.x += p.speed;
      if (p.x > w + p.len) p.x = -p.len;
      const grad = ctx.createLinearGradient(p.x - p.len, 0, p.x, 0);
      grad.addColorStop(0, 'rgba(88,166,255,0)');
      grad.addColorStop(1, `rgba(88,166,255,${alpha * 0.9})`);
      ctx.beginPath();
      ctx.moveTo(p.x - p.len, p.y);
      ctx.lineTo(p.x, p.y);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.shadowColor = 'rgba(188,140,255,0.8)';
      ctx.shadowBlur = 5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(188,140,255,${alpha})`;
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    if (elapsed < DURATION) requestAnimationFrame(frame);
    else done();
  };
  requestAnimationFrame(frame);
}

// ── SIGNAL RINGS ─────────────────────────────────────────────────
function playSignal(ctx, w, h, done) {
  const cx = w / 2, cy = h / 2;
  let start = null;

  const frame = (ts) => {
    if (!start) start = ts;
    const elapsed = ts - start;
    const alpha = Math.max(0, 1 - (elapsed / DURATION) ** 2);
    const progress = elapsed / DURATION;

    clear(ctx, w, h);

    for (let i = 0; i < 10; i++) {
      const r = progress * Math.max(w, h) * 0.8 * (i / 10 + 0.08);
      const a = Math.max(0, alpha * (1 - i / 10) * 0.9);
      ctx.shadowColor = `rgba(63,185,80,${a})`;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(63,185,80,${a})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(63,185,80,${alpha})`;
    ctx.fill();

    if (elapsed < DURATION) requestAnimationFrame(frame);
    else done();
  };
  requestAnimationFrame(frame);
}

// ─────────────────────────────────────────────────────────────────
const PLAYERS = { code: playCode, circuit: playCircuit, commits: playCommits, gitlog: playGitlog, datastream: playDataStream, signal: playSignal };

export default function ScrollTransitionOverlay() {
  const canvasRef = useRef(null);
  const playingRef = useRef(false);
  const lastSectionRef = useRef(null);

  const play = useCallback((variant) => {
    const canvas = canvasRef.current;
    if (!canvas || playingRef.current) return;
    const fn = PLAYERS[variant];
    if (!fn) return;

    playingRef.current = true;
    canvas.style.opacity = '1';
    canvas.style.pointerEvents = 'none'; // never block clicks

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    fn(ctx, canvas.width, canvas.height, () => {
      // Fade out the canvas itself
      canvas.style.opacity = '0';
      setTimeout(() => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        playingRef.current = false;
      }, 400);
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const variant = entry.target.dataset.transition;
          if (variant && variant !== lastSectionRef.current) {
            lastSectionRef.current = variant;
            play(variant);
          }
        }
      });
    }, { threshold: 0.2 });

    const sections = document.querySelectorAll('[data-transition]');
    sections.forEach(s => observer.observe(s));

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [play]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0, left: 0,
        width: '100vw', height: '100vh',
        zIndex: 9998,
        opacity: 0,
        pointerEvents: 'none',
        transition: 'opacity 0.4s ease',
        mixBlendMode: 'screen', // Blends additively with content underneath
      }}
    />
  );
}
