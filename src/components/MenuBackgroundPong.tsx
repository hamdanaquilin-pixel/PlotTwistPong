import React, { useEffect, useRef } from 'react';
import { GameTheme } from '../types';
import { getThemeConfig } from '../utils/themes';

interface MenuBackgroundPongProps {
  theme?: GameTheme;
}

export const MenuBackgroundPong: React.FC<MenuBackgroundPongProps> = ({ theme = 'space' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const themeConfig = getThemeConfig(theme);

    // Dynamic sizing to parent container
    const width = 800;
    const height = 500;
    canvas.width = width;
    canvas.height = height;

    // Simulation State
    const ball = {
      x: width / 2,
      y: height / 2,
      vx: 6,
      vy: 3,
      radius: 8,
      trail: [] as { x: number; y: number }[],
    };

    const p1 = { y: height / 2 - 40, height: 80, width: 12, x: 25 };
    const p2 = { y: height / 2 - 40, height: 80, width: 12, x: width - 37 };

    // Particles array
    const particles: { x: number; y: number; vx: number; vy: number; size: number; alpha: number; color: string }[] = [];

    // Background particles according to theme
    const ambientParticles: { x: number; y: number; size: number; speed: number; alpha: number }[] = [];
    for (let i = 0; i < 40; i++) {
      ambientParticles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 1 + Math.random() * 3,
        speed: 0.2 + Math.random() * 0.8,
        alpha: 0.2 + Math.random() * 0.6,
      });
    }

    const loop = () => {
      // 1. Move Ball
      ball.x += ball.vx;
      ball.y += ball.vy;

      // Add Trail
      ball.trail.push({ x: ball.x, y: ball.y });
      if (ball.trail.length > 8) ball.trail.shift();

      // Ensure ball never gets stuck in vertical bounce loop!
      if (Math.abs(ball.vx) < 3) {
        ball.vx = (ball.vx >= 0 ? 1 : -1) * 4.5;
      }

      // Top/Bottom Collision
      if (ball.y - ball.radius <= 0) {
        ball.y = ball.radius;
        ball.vy = Math.abs(ball.vy);
        if (Math.abs(ball.vx) < 3.5) ball.vx += ball.vx >= 0 ? 1 : -1;
      } else if (ball.y + ball.radius >= height) {
        ball.y = height - ball.radius;
        ball.vy = -Math.abs(ball.vy);
        if (Math.abs(ball.vx) < 3.5) ball.vx += ball.vx >= 0 ? 1 : -1;
      }

      // Left/Right Reset (Goals)
      if (ball.x <= 0 || ball.x >= width) {
        ball.x = width / 2;
        ball.y = height / 2;
        ball.vx = (ball.x <= 0 ? 1 : -1) * (5 + Math.random() * 2);
        ball.vy = (Math.random() - 0.5) * 6;
      }

      // AI Paddles Tracking
      const p1Target = ball.y - p1.height / 2;
      p1.y += (p1Target - p1.y) * 0.12;
      p1.y = Math.max(10, Math.min(height - p1.height - 10, p1.y));

      const p2Target = ball.y - p2.height / 2;
      p2.y += (p2Target - p2.y) * 0.12;
      p2.y = Math.max(10, Math.min(height - p2.height - 10, p2.y));

      // Paddle Collisions
      // P1
      if (
        ball.x - ball.radius <= p1.x + p1.width &&
        ball.x + ball.radius >= p1.x &&
        ball.y >= p1.y &&
        ball.y <= p1.y + p1.height &&
        ball.vx < 0
      ) {
        ball.vx = Math.abs(ball.vx) + 0.2;
        ball.vy += (Math.random() - 0.5) * 2;
        if (Math.abs(ball.vx) < 3.5) ball.vx = 4;

        // Sparks
        for (let i = 0; i < 6; i++) {
          particles.push({
            x: ball.x,
            y: ball.y,
            vx: Math.random() * 3,
            vy: (Math.random() - 0.5) * 4,
            size: 2 + Math.random() * 2,
            alpha: 1,
            color: themeConfig.p1Color,
          });
        }
      }

      // P2
      if (
        ball.x + ball.radius >= p2.x &&
        ball.x - ball.radius <= p2.x + p2.width &&
        ball.y >= p2.y &&
        ball.y <= p2.y + p2.height &&
        ball.vx > 0
      ) {
        ball.vx = -Math.abs(ball.vx) - 0.2;
        ball.vy += (Math.random() - 0.5) * 2;
        if (Math.abs(ball.vx) < 3.5) ball.vx = -4;

        // Sparks
        for (let i = 0; i < 6; i++) {
          particles.push({
            x: ball.x,
            y: ball.y,
            vx: -Math.random() * 3,
            vy: (Math.random() - 0.5) * 4,
            size: 2 + Math.random() * 2,
            alpha: 1,
            color: themeConfig.p2Color,
          });
        }
      }

      // 2. Render
      ctx.fillStyle = themeConfig.bgCanvas;
      ctx.fillRect(0, 0, width, height);

      // Ambient Theme Particles (Stars/Snow/Leaves/Embers)
      ctx.fillStyle = themeConfig.ballColor;
      ambientParticles.forEach((ap) => {
        ap.y += ap.speed;
        if (ap.y > height) {
          ap.y = 0;
          ap.x = Math.random() * width;
        }
        ctx.globalAlpha = ap.alpha * 0.5;
        ctx.beginPath();
        ctx.arc(ap.x, ap.y, ap.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Net Line
      ctx.strokeStyle = themeConfig.netColor;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(width / 2, 0);
      ctx.lineTo(width / 2, height);
      ctx.stroke();
      ctx.setLineDash([]);

      // Ball Trail
      ball.trail.forEach((t, idx) => {
        const a = (idx + 1) / ball.trail.length;
        ctx.fillStyle = themeConfig.ballColor;
        ctx.globalAlpha = a * 0.3;
        ctx.beginPath();
        ctx.arc(t.x, t.y, ball.radius * a, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Ball
      ctx.fillStyle = themeConfig.ballColor;
      ctx.shadowColor = themeConfig.ballColor;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Paddles
      // P1
      ctx.fillStyle = themeConfig.p1Color;
      ctx.shadowColor = themeConfig.p1Color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.roundRect(p1.x, p1.y, p1.width, p1.height, 6);
      ctx.fill();

      // P2
      ctx.fillStyle = themeConfig.p2Color;
      ctx.shadowColor = themeConfig.p2Color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.roundRect(p2.x, p2.y, p2.width, p2.height, 6);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Particle update & render
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.03;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [theme]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      <canvas
        ref={canvasRef}
        className="w-full h-full object-cover opacity-65 scale-105 filter blur-[1px]"
      />
      {/* Translucent overlay mask */}
      <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm" />
    </div>
  );
};
