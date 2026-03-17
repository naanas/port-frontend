'use client';

import React, { useEffect, useRef } from 'react';

/**
 * 3D Data Sphere Animation for the Hero Section.
 * Replaces the old grid wave with a premium, rotating tech sphere
 * made of nodes and connections that reacts to mouse and scroll.
 */
export default function ScrollSequence() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let width, height;
    let raf;

    // Mouse and scroll tracking
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;
    let scrollY = 0;

    // Sphere configuration
    const DOTS_AMOUNT = 600;
    const DOT_RADIUS = 1.5;
    let GLOBE_RADIUS = 250;
    let PROJECTION_CENTER_X = 0;
    let PROJECTION_CENTER_Y = 0;
    const GLOBE_CENTER_Z = -GLOBE_RADIUS;

    class Dot {
      constructor() {
        // Distribute points evenly on a sphere using Fibonacci spiral
        this.theta = Math.random() * 2 * Math.PI; // azimuthal angle
        this.phi = Math.acos((Math.random() * 2) - 1); // polar angle
        
        // Calculate 3D coordinates based on radius
        this.xOrigin = GLOBE_RADIUS * Math.sin(this.phi) * Math.cos(this.theta);
        this.yOrigin = GLOBE_RADIUS * Math.sin(this.phi) * Math.sin(this.theta);
        this.zOrigin = GLOBE_RADIUS * Math.cos(this.phi);
        
        this.size = Math.random() * 1.5 + 0.5;
        this.baseColor = Math.random() > 0.8 ? 'rgba(188, 140, 255, 1)' : 'rgba(88, 166, 255, 0.8)'; // accent or purple
      }

      // Rotate coordinates in 3D space
      update(rotationX, rotationY) {
        // Rotate around Y axis (Left/Right)
        let rotY_x = this.xOrigin * Math.cos(rotationY) - this.zOrigin * Math.sin(rotationY);
        let rotY_z = this.xOrigin * Math.sin(rotationY) + this.zOrigin * Math.cos(rotationY);

        // Rotate around X axis (Up/Down)
        let rotX_y = this.yOrigin * Math.cos(rotationX) - rotY_z * Math.sin(rotationX);
        let rotX_z = this.yOrigin * Math.sin(rotationX) + rotY_z * Math.cos(rotationX);

        // Substantially push it back from the camera to avoid clipping
        let finalZ = rotX_z - GLOBE_RADIUS * 1.5;

        // Simple perspective projection
        const FIELD_OF_VIEW = width * 0.8;
        const sizeProjection = FIELD_OF_VIEW / (FIELD_OF_VIEW - finalZ);
        
        this.xProjected = (rotY_x * sizeProjection) + PROJECTION_CENTER_X;
        this.yProjected = (rotX_y * sizeProjection) + PROJECTION_CENTER_Y;
        this.scaleProjected = sizeProjection;
        this.z = finalZ; // For depth sorting
      }

      draw() {
        // Don't draw if it's too far behind (culling) or too small
        if (this.scaleProjected < 0) return;

        ctx.beginPath();
        ctx.arc(this.xProjected, this.yProjected, this.size * this.scaleProjected, 0, Math.PI * 2);
        
        // Opacity drops as the dot goes further back
        const alpha = Math.max(0, 1 + (this.z / GLOBE_RADIUS));
        ctx.fillStyle = this.baseColor.replace(/[\d.]+\)$/g, `${alpha})`);
        ctx.fill();
        return { x: this.xProjected, y: this.yProjected, z: this.z, alpha };
      }
    }

    let dots = [];
    let time = 0;

    const init = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      
      const dpr = window.devicePixelRatio || 1;
      width = parent.clientWidth;
      height = parent.clientHeight;
      
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
      canvas.style.width = '100%';
      canvas.style.height = '100%';

      PROJECTION_CENTER_X = width / 2;
      // Shift globe slightly right on desktop to balance text
      if (width > 768) PROJECTION_CENTER_X = width * 0.7; 
      PROJECTION_CENTER_Y = height / 2;
      GLOBE_RADIUS = Math.min(width, height) * 0.35;

      // Initialize dots with Fibonacci distribution for even spread
      dots = [];
      const goldenRatio = (1 + Math.sqrt(5)) / 2;
      const angleIncrement = Math.PI * 2 * goldenRatio;
      
      for (let i = 0; i < DOTS_AMOUNT; i++) {
        const t = i / DOTS_AMOUNT;
        const phi = Math.acos(1 - 2 * t);
        const theta = angleIncrement * i;
        
        const dot = new Dot();
        dot.phi = phi;
        dot.theta = theta;
        dot.xOrigin = GLOBE_RADIUS * Math.sin(phi) * Math.cos(theta);
        dot.yOrigin = GLOBE_RADIUS * Math.sin(phi) * Math.sin(theta);
        dot.zOrigin = GLOBE_RADIUS * Math.cos(phi);
        dots.push(dot);
      }
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      time += 0.002; // Auto rotation speed
      
      // Smoothly interpolate mouse coords
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      // Rotation based on time and mouse/scroll
      const rotationY = time + (mouseX * 0.5);
      const rotationX = (mouseY * 0.5) - (scrollY * 0.001);

      // Sort dots by Z index so front dots are drawn last (Painter's Algorithm)
      // Actually we evaluate Z inside the update loop, so we sort afterward
      const visiblePoints = [];

      for (let i = 0; i < dots.length; i++) {
        dots[i].update(rotationX, rotationY);
      }

      // Sort back-to-front
      dots.sort((a, b) => a.z - b.z);

      for (let i = 0; i < dots.length; i++) {
        const pointData = dots[i].draw();
        if (pointData && pointData.z > -GLOBE_RADIUS * 0.2) {
          visiblePoints.push(pointData);
        }
      }

      // Draw high-tech connection lines between close points on the front hemisphere
      ctx.lineWidth = 0.5;
      for (let i = 0; i < visiblePoints.length; i++) {
        for (let j = i + 1; j < visiblePoints.length; j++) {
          const p1 = visiblePoints[i];
          const p2 = visiblePoints[j];
          
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 40) { // Connection threshold
            ctx.beginPath();
            const opacity = (1 - (dist / 40)) * Math.min(p1.alpha, p2.alpha) * 0.3;
            ctx.strokeStyle = `rgba(88, 166, 255, ${opacity})`;
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      raf = requestAnimationFrame(render);
    };

    init();
    render();

    // Event Listeners
    window.addEventListener('resize', init);
    
    const handleScroll = () => { scrollY = window.scrollY; };
    window.addEventListener('scroll', handleScroll, { passive: true });

    const handleMouseMove = (e) => {
      // Normalize mouse from center (-1 to 1)
      targetMouseX = (e.clientX / width) * 2 - 1;
      targetMouseY = (e.clientY / height) * 2 - 1;
    };
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('resize', init);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Position absolutely so it sits behind the hero text
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      <canvas ref={canvasRef} style={{ display: 'block' }} />
    </div>
  );
}
