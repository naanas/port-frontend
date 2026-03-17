'use client';

import React, { useEffect, useRef, useState } from 'react';

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@$!%?&<>[]{}';

function useTextScramble(finalText, shouldRun) {
  const [display, setDisplay] = useState(finalText.replace(/./g, ' '));
  const rafRef = useRef(null);
  const frameRef = useRef(0);

  useEffect(() => {
    if (!shouldRun) return;
    const totalFrames = finalText.length * 5;

    const tick = () => {
      frameRef.current += 1;
      const progress = frameRef.current / totalFrames;
      const revealCount = Math.floor(progress * finalText.length);

      const chars = finalText.split('').map((ch, i) => {
        if (ch === ' ') return ' ';
        if (i < revealCount) return ch;
        // Characters ahead of reveal point scramble randomly
        return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
      });

      setDisplay(chars.join(''));

      if (frameRef.current < totalFrames + 8) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDisplay(finalText);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [shouldRun, finalText]);

  return display;
}

/**
 * ScrambleText — wraps a piece of text and runs a decode-scramble animation
 * when it enters the viewport for the first time.
 */
export default function ScrambleText({ children, as: Tag = 'span', className, style }) {
  const [triggered, setTriggered] = useState(false);
  const ref = useRef(null);
  const text = typeof children === 'string' ? children : '';
  const scrambled = useTextScramble(text, triggered);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setTriggered(true); observer.disconnect(); } },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={className} style={{ fontVariantNumeric: 'tabular-nums', ...style }}>
      {scrambled}
    </Tag>
  );
}
