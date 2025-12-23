
import React, { useEffect, useRef } from 'react';
import { JarvisMode } from '../types';

interface CentralCoreProps {
  mode: JarvisMode;
  isActive: boolean;
}

const CentralCore: React.FC<CentralCoreProps> = ({ mode, isActive }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let rotation = 0;
    let pulseBase = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const radius = 100;
      
      // Pull color from CSS variable
      const themeColor = getComputedStyle(document.documentElement).getPropertyValue('--jarvis-primary').trim();
      const glowColor = getComputedStyle(document.documentElement).getPropertyValue('--jarvis-primary-glow').trim();
      
      const pulseSpeed = isActive ? 0.08 : 0.03;

      // Outer Ring
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius + 20, 0, Math.PI * 2);
      ctx.strokeStyle = themeColor + '22';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Spinning segments
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(rotation);
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, radius, i * Math.PI / 2, i * Math.PI / 2 + 1);
        ctx.strokeStyle = themeColor;
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      ctx.restore();

      // Inner Core Pulse
      pulseBase += pulseSpeed;
      const pulseMultiplier = mode === JarvisMode.COMBAT ? 1.5 : 1;
      const pulse = 50 + Math.sin(pulseBase) * (isActive ? 30 : 10) * pulseMultiplier;
      
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, pulse);
      gradient.addColorStop(0, themeColor + 'EE');
      gradient.addColorStop(0.6, themeColor + '44');
      gradient.addColorStop(1, 'transparent');
      
      ctx.beginPath();
      ctx.arc(centerX, centerY, pulse, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Neural Particles
      if (isActive || mode === JarvisMode.COMBAT) {
        for (let i = 0; i < (isActive ? 12 : 6); i++) {
          const angle = rotation * (i % 2 === 0 ? 1 : -1) + (i * Math.PI / 4);
          const dist = radius + 30 + Math.sin(pulseBase + i) * 20;
          const x = centerX + Math.cos(angle) * dist;
          const y = centerY + Math.sin(angle) * dist;
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fillStyle = themeColor;
          ctx.fill();
        }
      }

      rotation += isActive ? 0.08 : 0.02;
      animationFrameId = window.requestAnimationFrame(render);
    };

    render();
    return () => window.cancelAnimationFrame(animationFrameId);
  }, [mode, isActive]);

  return (
    <div className="relative group flex flex-col items-center">
      <canvas 
        ref={canvasRef} 
        width={400} 
        height={400} 
        className="w-[400px] h-[400px] transition-transform duration-1000"
      />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none">
        <div className="text-2xl font-orbitron font-black transition-colors duration-500 glow-text text-[var(--jarvis-primary)]">
          {isActive ? 'LINK ACTIVE' : (mode === JarvisMode.COMBAT ? 'WARNING' : 'JARVIS')}
        </div>
        <div className="text-[10px] tracking-[0.4em] uppercase font-medium opacity-60">
          {isActive ? 'VOICE INTERFACE' : `${mode} MODE ACTIVE`}
        </div>
      </div>
      
      {/* Decorative HUD RINGS */}
      <div className="absolute inset-0 border border-[var(--jarvis-primary)]/10 rounded-full animate-spin-slow pointer-events-none"></div>
    </div>
  );
};

export default CentralCore;
