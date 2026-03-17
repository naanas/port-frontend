'use client';

import React, { useEffect, useRef } from 'react';

/**
 * SectionTransition
 * A thematic animated divider that visually represents the next section's topic.
 * 
 * Available variants:
 *  - 'code'       → Falling code characters (Projects)
 *  - 'circuit'    → Circuit board traces growing (Tech Stack)
 *  - 'commits'    → Git commit graph nodes connecting (GitHub)
 *  - 'gitlog'     → Terminal git log lines printing (Experience)
 *  - 'datastream' → Horizontal data packets flowing (Blog/Writing)
 *  - 'signal'     → Radio/pulse signal rings (Contact)
 */
export default function SectionTransition({ variant = 'code' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let running = true;

    const setSize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = 100;
    };
    setSize();
    window.addEventListener('resize', setSize);

    // ── CODE RAIN (Projects) ──────────────────────────────────────
    if (variant === 'code') {
      const chars = '01{}[];=>()const function async await import export'.split('');
      const fontSize = 11;
      const cols = Math.floor(canvas.width / fontSize);
      const drops = Array.from({ length: cols }, () => -Math.random() * 40);

      const draw = () => {
        if (!running) return;
        ctx.fillStyle = 'rgba(8, 12, 20, 0.18)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'rgba(88, 166, 255, 0.55)';
        ctx.font = `${fontSize}px "JetBrains Mono", monospace`;

        for (let i = 0; i < drops.length; i++) {
          const ch = chars[Math.floor(Math.random() * chars.length)];
          ctx.fillText(ch, i * fontSize, drops[i] * fontSize);
          if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
          drops[i] += 0.4;
        }
        animId = requestAnimationFrame(draw);
      };
      draw();
    }

    // ── CIRCUIT BOARD TRACES (Tech Stack) ────────────────────────
    if (variant === 'circuit') {
      const nodes = Array.from({ length: 18 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 3 + 1,
        pulse: Math.random() * Math.PI * 2,
      }));

      const draw = () => {
        if (!running) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw connecting lines between close nodes
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const dx = nodes[i].x - nodes[j].x;
            const dy = nodes[i].y - nodes[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 160) {
              const alpha = (1 - dist / 160) * 0.4;
              ctx.strokeStyle = `rgba(88, 166, 255, ${alpha})`;
              ctx.lineWidth = 1;
              // Draw right-angle traces (circuit style)
              ctx.beginPath();
              ctx.moveTo(nodes[i].x, nodes[i].y);
              ctx.lineTo(nodes[j].x, nodes[i].y); // horizontal
              ctx.lineTo(nodes[j].x, nodes[j].y); // vertical
              ctx.stroke();
            }
          }
        }

        // Draw nodes with pulse
        nodes.forEach(n => {
          n.pulse += 0.04;
          const glow = (Math.sin(n.pulse) + 1) / 2;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(188, 140, 255, ${0.4 + glow * 0.6})`;
          ctx.fill();
        });

        animId = requestAnimationFrame(draw);
      };
      draw();
    }

    // ── COMMIT GRAPH (GitHub) ────────────────────────────────────
    if (variant === 'commits') {
      const cols = 52;
      const rows = 7;
      const size = Math.min(Math.floor((canvas.width - 20) / cols), 12);
      const gap = 3;
      const totalW = (size + gap) * cols;
      const startX = (canvas.width - totalW) / 2;

      const cells = Array.from({ length: rows * cols }, () => ({
        level: 0,
        target: Math.random() > 0.65 ? Math.floor(Math.random() * 4) + 1 : 0,
        fill: 0,
        delay: Math.random() * 120,
      }));

      let t = 0;
      const COLORS = ['rgba(22,27,34,0.8)', '#0e4429', '#006d32', '#26a641', '#39d353'];

      const draw = () => {
        if (!running) return;
        t++;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        cells.forEach((cell, i) => {
          if (t > cell.delay && cell.level < cell.target) {
            cell.fill += 0.05;
            if (cell.fill >= 1) { cell.fill = 0; cell.level++; }
          }
          const col = i % cols;
          const row = Math.floor(i / cols);
          const x = startX + col * (size + gap);
          const y = (canvas.height / 2 - (rows * (size + gap)) / 2) + row * (size + gap);

          const baseColor = COLORS[cell.level] || COLORS[0];
          ctx.fillStyle = baseColor;
          ctx.beginPath();
          ctx.roundRect(x, y, size, size, 2);
          ctx.fill();
        });

        animId = requestAnimationFrame(draw);
      };
      draw();
    }

    // ── GIT LOG (Experience) ─────────────────────────────────────
    if (variant === 'gitlog') {
      const lines = [
        '* commit a4f2b1c  feat: joined new company',
        '* commit 8e3d9a0  feat: launched first product',
        '* commit 2c1f5b3  feat: first freelance client',
        '* commit 7b4e8c2  feat: graduated & first job offer',
        '* commit 0a9d3f1  init: started coding journey',
      ];
      const fs = 11;
      ctx.font = `${fs}px "JetBrains Mono", monospace`;
      let displayedChars = Array(lines.length).fill(0);
      let lineIdx = 0;

      const draw = () => {
        if (!running) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (lineIdx < lines.length) {
          displayedChars[lineIdx] += 1.5;
          if (displayedChars[lineIdx] >= lines[lineIdx].length) {
            displayedChars[lineIdx] = lines[lineIdx].length;
            if (lineIdx < lines.length - 1) lineIdx++;
          }
        }

        const totalH = lines.length * (fs + 6);
        const startY = (canvas.height - totalH) / 2 + fs;

        lines.forEach((line, i) => {
          const shown = Math.floor(displayedChars[i]);
          if (shown <= 0) return;
          const text = line.slice(0, shown);
          // Color-code the hash
          const parts = text.split(' ');
          let x = 20;
          parts.forEach((part, pi) => {
            ctx.fillStyle =
              pi === 0 ? 'rgba(63, 185, 80, 0.8)' :
              pi === 1 ? 'rgba(88, 166, 255, 0.7)' :
              pi === 2 ? 'rgba(188, 140, 255, 0.8)' :
              'rgba(230, 237, 243, 0.7)';
            ctx.fillText(part + ' ', x, startY + i * (fs + 6));
            x += ctx.measureText(part + ' ').width;
          });
        });

        // Reset and loop
        if (lineIdx === lines.length - 1 && displayedChars[lineIdx] >= lines[lineIdx].length) {
          setTimeout(() => {
            displayedChars = Array(lines.length).fill(0);
            lineIdx = 0;
          }, 2500);
        }

        animId = requestAnimationFrame(draw);
      };
      draw();
    }

    // ── DATA STREAM (Blog) ───────────────────────────────────────
    if (variant === 'datastream') {
      const packets = Array.from({ length: 20 }, (_, i) => ({
        x: Math.random() * canvas.width,
        y: (i % 5) * (canvas.height / 5) + canvas.height / 10,
        speed: Math.random() * 1.5 + 0.5,
        len: Math.random() * 60 + 20,
        alpha: Math.random() * 0.5 + 0.3,
      }));

      const draw = () => {
        if (!running) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        packets.forEach(p => {
          p.x += p.speed;
          if (p.x > canvas.width + p.len) p.x = -p.len;

          const grad = ctx.createLinearGradient(p.x - p.len, 0, p.x, 0);
          grad.addColorStop(0, `rgba(88, 166, 255, 0)`);
          grad.addColorStop(0.7, `rgba(88, 166, 255, ${p.alpha})`);
          grad.addColorStop(1, `rgba(188, 140, 255, ${p.alpha})`);

          ctx.beginPath();
          ctx.moveTo(p.x - p.len, p.y);
          ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Leading dot
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(188, 140, 255, ${p.alpha + 0.3})`;
          ctx.fill();
        });

        animId = requestAnimationFrame(draw);
      };
      draw();
    }

    // ── SIGNAL RINGS (Contact) ───────────────────────────────────
    if (variant === 'signal') {
      const rings = Array.from({ length: 6 }, (_, i) => ({
        r: 0,
        maxR: 60 + i * 30,
        alpha: 0,
        delay: i * 40,
        t: 0,
      }));

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      let t = 0;

      const draw = () => {
        if (!running) return;
        t++;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Center dot
        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(63, 185, 80, 0.9)';
        ctx.fill();

        rings.forEach(ring => {
          if (t < ring.delay) return;
          ring.t++;
          ring.r = (ring.t / 80) * ring.maxR;
          ring.alpha = Math.max(0, 0.7 - ring.r / ring.maxR);

          if (ring.r >= ring.maxR) {
            ring.r = 0;
            ring.t = 0;
          }

          ctx.beginPath();
          ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(63, 185, 80, ${ring.alpha})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        });

        animId = requestAnimationFrame(draw);
      };
      draw();
    }

    return () => {
      running = false;
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', setSize);
    };
  }, [variant]);

  return (
    <div className="section-transition">
      <canvas ref={canvasRef} className="transition-canvas" />
      <style jsx>{`
        .section-transition {
          width: 100%;
          height: 100px;
          position: relative;
          overflow: hidden;
          /* Fade edges left and right */
          -webkit-mask-image: linear-gradient(
            to right,
            transparent 0%,
            black 8%,
            black 92%,
            transparent 100%
          );
          mask-image: linear-gradient(
            to right,
            transparent 0%,
            black 8%,
            black 92%,
            transparent 100%
          );
        }

        .transition-canvas {
          width: 100%;
          height: 100px;
          display: block;
        }
      `}</style>
    </div>
  );
}
