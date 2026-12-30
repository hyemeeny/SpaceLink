"use client";

import { useEffect, useRef, useState } from "react";
import { count, MAX_STAR_COUNT, colors } from "@/constants/constants";

interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  scale: number;
  duration: number;
  phase: number;
}

interface ShootingStar {
  id: number;
  left: string;
  top: string;
  animationDelay: string;
  animationDuration: string;
  color: string;
  size: string;
}

const StarBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starCount = Math.min(count, MAX_STAR_COUNT);

  const [shootingStars, setShootingStars] = useState<ShootingStar[]>([]);

  // 별똥별 생성
  useEffect(() => {
    const generateShootingStars = (): ShootingStar[] => {
      return Array.from({ length: starCount }).map((_, i) => {
        const colorIndex = Math.floor(Math.random() * colors.length);
        const size = 2 + Math.floor(Math.random() * 5);

        return {
          id: i,
          left: `${Math.random() * 100}vw`,
          top: `${Math.random() * 100}vh`,
          animationDelay: `${Math.random() * 10}s`,
          animationDuration: `${2 + Math.random() * 3}s`,
          color: colors[colorIndex],
          size: `${size}px`,
        };
      });
    };

    setShootingStars(generateShootingStars());
  }, [starCount]);

  // Canvas 일반 별 생성 및 애니메이션
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    if (!canvas || !ctx) return;

    let animationFrameId: number;
    let stars: Star[] = [];

    const resizeCanvas = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const dpr = window.devicePixelRatio || 1;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const starLength = width < 768 ? 200 : 500;

      stars = Array.from({ length: starLength }).map(() => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 2 + 1,
        opacity: Math.random() * 0.7 + 0.3,
        scale: Math.random() * 0.4 + 0.8,
        duration: Math.random() * 3 + 1,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const animate = (time: number) => {
      const width = window.innerWidth;
      const height = window.innerHeight;

      ctx.clearRect(0, 0, width, height);

      stars.forEach((star) => {
        const progress = (Math.sin((time / 1000 / star.duration) * Math.PI * 2 + star.phase) + 1) / 2;

        const opacity = 0.3 + progress * 0.7;
        const scale = 0.8 + progress * 0.4;
        const size = star.size * scale;

        ctx.beginPath();
        ctx.arc(star.x, star.y, size / 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    resizeCanvas();
    animationFrameId = requestAnimationFrame(animate);

    window.addEventListener("resize", resizeCanvas);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="fixed top-0 left-0 w-full h-full gradient-background overflow-hidden -z-10">
      <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" />

      {shootingStars.map((shootingStar) => (
        <div
          key={shootingStar.id}
          className="absolute star hidden md:block"
          style={{
            left: shootingStar.left,
            top: shootingStar.top,
            animationDelay: shootingStar.animationDelay,
            animationDuration: shootingStar.animationDuration,
            width: shootingStar.size,
            height: shootingStar.size,
            backgroundColor: shootingStar.color,
            boxShadow: `0px 0px 10px 3px ${shootingStar.color}`,
          }}
        />
      ))}
    </div>
  );
};

export default StarBackground;
