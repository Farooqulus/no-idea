import { useEffect, useRef, useState } from "react";

type Shape = "idle" | "github" | "linkedin";
type Particle = { x: number; y: number; z: number; phase: number; seed: number };

const socials: { id: Exclude<Shape, "idle">; label: string; href: string }[] = [
  { id: "github", label: "GitHub", href: "https://github.com/Farooqulus/no-idea" },
  { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/farhaan-mjk" },
];

function hash(index: number, salt: number) {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function ellipsePoint(index: number, salt: number, cx: number, cy: number, rx: number, ry: number) {
  const radius = Math.sqrt(hash(index, salt));
  const angle = hash(index, salt + 1) * Math.PI * 2;
  return { x: cx + Math.cos(angle) * radius * rx, y: cy + Math.sin(angle) * radius * ry };
}

function trianglePoint(index: number, salt: number, points: [[number, number], [number, number], [number, number]]) {
  const root = Math.sqrt(hash(index, salt));
  const split = hash(index, salt + 1);
  const weights = [1 - root, root * (1 - split), root * split];
  return {
    x: points.reduce((sum, point, i) => sum + point[0] * weights[i], 0),
    y: points.reduce((sum, point, i) => sum + point[1] * weights[i], 0),
  };
}

function targetFor(shape: Shape, index: number, total: number) {
  const u = index / total;
  const jitter = (hash(index, shape.length) - 0.5) * 0.07;
  if (shape === "github") {
    const part = u * 100;
    if (part < 44) return ellipsePoint(index, 21, 0, -0.18, 0.48, 0.42);
    if (part < 57) {
      return part < 50
        ? trianglePoint(index, 24, [[-0.43, -0.4], [-0.1, -0.3], [-0.56, -0.88]])
        : trianglePoint(index, 26, [[0.43, -0.4], [0.1, -0.3], [0.56, -0.88]]);
    }
    if (part < 78) return ellipsePoint(index, 28, 0, 0.43, 0.43, 0.34);
    if (part < 89) return ellipsePoint(index, 30, part < 83.5 ? -0.43 : 0.43, 0.23, 0.2, 0.3);
    if (part < 96) return ellipsePoint(index, 32, part < 92.5 ? -0.21 : 0.21, 0.72, 0.19, 0.2);
    const t = hash(index, 34);
    return { x: -0.43 - Math.sin(t * Math.PI) * 0.42, y: 0.24 + t * 0.44 + Math.sin(t * Math.PI) * 0.06 };
  }
  if (shape === "linkedin") {
    const lane = index % 4;
    const step = Math.floor(index / 4) / Math.ceil(total / 4);
    const x = lane === 0 ? -0.68 : lane === 1 ? -0.42 : lane === 2 ? -0.03 + step * 0.45 : 0.5 + step * 0.33;
    const y = lane === 0 || lane === 1 ? -0.64 + step * 1.28 : -0.08 + Math.sin(step * Math.PI) * 0.54;
    return { x, y };
  }
  const angle = u * Math.PI * 18;
  const radius = 0.12 + u * 0.8;
  return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius * 0.55 };
}

export default function ParticleSocialFooter({ paused = false }: { paused?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shapeRef = useRef<Shape>("idle");
  const [active, setActive] = useState<Shape>("idle");
  useEffect(() => { shapeRef.current = active; }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stopped = motionQuery.matches || paused;
    const capabilities = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const lowPower = window.matchMedia("(max-width: 700px)").matches || (capabilities.deviceMemory !== undefined && capabilities.deviceMemory <= 4) || navigator.hardwareConcurrency <= 4 || Boolean(capabilities.connection?.saveData);
    const particleCount = lowPower ? 190 : 420;
    const frameInterval = lowPower ? 1000 / 18 : 1000 / 30;
    const particles: Particle[] = Array.from({ length: particleCount }, (_, index) => ({ x: 0, y: 0, z: hash(index, 4), phase: hash(index, 8) * Math.PI * 2, seed: hash(index, 12) }));
    let width = 0;
    let height = 0;
    let animationFrame = 0;
    let animationTimer = 0;
    let inView = typeof IntersectionObserver === "undefined";
    let elapsed = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, lowPower ? 1.1 : 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      if (animationTimer) window.clearTimeout(animationTimer);
      animationFrame = 0;
      animationTimer = 0;
      if (inView) render();
    };

    const render = () => {
      animationFrame = 0;
      if (!inView || document.hidden || !width || !height) return;
      if (!stopped) elapsed += 0.02;
      context.clearRect(0, 0, width, height);
      const targetShape = shapeRef.current;
      for (let index = 0; index < particles.length; index += 1) {
        const particle = particles[index];
        const target = targetFor(targetShape, index, particles.length);
        if (stopped) {
          particle.x = target.x;
          particle.y = target.y;
        } else {
          const swirlX = Math.sin(elapsed * 2 + particle.phase) * (targetShape === "idle" ? 0.1 : 0.02);
          const swirlY = Math.cos(elapsed * 1.7 + particle.phase) * (targetShape === "idle" ? 0.1 : 0.02);
          particle.x += (target.x + swirlX - particle.x) * 0.045;
          particle.y += (target.y + swirlY - particle.y) * 0.055;
        }
        const perspective = 0.75 + particle.z * 0.6;
        const x = width / 2 + particle.x * width * 0.36 * perspective;
        const y = height / 2 + particle.y * height * 0.52 * perspective;
        const alpha = targetShape === "idle" ? 0.22 + particle.z * 0.3 : 0.28 + particle.z * 0.52;
        const size = 0.5 + particle.z * (targetShape === "idle" ? 1.1 : 1.6);
        context.fillStyle = targetShape === "github" ? `rgba(215,162,98,${alpha})` : targetShape === "linkedin" ? `rgba(159,183,200,${alpha})` : `rgba(235,232,223,${alpha})`;
        context.fillRect(x, y, size, size);
      }
      if (!stopped) animationTimer = window.setTimeout(() => {
        animationTimer = 0;
        if (inView && !document.hidden && !stopped) animationFrame = window.requestAnimationFrame(render);
      }, frameInterval);
    };

    const cancelAnimation = () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      if (animationTimer) window.clearTimeout(animationTimer);
      animationFrame = 0;
      animationTimer = 0;
    };
    const onMotionChange = () => {
      stopped = motionQuery.matches || paused;
      cancelAnimation();
      if (inView) render();
    };
    const onVisibilityChange = () => {
      if (document.hidden) cancelAnimation();
      else if (inView) render();
    };
    const intersectionObserver = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) render();
      else cancelAnimation();
    }, { rootMargin: "120px" });

    resize();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", onMotionChange);
    intersectionObserver?.observe(canvas);
    return () => {
      cancelAnimation();
      intersectionObserver?.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", resize);
    };
  }, [paused]);

  return (
    <section className="particle-footer" aria-label="NO IDEA social field">
      <div className="particle-heading"><p className="eyebrow"><span className="signal-dot" /> Team field notes</p><h2>Find us in the<br /><em>next signal.</em></h2><p>Hover a social coordinate. The field will remember its shape.</p></div>
      <canvas ref={canvasRef} className="particle-canvas" aria-hidden="true" />
      <nav className="particle-socials" aria-label="Social links">
        {socials.map((social) => (
          <a key={social.id} href={social.href} target="_blank" rel="noreferrer" onMouseEnter={() => setActive(social.id)} onMouseLeave={() => setActive("idle")} onFocus={() => setActive(social.id)} onBlur={() => setActive("idle")}>
            <span className="social-index">0{socials.indexOf(social) + 1}</span><span>{social.label}</span><span className="social-arrow">↗</span>
          </a>
        ))}
      </nav>
    </section>
  );
}
