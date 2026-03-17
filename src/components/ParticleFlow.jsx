'use client';

import React, { useEffect, useRef } from 'react';

/**
 * ParticleFlow — a horizontal data-stream transition between sections.
 * 300+ particles with individual velocities, influenced by a 2D value-noise field,
 * top/bottom masked so it blends seamlessly into adjacent sections.
 */
export default function ParticleFlow({ accentHue = 270 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let raf;
    let W = 0, H = 100;
    let t = 0;

    const resize = () => {
      W = canvas.width = canvas.offsetWidth;
      H = canvas.height = 100;
    };
    resize();
    window.addEventListener('resize', resize);

    // ---- 2D value noise helpers (no library needed) ----
    const hash = (x, y) => {
      let h = (x * 127 + y * 311) ^ ((x * 311) >> 2);
      h = Math.sin(h) * 43758.5453;
      return h - Math.floor(h);
    };
    const valueNoise = (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y);
      const xf = x - xi, yf = y - yi;
      const u = xf * xf * (3 - 2 * xf);
      const v = yf * yf * (3 - 2 * yf);
      const a = hash(xi, yi);
      const b = hash(xi + 1, yi);
      const c = hash(xi, yi + 1);
      const d = hash(xi + 1, yi + 1);
      return a + u*(b-a) + v*(c-a) + u*v*(a-b-c+d);
    };

    // ---- Initialise particles ----
    const COUNT = 320;
    const particles = Array.from({ length: COUNT }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      size: Math.random() * 1.8 + 0.4,
      speed: Math.random() * 1.4 + 0.3,
      alpha: Math.random() * 0.7 + 0.2,
      hueShift: (Math.random() - 0.5) * 40,
    }));

    const draw = () => {
      t += 0.008;
      ctx.clearRect(0, 0, W, H);

      for (const p of particles) {
        // Sample noise field for Y-drift; X moves continuously (data-stream feel)
        const noiseVal = valueNoise(p.x * 0.006 + t, p.y * 0.012);
        // Drift angle mostly rightward with subtle vertical oscillation
        const angle = (noiseVal - 0.5) * Math.PI * 0.6;
        p.x += Math.cos(angle) * p.speed;
        p.y += Math.sin(angle) * p.speed * 0.4;

        // Wrap horizontally
        if (p.x > W + 4) p.x = -4;
        if (p.x < -4) p.x = W + 4;
        // Wrap vertically within the band
        if (p.y > H + 2) p.y = -2;
        if (p.y < -2) p.y = H + 2;

        // Fade particles near top/bottom edge
        const edgeFade = Math.min(p.y / 20, (H - p.y) / 20, 1);

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${accentHue + p.hueShift}, 85%, 70%, ${p.alpha * edgeFade})`;
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, [accentHue]);

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: '100px',
      overflow: 'hidden',
      pointerEvents: 'none',
      // Mask to fade the top and bottom edges seamlessly into neighbour sections
      maskImage: 'linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)',
      WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)',
    }}>
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '100px', display: 'block' }}
      />
    </div>
  );
}
