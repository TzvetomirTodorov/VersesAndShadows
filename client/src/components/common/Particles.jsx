// ─── Particles Component ─────────────────────────────────────────
// Renders an ambient canvas overlay of floating particles.
// Dark mode: warm golden embers drifting upward (candlelight feel)
// Light mode: soft, faint dust motes (parchment library feel)
// ─────────────────────────────────────────────────────────────────

import { useRef, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';

export default function Particles() {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const { dark } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Initialize 40 particles with random properties
    for (let i = 0; i < 40; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2.5 + 0.5,
        speedX: (Math.random() - 0.5) * 0.3,
        speedY: -Math.random() * 0.4 - 0.1, // Float upward
        opacity: Math.random() * 0.5 + 0.1,
        pulse: Math.random() * Math.PI * 2,
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;
        p.pulse += 0.02;
        const opacity = p.opacity * (0.5 + Math.sin(p.pulse) * 0.5);

        // Wrap particles that leave the screen
        if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width; }
        if (p.x < -10) p.x = canvas.width + 10;
        if (p.x > canvas.width + 10) p.x = -10;

        // Main particle dot
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = dark
          ? `rgba(255, 180, 50, ${opacity})`
          : `rgba(80, 60, 30, ${opacity * 0.4})`;
        ctx.fill();

        // Glow halo (dark mode only — ember effect)
        if (dark) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
          g.addColorStop(0, `rgba(255, 150, 30, ${opacity * 0.3})`);
          g.addColorStop(1, 'rgba(255, 150, 30, 0)');
          ctx.fillStyle = g;
          ctx.fill();
        }
      });

      animRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animRef.current);
    };
  }, [dark]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );
}
