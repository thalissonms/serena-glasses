/**
 * Component: StarsBackground — fundo Canvas 2D com sprites pré-renderizados e pausa fora da viewport.
 */
"use client";

import { type ReactNode, useEffect, useRef } from "react";

const STAR_SVG =
  "M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z";
const HEART_SVG =
  "M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z";

type Particle = {
  x: number;
  y: number;
  baseSize: number;
  opacity: number;
  speed: number;
  phase: number;
};

type Sparkle = Particle & {
  type: "star" | "heart";
  rotation: number;
  rotationSpeed: number;
};

function createDotSprite(): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = 24;
  sprite.height = 24;
  const sCtx = sprite.getContext("2d");
  if (!sCtx) return sprite;
  const grad = sCtx.createRadialGradient(12, 12, 1, 12, 12, 12);
  grad.addColorStop(0, "rgba(255, 0, 182, 1)");
  grad.addColorStop(0.4, "rgba(255, 0, 182, 0.5)");
  grad.addColorStop(1, "rgba(255, 0, 182, 0)");
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 24, 24);
  return sprite;
}

function createShapeSprite(svgPath: string): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = 48;
  sprite.height = 48;
  const sCtx = sprite.getContext("2d");
  if (!sCtx) return sprite;
  sCtx.translate(12, 12);
  sCtx.shadowBlur = 8;
  sCtx.shadowColor = "rgba(255, 255, 255, 0.45)";
  sCtx.fillStyle = "rgb(255, 0, 182)";
  sCtx.fill(new Path2D(svgPath));
  return sprite;
}

export default function StarsBackground({
  children,
  variant = "default",
  particleCount = 40,
}: {
  children?: ReactNode;
  variant?: "default" | "faint";
  particleCount?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dotSprite = createDotSprite();
    const starSprite = createShapeSprite(STAR_SVG);
    const heartSprite = createShapeSprite(HEART_SVG);

    const resize = () => {
      if (!canvas.parentElement) return;
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
    };

    const resizeObserver = new ResizeObserver(resize);
    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);
    resize();

    const pOp = () => (variant === "faint" ? Math.random() * 0.18 + 0.04 : Math.random() * 0.5 + 0.1);
    const sOp = () => (variant === "faint" ? Math.random() * 0.2 + 0.05 : Math.random() * 0.5 + 0.1);

    const particles: Particle[] = Array.from({ length: particleCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      baseSize: Math.random() * 2.5 + 0.5,
      opacity: pOp(),
      speed: Math.random() * 0.02 + 0.01,
      phase: Math.random() * Math.PI * 2,
    }));

    const sparkles: Sparkle[] = Array.from({ length: 20 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      baseSize: Math.random() * 10 + 6,
      opacity: sOp(),
      speed: Math.random() * 0.04 + 0.02,
      phase: Math.random() * Math.PI * 2,
      type: i % 2 === 0 ? "star" : "heart",
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.02,
    }));

    let animationFrameId = 0;
    let inView = true;
    let tabVisible = document.visibilityState === "visible";

    const render = () => {
      if (!inView || !tabVisible) {
        animationFrameId = 0;
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.phase += p.speed;
        const size = Math.max(0.5, p.baseSize + Math.sin(p.phase) * (p.baseSize * 0.5)) * 2.4;
        ctx.globalAlpha = p.opacity;
        ctx.drawImage(dotSprite, p.x - size, p.y - size, size * 2, size * 2);
      }

      for (const s of sparkles) {
        s.phase += s.speed;
        s.rotation += s.rotationSpeed;
        const scale = 1 + Math.sin(s.phase) * 0.3;
        const drawSize = s.baseSize * scale * 2;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rotation);
        ctx.globalAlpha = Math.max(0.02, s.opacity + Math.sin(s.phase) * 0.2);
        ctx.drawImage(
          s.type === "star" ? starSprite : heartSprite,
          -drawSize / 2,
          -drawSize / 2,
          drawSize,
          drawSize,
        );
        ctx.restore();
      }

      ctx.globalAlpha = 1;
      animationFrameId = requestAnimationFrame(render);
    };

    const startIfReady = () => {
      if (inView && tabVisible && animationFrameId === 0) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        startIfReady();
      },
      { threshold: 0.01 },
    );
    observer.observe(canvas);

    const onVisChange = () => {
      tabVisible = document.visibilityState === "visible";
      startIfReady();
    };
    document.addEventListener("visibilitychange", onVisChange);

    startIfReady();

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
      resizeObserver.disconnect();
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [variant, particleCount]);

  return (
    <>
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      </div>
      {children}
    </>
  );
}
