'use client';

import React, { useEffect, useRef } from 'react';

/**
 * Interactive Neural Network / Constellation background.
 * Nodes float around and connect when near each other, reacting to mouse proximity.
 */
export default function DynamicBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let W, H;
    let particles = [];
    const connectionDist = 130;
    const mouseConnectionDist = 180;
    
    // Track mouse position
    let mouse = { x: null, y: null };

    // Set canvas dimensions and initialize particles
    const resize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      init();
    };

    class Particle {
      constructor() {
        this.x = Math.random() * W;
        this.y = Math.random() * H;
        // Slow drifting velocity
        this.vx = (Math.random() - 0.5) * 0.6;
        this.vy = (Math.random() - 0.5) * 0.6;
        this.radius = Math.random() * 1.5 + 0.8;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(88, 166, 255, 0.4)'; // accent color mute
        ctx.fill();
      }

      update() {
        // Bounce off edges smoothly
        if (this.x > W || this.x < 0) this.vx = -this.vx;
        if (this.y > H || this.y < 0) this.vy = -this.vy;

        this.x += this.vx;
        this.y += this.vy;

        // Interactive "parallax/repel" effect when mouse is near
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          // If close to mouse, very subtle push away
          if (dist < 100) {
            const force = (100 - dist) / 100;
            this.x -= (dx / dist) * force * 1.5;
            this.y -= (dy / dist) * force * 1.5;
          }
        }

        this.draw();
      }
    }

    const init = () => {
      particles = [];
      // Calculate amount of particles based on screen area (responsive)
      let count = Math.floor((W * H) / 16000);
      if (count > 120) count = 120; // Cap at 120 to keep performance clean
      if (count < 40) count = 40;   // Minimum 40 for mobile

      for (let i = 0; i < count; i++) {
        particles.push(new Particle());
      }
    };

    let raf;
    const animate = () => {
      ctx.clearRect(0, 0, W, H);

      // Update all particles
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
      }

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < connectionDist) {
            ctx.beginPath();
            // Opacity fades as distance increases
            const opacity = 1 - dist / connectionDist;
            ctx.strokeStyle = `rgba(88, 166, 255, ${opacity * 0.4})`; // blue
            ctx.lineWidth = 0.6;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }

        // Draw connections to the mouse cursor (purple accent)
        if (mouse.x !== null && mouse.y !== null) {
          const dx = particles[i].x - mouse.x;
          const dy = particles[i].y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < mouseConnectionDist) {
            ctx.beginPath();
            const opacity = 1 - dist / mouseConnectionDist;
            ctx.strokeStyle = `rgba(188, 140, 255, ${opacity * 0.6})`; // purple
            ctx.lineWidth = 0.8;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }

      raf = requestAnimationFrame(animate);
    };

    // Event Listeners
    resize();
    window.addEventListener('resize', resize);
    
    // We attach to window since canvas has pointerEvents: 'none'
    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const handleMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseout', handleMouseLeave); // when leaving the window entirely

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseout', handleMouseLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 0,
        pointerEvents: 'none',
        background: 'transparent', // Make sure canvas itself has no background
      }}
    />
  );
}
