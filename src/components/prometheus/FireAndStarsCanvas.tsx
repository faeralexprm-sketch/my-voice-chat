import { useEffect, useRef } from 'react';

/**
 * PROMETHEUS PROJECT: ORIGINS — Phase 3.6 (Golden Emblem)
 * Fire particles rising from below ignite into a persistent starfield.
 *
 * Fixes vs. the original snippet:
 * - `onProgressUpdate` is throttled to whole-percent changes. The original
 *   called the parent's setState on every animation frame (~60 renders/sec).
 * - Pauses when the tab is hidden (document.visibilitychange).
 * - Respects prefers-reduced-motion: renders one static starfield frame.
 * - Caps devicePixelRatio at 2 so 4K displays don't quadruple fill cost.
 * - Star array is hard-capped; resize keeps existing stars instead of
 *   resetting particle state.
 */

export const MAX_STARS = 600;
const MAX_FIRE_PARTICLES = 35;
const INITIAL_STARS = 250;

interface FireAndStarsCanvasProps {
  onProgressUpdate?: (progress: number) => void;
}

export default function FireAndStarsCanvas({ onProgressUpdate }: FireAndStarsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(onProgressUpdate);
  progressRef.current = onProgressUpdate;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    interface StarParticle {
      x: number; y: number; size: number; maxOpacity: number;
      angle: number; blinkSpeed: number;
    }
    interface FireParticle {
      x: number; y: number; speedX: number; speedY: number;
      size: number; opacity: number;
    }

    let fireParticles: FireParticle[] = [];
    let starParticles: StarParticle[] = [];
    let animationFrameId = 0;
    let running = !reducedMotion;
    let lastReportedPercent = -1;

    const makeStar = (x?: number, y?: number, size?: number, isNew = false): StarParticle => ({
      x: x ?? Math.random() * canvas.width,
      y: y ?? Math.random() * canvas.height,
      size: (size ?? Math.random() * 1.1) * (isNew ? 1.2 : 0.6),
      maxOpacity: Math.random() * 0.6 + (isNew ? 0.3 : 0.1),
      angle: Math.random() * Math.PI * 2,
      blinkSpeed: Math.random() * 0.012 + 0.004,
    });

    const resetFire = (p: FireParticle, randomY = false) => {
      p.x = Math.random() * canvas.width;
      p.y = randomY ? Math.random() * canvas.height : canvas.height + 20;
      p.speedY = Math.random() * 4 + 2.5;
      p.speedX = (Math.random() - 0.5) * 2;
      p.size = Math.random() * 1.1 + 0.4;
      p.opacity = Math.random() * 0.6 + 0.2;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const reportProgress = () => {
      const percent = Math.floor((starParticles.length / MAX_STARS) * 100);
      if (percent !== lastReportedPercent) {
        lastReportedPercent = percent;
        progressRef.current?.(starParticles.length / MAX_STARS);
      }
    };

    const drawStar = (s: StarParticle) => {
      const opacity = ((Math.sin(s.angle) + 1) / 2) * s.maxOpacity;
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.restore();
    };

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      starParticles.forEach(drawStar);
      reportProgress();
    };

    const init = (randomY = false) => {
      fireParticles = Array.from({ length: MAX_FIRE_PARTICLES }, () => {
        const p = {} as FireParticle;
        resetFire(p, randomY);
        return p;
      });
      if (starParticles.length === 0) {
        starParticles = Array.from({ length: INITIAL_STARS }, () => makeStar());
      }
    };

    const render = () => {
      if (!running) return;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (const s of starParticles) {
        s.angle += s.blinkSpeed;
        drawStar(s);
      }

      for (const p of fireParticles) {
        p.y -= p.speedY;
        p.x += p.speedX;
        p.speedY *= 0.988;
        if (p.y < -10 || p.speedY < 0.1) {
          if (starParticles.length < MAX_STARS && Math.random() > 0.94) {
            starParticles.push(makeStar(p.x, Math.max(0, p.y), p.size, true));
          }
          resetFire(p);
        }
        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.beginPath();
        ctx.strokeStyle = '#ff8c00';
        ctx.lineWidth = p.size;
        ctx.lineCap = 'round';
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.speedX * 1.2, p.y + p.speedY * 1.5);
        ctx.stroke();
        ctx.restore();
      }

      if (starParticles.length < MAX_STARS && Math.random() > 0.96) {
        starParticles.push(makeStar());
      }

      reportProgress();
      animationFrameId = requestAnimationFrame(render);
    };

    const onVisibility = () => {
      if (reducedMotion) return;
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(animationFrameId);
      } else if (!running) {
        running = true;
        animationFrameId = requestAnimationFrame(render);
      }
    };

    const onResize = () => {
      resize();
      if (reducedMotion) drawStaticFrame();
    };

    resize();
    init(true);
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    if (reducedMotion) {
      drawStaticFrame();
    } else {
      animationFrameId = requestAnimationFrame(render);
    }

    return () => {
      running = false;
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 z-[2] pointer-events-none"
      style={{ mixBlendMode: 'screen' }}
    />
  );
}
