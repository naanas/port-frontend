'use client';

import React, { useEffect, useRef } from 'react';

/**
 * Advanced Tech Wave Divider.
 * Draws multiple overlapping, phase-shifting sine waves simulating 
 * data frequencies or acoustic analysis for a high-tech fullstack feel.
 */
export default function TechWaveDivider() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;
    let time = 0;
    
    // Wave configuration
    const waves = [
      { amplitude: 15, frequency: 0.015, speed: 0.02, phase: 0, opacity: 0.7, color: '88, 166, 255' },    // Accent blue
      { amplitude: 25, frequency: 0.008, speed: 0.015, phase: Math.PI, opacity: 0.3, color: '188, 140, 255' }, // Purple
      { amplitude: 8, frequency: 0.025, speed: 0.03, phase: Math.PI / 2, opacity: 0.5, color: '165, 214, 255' } // Light blue
    ];

    const resize = () => {
      // Create a high resolution canvas but scale it down via CSS for crisp rendering
      const dpr = window.devicePixelRatio || 1;
      // Use parent container width
      const width = canvas.parentElement ? canvas.parentElement.clientWidth : window.innerWidth;
      const height = 80;
      
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
      canvas.style.width = '100%';
      canvas.style.height = `${height}px`;
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      time += 1;
      
      // We use the CSS width since we scaled the canvas
      const w = parseInt(canvas.style.width) === NaN ? window.innerWidth : canvas.clientWidth;
      const h = 80;
      const midY = h / 2;

      ctx.clearRect(0, 0, w, h);

      waves.forEach(wave => {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 2) {
          // Add a dampening effect at edges so the wave fades smoothly into horizontal line at the ends
          const edgeDampen = Math.sin((x / w) * Math.PI);
          
          const y = midY + Math.sin(x * wave.frequency + time * wave.speed + wave.phase) * wave.amplitude * edgeDampen;
          
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        // Apply a glowing gradient stroke
        const grad = ctx.createLinearGradient(0, 0, w, 0);
        grad.addColorStop(0, `rgba(${wave.color}, 0)`);
        grad.addColorStop(0.2, `rgba(${wave.color}, ${wave.opacity})`);
        grad.addColorStop(0.8, `rgba(${wave.color}, ${wave.opacity})`);
        grad.addColorStop(1, `rgba(${wave.color}, 0)`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        // Optional: slight glow using shadowBlur slows down performance, we skip it for 60fps
        ctx.stroke();
      });

      raf = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div style={{ width: '100%', overflow: 'hidden', padding: '1rem 0' }}>
      <canvas ref={canvasRef} style={{ display: 'block' }} />
    </div>
  );
}
