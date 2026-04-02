'use client';

import { useEffect, useRef } from 'react';
import { usePianoStore } from '@/store/piano-store';

export default function VisualBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);
  const { activeNotes } = usePianoStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);

      // Ambient floating orbs
      const time = Date.now() * 0.001;
      for (let i = 0; i < 3; i++) {
        const x = w * (0.2 + 0.3 * i) + Math.sin(time * 0.3 + i * 2) * 60;
        const y = h * 0.4 + Math.cos(time * 0.2 + i * 1.5) * 40;
        const r = 80 + Math.sin(time * 0.5 + i) * 30;
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
        gradient.addColorStop(0, `rgba(${100 + i * 30}, ${60 + i * 20}, ${200 + i * 20}, 0.06)`);
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);
      }

      // Note particles
      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.y -= p.vy;
        p.x += Math.sin(p.y * 0.02 + p.seed) * 0.5;
        p.life -= 0.008;
        p.size *= 0.998;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        gradient.addColorStop(0, `rgba(${p.r}, ${p.g}, ${p.b}, ${p.life * 0.6})`);
        gradient.addColorStop(0.5, `rgba(${p.r}, ${p.g}, ${p.b}, ${p.life * 0.2})`);
        gradient.addColorStop(1, `rgba(${p.r}, ${p.g}, ${p.b}, 0)`);
        ctx.fillStyle = gradient;
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // Spawn particles when notes are active
  useEffect(() => {
    if (activeNotes.size === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;

    activeNotes.forEach((note) => {
      // Map note to x position
      const noteHash = note.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
      const x = (noteHash % 100) / 100 * w;

      for (let i = 0; i < 2; i++) {
        particlesRef.current.push({
          x: x + (Math.random() - 0.5) * 40,
          y: h - 10,
          vy: 0.8 + Math.random() * 1.2,
          size: 8 + Math.random() * 16,
          life: 1,
          seed: Math.random() * 100,
          r: 130 + Math.random() * 60,
          g: 80 + Math.random() * 40,
          b: 220 + Math.random() * 35,
        });
      }
    });

    // Cap particles
    if (particlesRef.current.length > 150) {
      particlesRef.current = particlesRef.current.slice(-150);
    }
  }, [activeNotes]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      aria-hidden="true"
      style={{ pointerEvents: 'none' }}
    />
  );
}

interface Particle {
  x: number;
  y: number;
  vy: number;
  size: number;
  life: number;
  seed: number;
  r: number;
  g: number;
  b: number;
}
