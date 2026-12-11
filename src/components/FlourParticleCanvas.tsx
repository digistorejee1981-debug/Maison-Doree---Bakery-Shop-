import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  isGold: boolean;
  swayOffset: number;
}

export const FlourParticleCanvas: React.FC<{
  density?: number;
  className?: string;
}> = ({ density = 42, className = 'absolute inset-0 pointer-events-none' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let animId = 0;
    let width = (canvas.width = canvas.offsetWidth || window.innerWidth);
    let height = (canvas.height = canvas.offsetHeight || window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth || window.innerWidth;
      height = canvas.height = canvas.offsetHeight || window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const count = window.innerWidth < 640 ? Math.floor(density * 0.55) : density;
    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: i % 5 === 0 ? 1.8 + Math.random() * 2.2 : 1 + Math.random() * 1.8,
      vy: 0.25 + Math.random() * 0.55,
      vx: (Math.random() - 0.5) * 0.25,
      alpha: 0.22 + Math.random() * 0.45,
      isGold: i % 4 === 0,
      swayOffset: Math.random() * Math.PI * 2,
    }));

    let tick = 0;
    const render = () => {
      tick += 0.015;
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(tick + p.swayOffset) * 0.22;

        if (p.y > height + 10) {
          p.y = -10;
          p.x = Math.random() * width;
        }
        if (p.x > width + 10) p.x = -10;
        if (p.x < -10) p.x = width + 10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        if (p.isGold) {
          const twinkle = 0.5 + 0.5 * Math.sin(tick * 2.4 + p.swayOffset);
          ctx.fillStyle = `rgba(242, 184, 75, ${p.alpha * (0.6 + twinkle * 0.6)})`;
        } else {
          ctx.fillStyle = `rgba(255, 251, 245, ${p.alpha})`;
        }
        ctx.fill();
      }
      animId = requestAnimationFrame(render);
    };
    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [density]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
};
