'use client';

import React, { useEffect, useRef } from 'react';

/**
 * SectionBlend – an invisible, seamless transition between sections.
 * Uses a canvas to render a continuously morphing blob shape
 * with a fade gradient fade so it invisibly blends top and bottom sections.
 */
export default function SectionBlend({ color = '138,43,226' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let raf;
    let t = 0;
    let w = 0, h = 0;

    const resize = () => {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = 220;
    };

    resize();
    window.addEventListener('resize', resize);

    // Point on a morphing blob (polar coordinates with multiple freq)
    const blobPoint = (angle, time, radius, freqs) => {
      let r = radius;
      freqs.forEach(([freq, amp, speed, phase]) => {
        r += Math.sin(angle * freq + time * speed + phase) * amp;
      });
      return {
        x: w / 2 + r * Math.cos(angle),
        y: h / 2 + r * Math.sin(angle)
      };
    };

    const draw = () => {
      t += 0.012;
      ctx.clearRect(0, 0, w, h);

      const freqs = [
        [3, 28, 0.9, 0],
        [5, 16, 1.3, 1.1],
        [7, 10, 0.6, 2.4],
        [2, 20, 0.4, 0.7],
      ];

      const steps = 120;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const angle = (i / steps) * Math.PI * 2;
        const { x, y } = blobPoint(angle, t, Math.min(w, h) * 0.38, freqs);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();

      // Radial gradient: blob center is bright, edges fade to transparent
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.min(w, h) * 0.52);
      g.addColorStop(0, `rgba(${color}, 0.22)`);
      g.addColorStop(0.55, `rgba(${color}, 0.10)`);
      g.addColorStop(1, `rgba(${color}, 0)`);

      ctx.fillStyle = g;
      ctx.fill();

      raf = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, [color]);

  return (
    <div style={{
      position: 'relative',
      margin: '-1px 0',      // overlap 1px with sections so no seam
      lineHeight: 0,
      pointerEvents: 'none',
      // Top and bottom gradient fade so it blends invisibly into adjacent sections
      maskImage: 'linear-gradient(to bottom, transparent 0%, black 25%, black 75%, transparent 100%)',
      WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 25%, black 75%, transparent 100%)',
    }}>
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '220px', display: 'block' }}
      />
    </div>
  );
}
