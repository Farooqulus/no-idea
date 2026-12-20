import { useEffect, useRef } from "react";

type SceneVariant = "hero" | "target" | "planet" | "galaxy";
type Dot3D = { x: number; y: number; z: number; size: number; color: string; alpha: number };
type Star = { x: number; y: number; depth: number; size: number; phase: number };

const COLORS = {
  cyan: "#6bc8d6",
  pink: "#d889b2",
  lilac: "#958acb",
  white: "#eff0f6",
};

function random(seed: number) {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function createSpiral(count: number): Dot3D[] {
  return Array.from({ length: count }, (_, index) => {
    const arm = index % 3;
    const progress = Math.floor(index / 3) / Math.ceil(count / 3);
    const angle = progress * Math.PI * 8 + (arm * Math.PI * 2) / 3 + (random(index + 8) - 0.5) * 0.32;
    const radius = 0.04 + progress * 1.28;
    const spread = 0.018 + progress * 0.09;
    const color = progress < 0.36 ? COLORS.pink : progress < 0.72 ? COLORS.cyan : COLORS.lilac;
    return {
      x: Math.cos(angle) * radius + (random(index + 21) - 0.5) * spread,
      y: Math.sin(angle) * radius + (random(index + 35) - 0.5) * spread,
      z: (random(index + 49) - 0.5) * (0.1 + progress * 0.2),
      size: 0.7 + random(index + 64) * 1.15,
      color,
      alpha: 0.32 + random(index + 77) * 0.6,
    };
  });
}

function createStars(count: number): Star[] {
  return Array.from({ length: count }, (_, index) => ({
    x: random(index + 101),
    y: random(index + 211),
    depth: random(index + 307),
    size: 0.45 + random(index + 401) * 1.1,
    phase: random(index + 503) * Math.PI * 2,
  }));
}

function drawStars(ctx: CanvasRenderingContext2D, stars: Star[], width: number, height: number, time: number) {
  for (const star of stars) {
    const twinkle = 0.36 + (Math.sin(time * 0.8 + star.phase) + 1) * 0.2;
    ctx.globalAlpha = twinkle * (0.45 + star.depth * 0.5);
    ctx.fillStyle = star.depth > 0.76 ? COLORS.cyan : COLORS.white;
    ctx.fillRect(star.x * width, star.y * height, star.size, star.size);
  }
  ctx.globalAlpha = 1;
}

function drawGalaxy(
  ctx: CanvasRenderingContext2D,
  dots: Dot3D[],
  centerX: number,
  centerY: number,
  radius: number,
  time: number,
  tilt: number,
  rotationSpeed: number,
) {
  const rotation = time * rotationSpeed;
  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);
  const tiltCos = Math.cos(tilt);
  const tiltSin = Math.sin(tilt);
  const glow = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius * 1.05);
  glow.addColorStop(0, "rgba(216,137,178,0.15)");
  glow.addColorStop(0.25, "rgba(107,200,214,0.08)");
  glow.addColorStop(1, "rgba(107,200,214,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(centerX - radius * 1.1, centerY - radius * 1.1, radius * 2.2, radius * 2.2);

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const dot of dots) {
    const x = dot.x * cos - dot.y * sin;
    const y = dot.x * sin + dot.y * cos;
    const tiltedY = y * tiltCos - dot.z * tiltSin;
    const tiltedZ = y * tiltSin + dot.z * tiltCos;
    const perspective = 2.6 / (2.6 + tiltedZ);
    const px = centerX + x * radius * perspective;
    const py = centerY + tiltedY * radius * perspective;
    ctx.globalAlpha = dot.alpha * perspective;
    ctx.fillStyle = dot.color;
    ctx.fillRect(px, py, dot.size * perspective, dot.size * perspective);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawRingedPlanet(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, time: number) {
  const ringTilt = -0.18 + Math.sin(time * 0.18) * 0.035;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ringTilt);
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 1.55, radius * 0.46, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(107,200,214,0.78)";
  ctx.lineWidth = Math.max(2, radius * 0.1);
  ctx.shadowColor = COLORS.cyan;
  ctx.shadowBlur = radius * 0.34;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 1.75, radius * 0.52, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(216,137,178,0.62)";
  ctx.lineWidth = Math.max(1, radius * 0.022);
  ctx.shadowBlur = 0;
  ctx.stroke();
  ctx.restore();

  const surface = ctx.createRadialGradient(cx - radius * 0.36, cy - radius * 0.42, radius * 0.08, cx, cy, radius * 1.12);
  surface.addColorStop(0, "#b8e2e9");
  surface.addColorStop(0.2, "#6bc8d6");
  surface.addColorStop(0.68, "#376786");
  surface.addColorStop(1, "#17283f");
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = surface;
  ctx.shadowColor = "rgba(107,200,214,0.46)";
  ctx.shadowBlur = radius * 0.45;
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.98, 0, Math.PI * 2);
  ctx.clip();
  for (let stripe = -3; stripe <= 3; stripe += 1) {
    const y = cy + stripe * radius * 0.24;
    const drift = Math.sin(time * 0.34 + stripe * 0.8) * radius * 0.12;
    ctx.beginPath();
    ctx.ellipse(cx + drift, y, radius * 0.9, radius * (0.08 + (stripe % 2 === 0 ? 0.025 : 0)), 0, 0, Math.PI * 2);
    ctx.strokeStyle = stripe % 2 === 0 ? "rgba(228,245,245,0.15)" : "rgba(11,27,50,0.24)";
    ctx.lineWidth = Math.max(1, radius * 0.045);
    ctx.stroke();
  }
  const shade = ctx.createLinearGradient(cx - radius, cy, cx + radius, cy);
  shade.addColorStop(0, "rgba(8,15,35,0.02)");
  shade.addColorStop(0.72, "rgba(5,10,24,0.08)");
  shade.addColorStop(1, "rgba(5,8,20,0.58)");
  ctx.fillStyle = shade;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ringTilt);
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 1.55, radius * 0.46, 0, 0.06, Math.PI - 0.06);
  ctx.strokeStyle = "rgba(169,226,232,0.9)";
  ctx.lineWidth = Math.max(2, radius * 0.07);
  ctx.shadowColor = COLORS.cyan;
  ctx.shadowBlur = radius * 0.25;
  ctx.stroke();
  ctx.restore();
}

function drawBeacon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, time: number) {
  ctx.save();
  ctx.translate(cx, cy + Math.sin(time * 0.55) * size * 0.25);
  ctx.rotate(time * 0.42);
  ctx.shadowColor = COLORS.pink;
  ctx.shadowBlur = size * 1.8;
  ctx.fillStyle = COLORS.pink;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.72, 0);
  ctx.lineTo(0, size);
  ctx.lineTo(-size * 0.72, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawShip(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number, time: number) {
  ctx.save();
  ctx.translate(cx, cy + Math.sin(time * 0.7) * scale * 0.14);
  ctx.rotate(-0.18 + Math.sin(time * 0.25) * 0.035);
  const trail = ctx.createLinearGradient(-scale * 1.6, 0, scale * 0.2, 0);
  trail.addColorStop(0, "rgba(107,200,214,0)");
  trail.addColorStop(1, "rgba(107,200,214,0.7)");
  ctx.fillStyle = trail;
  ctx.beginPath();
  ctx.ellipse(-scale * 0.75, 0, scale * 0.82, scale * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = COLORS.cyan;
  ctx.shadowBlur = scale * 0.4;
  ctx.fillStyle = "#dceaf0";
  ctx.beginPath();
  ctx.moveTo(scale, 0);
  ctx.lineTo(-scale * 0.55, -scale * 0.3);
  ctx.lineTo(-scale * 0.24, 0);
  ctx.lineTo(-scale * 0.55, scale * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.pink;
  ctx.fillRect(-scale * 0.3, -scale * 0.08, scale * 0.2, scale * 0.16);
  ctx.restore();
}

function drawHero(ctx: CanvasRenderingContext2D, width: number, height: number, time: number, stars: Star[], galaxies: Dot3D[][]) {
  const unit = Math.min(width, height);
  drawStars(ctx, stars, width, height, time);
  drawGalaxy(ctx, galaxies[0], width * 0.34, height * 0.31, unit * 0.16, time, 0.76, 0.12);
  drawGalaxy(ctx, galaxies[1], width * 0.7, height * 0.24, unit * 0.105, time, 0.8, -0.1);
  drawGalaxy(ctx, galaxies[2], width * 0.8, height * 0.72, unit * 0.055, time, 0.76, 0.08);
  drawRingedPlanet(ctx, width * 0.52, height * 0.68, unit * 0.145, time);
  drawShip(ctx, width * 0.23, height * 0.72, unit * 0.07, time);
  drawBeacon(ctx, width * 0.69, height * 0.45, unit * 0.026, time);
}

function drawTarget(ctx: CanvasRenderingContext2D, width: number, height: number, time: number, stars: Star[], galaxy: Dot3D[]) {
  const unit = Math.min(width, height);
  drawStars(ctx, stars, width, height, time);
  const cx = width * 0.53;
  const cy = height * 0.58;
  const radius = unit * 0.34;

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const beam = ctx.createLinearGradient(width * 0.14, height * 0.08, cx, cy);
  beam.addColorStop(0, "rgba(239,249,255,0.03)");
  beam.addColorStop(0.62, "rgba(232,248,255,0.62)");
  beam.addColorStop(1, "rgba(216,137,178,0.88)");
  ctx.strokeStyle = beam;
  ctx.lineWidth = Math.max(2, unit * 0.014);
  ctx.shadowColor = "rgba(183,228,239,0.75)";
  ctx.shadowBlur = unit * 0.09;
  ctx.beginPath();
  ctx.moveTo(width * 0.18, height * 0.08);
  ctx.lineTo(cx, cy);
  ctx.stroke();
  ctx.restore();

  drawGalaxy(ctx, galaxy, cx, cy, radius, time, 0.87, 0.055);
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, unit * 0.14);
  glow.addColorStop(0, "rgba(246,211,229,0.95)");
  glow.addColorStop(0.12, "rgba(216,137,178,0.72)");
  glow.addColorStop(1, "rgba(216,137,178,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(cx - unit * 0.14, cy - unit * 0.14, unit * 0.28, unit * 0.28);
}

function drawPlanetCard(ctx: CanvasRenderingContext2D, width: number, height: number, time: number, stars: Star[]) {
  drawStars(ctx, stars, width, height, time);
  const unit = Math.min(width, height);
  drawRingedPlanet(ctx, width * 0.52, height * 0.53, unit * 0.25, time);
  drawBeacon(ctx, width * 0.77, height * 0.26, unit * 0.035, time);
}

function drawGalaxyCard(ctx: CanvasRenderingContext2D, width: number, height: number, time: number, stars: Star[], galaxy: Dot3D[]) {
  drawStars(ctx, stars, width, height, time);
  drawGalaxy(ctx, galaxy, width * 0.52, height * 0.52, Math.min(width, height) * 0.38, time, 0.82, 0.09);
}

export default function PixelSpaceScene3D({ variant, paused = false }: { variant: SceneVariant; paused?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let timer = 0;
    let lastFrameAt = 0;
    let inView = typeof IntersectionObserver === "undefined";
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches || paused;
    const compact = window.matchMedia("(max-width: 700px)").matches;
    const capabilities = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const lowPower = compact || (capabilities.deviceMemory !== undefined && capabilities.deviceMemory <= 4) || navigator.hardwareConcurrency <= 4 || Boolean(capabilities.connection?.saveData);
    const frameInterval = lowPower ? 1000 / 20 : 1000 / 30;
    const stars = createStars(lowPower ? 44 : variant === "hero" ? 150 : 110);
    const galaxies = variant === "hero"
      ? lowPower ? [createSpiral(210), createSpiral(110), createSpiral(55)] : [createSpiral(650), createSpiral(340), createSpiral(180)]
      : variant === "target"
        ? [createSpiral(lowPower ? 390 : 1250)]
        : variant === "galaxy"
          ? [createSpiral(lowPower ? 270 : 720)]
          : [];

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, lowPower ? 1.15 : 1.5);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.max(1, Math.round(width * pixelRatio));
      canvas.height = Math.max(1, Math.round(height * pixelRatio));
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      if (inView) paint(reducedMotion ? 0 : performance.now() / 1000);
    };

    const paint = (time: number) => {
      if (!context || !width || !height) return;
      context.clearRect(0, 0, width, height);
      if (variant === "hero") drawHero(context, width, height, time, stars, galaxies);
      else if (variant === "target") drawTarget(context, width, height, time, stars, galaxies[0]);
      else if (variant === "planet") drawPlanetCard(context, width, height, time, stars);
      else drawGalaxyCard(context, width, height, time, stars, galaxies[0]);
    };

    const render = (now: number) => {
      frame = 0;
      if (!inView || document.hidden) return;
      const time = reducedMotion ? 0 : now / 1000;
      paint(time);
      lastFrameAt = now;
      schedule();
    };

    const schedule = () => {
      if (!inView || reducedMotion || document.hidden || frame || timer) return;
      const delay = Math.max(0, frameInterval - (performance.now() - lastFrameAt));
      timer = window.setTimeout(() => {
        timer = 0;
        if (inView && !reducedMotion && !document.hidden) frame = window.requestAnimationFrame(render);
      }, delay);
    };

    const cancelScheduled = () => {
      if (frame) window.cancelAnimationFrame(frame);
      if (timer) window.clearTimeout(timer);
      frame = 0;
      timer = 0;
    };

    const onMotionChange = () => {
      reducedMotion = motionQuery.matches || paused;
      cancelScheduled();
      paint(reducedMotion ? 0 : performance.now() / 1000);
      schedule();
    };
    const onVisibilityChange = () => {
      if (document.hidden) cancelScheduled();
      else schedule();
    };

    const resizeObserver = new ResizeObserver(resize);
    const intersectionObserver = typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(([entry]) => {
          inView = entry.isIntersecting;
          if (inView) {
            paint(reducedMotion ? 0 : performance.now() / 1000);
            schedule();
          } else cancelScheduled();
        }, { rootMargin: "120px" });
    resizeObserver.observe(canvas);
    intersectionObserver?.observe(canvas);
    motionQuery.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    resize();
    schedule();

    return () => {
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      cancelScheduled();
    };
  }, [variant, paused]);

  return <canvas ref={canvasRef} className="pixel-space-canvas" aria-hidden="true" />;
}
