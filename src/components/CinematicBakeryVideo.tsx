import React, { useEffect, useRef } from 'react';
import {
  HERO_IMAGE,
  IMG_BREAD,
  IMG_CHOCO_CAKE,
  IMG_CUPCAKES,
  IMG_PASTRIES,
  IMG_WEDDING_CAKE,
} from '../data/bakeryData';

interface CinematicBakeryVideoProps {
  scenes?: string[];
  playing?: boolean;
  muted?: boolean;
  playbackRate?: number;
  onProgress?: (progress: number, sceneIndex: number) => void;
  className?: string;
}

const DEFAULT_HERO_SCENES = [
  HERO_IMAGE,
  IMG_PASTRIES,
  IMG_CHOCO_CAKE,
  IMG_CUPCAKES,
  IMG_BREAD,
  IMG_WEDDING_CAKE,
];

export const CinematicBakeryVideo: React.FC<CinematicBakeryVideoProps> = ({
  scenes = DEFAULT_HERO_SCENES,
  playing = true,
  muted = true,
  playbackRate = 1,
  onProgress,
  className = 'w-full h-full object-cover',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 1280;
    canvas.height = 720;

    const loadedImages: HTMLImageElement[] = [];
    scenes.forEach((src) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = src;
      loadedImages.push(img);
    });

    // Attach MediaStream to real HTML5 <video> element for native autoplay compliance
    const videoEl = videoRef.current;
    if (videoEl && typeof (canvas as HTMLCanvasElement & { captureStream?: (fps: number) => MediaStream }).captureStream === 'function') {
      try {
        const stream = (canvas as HTMLCanvasElement & { captureStream: (fps: number) => MediaStream }).captureStream(30);
        videoEl.srcObject = stream;
        videoEl.play().catch(() => {
          // Canvas fallback renders seamlessly underneath
        });
      } catch {
        // Ignore captureStream restriction if unsupported
      }
    }

    const flourMotes = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random() * 1280,
      y: Math.random() * 720,
      r: 1 + (i % 3) * 0.9,
      speed: 0.35 + Math.random() * 0.65,
      gold: i % 4 === 0,
    }));

    const sceneDuration = 4.6;
    const totalDuration = scenes.length * sceneDuration;
    let lastTs = performance.now();
    let rafId = 0;

    const drawCover = (img: HTMLImageElement, zoom: number, panX: number, panY: number, alpha: number) => {
      if (!img.complete || img.naturalWidth === 0) return;
      const cw = canvas.width;
      const ch = canvas.height;
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const canvasRatio = cw / ch;
      let drawW = cw;
      let drawH = ch;
      if (imgRatio > canvasRatio) {
        drawH = ch * zoom;
        drawW = drawH * imgRatio;
      } else {
        drawW = cw * zoom;
        drawH = drawW / imgRatio;
      }
      const dx = (cw - drawW) / 2 + panX;
      const dy = (ch - drawH) / 2 + panY;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, dx, dy, drawW, drawH);
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (playing) {
        timeRef.current = (timeRef.current + dt * playbackRate) % totalDuration;
      }

      const elapsed = timeRef.current;
      const sceneIndex = Math.floor(elapsed / sceneDuration) % scenes.length;
      const nextIndex = (sceneIndex + 1) % scenes.length;
      const localProgress = (elapsed % sceneDuration) / sceneDuration;

      ctx.fillStyle = '#2A180D';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const currentImg = loadedImages[sceneIndex];
      const nextImg = loadedImages[nextIndex];

      const zoom1 = 1.04 + localProgress * 0.08;
      const panX1 = (sceneIndex % 2 === 0 ? -1 : 1) * (localProgress * 26 - 13);
      const panY1 = Math.sin(localProgress * Math.PI) * 10;

      if (currentImg) {
        drawCover(currentImg, zoom1, panX1, panY1, 1);
      }

      // Smooth crossfade during final 22% of each scene
      if (localProgress > 0.78 && nextImg) {
        const blend = (localProgress - 0.78) / 0.22;
        drawCover(nextImg, 1.04, 0, 0, blend);
      }

      // Warm oven glow & flour/gold motes
      const grad = ctx.createRadialGradient(640, 360, 120, 640, 360, 760);
      grad.addColorStop(0, 'rgba(242, 184, 75, 0.05)');
      grad.addColorStop(1, 'rgba(28, 15, 7, 0.42)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (const m of flourMotes) {
        if (playing) {
          m.y += m.speed * playbackRate;
          m.x += Math.sin(elapsed + m.y * 0.01) * 0.35;
          if (m.y > 730) {
            m.y = -10;
            m.x = Math.random() * 1280;
          }
        }
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = m.gold ? 'rgba(242, 184, 75, 0.55)' : 'rgba(255, 251, 245, 0.35)';
        ctx.fill();
      }

      if (onProgress) {
        onProgress(elapsed / totalDuration, sceneIndex);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [scenes, playing, playbackRate, onProgress]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#2A180D]">
      <canvas ref={canvasRef} className={className} />
      <video
        ref={videoRef}
        autoPlay
        loop
        muted={muted}
        playsInline
        className={`absolute inset-0 ${className} pointer-events-none opacity-0`}
        aria-label="Maison Dorée artisanal bakery kitchen promotional reel"
      />
    </div>
  );
};
