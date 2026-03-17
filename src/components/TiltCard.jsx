'use client';

import React, { useRef } from 'react';

/**
 * TiltCard — wraps children in a 3D perspective-tilt container.
 * On mouse move: rotates on X/Y axes + moves a specular highlight spot.
 * On mouse leave: snaps back smoothly.
 */
export default function TiltCard({ children, className = '', style = {} }) {
  const cardRef = useRef(null);
  const glowRef = useRef(null);
  const rafRef = useRef(null);
  const stateRef = useRef({ rx: 0, ry: 0, active: false });

  const onMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    // Max tilt: ±12 degrees
    stateRef.current.rx = -(dy / (rect.height / 2)) * 10;
    stateRef.current.ry = (dx / (rect.width / 2)) * 10;
    stateRef.current.active = true;

    // Specular glow position
    if (glowRef.current) {
      const px = ((e.clientX - rect.left) / rect.width) * 100;
      const py = ((e.clientY - rect.top) / rect.height) * 100;
      glowRef.current.style.background =
        `radial-gradient(circle at ${px}% ${py}%, rgba(255,255,255,0.12) 0%, transparent 60%)`;
    }

    if (!rafRef.current) {
      const animate = () => {
        if (card) {
          const { rx, ry } = stateRef.current;
          card.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.03,1.03,1.03)`;
        }
        rafRef.current = null;
      };
      rafRef.current = requestAnimationFrame(animate);
    }
  };

  const onMouseLeave = () => {
    const card = cardRef.current;
    stateRef.current.active = false;
    if (card) {
      card.style.transform = 'perspective(700px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
    }
    if (glowRef.current) glowRef.current.style.background = 'none';
  };

  return (
    <div
      ref={cardRef}
      className={className}
      style={{
        ...style,
        transformStyle: 'preserve-3d',
        transition: 'transform 0.45s cubic-bezier(0.2,0.8,0.2,1)',
        willChange: 'transform',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      {/* Specular highlight overlay */}
      <div
        ref={glowRef}
        style={{
          position: 'absolute', inset: 0,
          pointerEvents: 'none',
          zIndex: 10,
          borderRadius: 'inherit',
          transition: 'background 0.1s',
        }}
      />
      {children}
    </div>
  );
}
