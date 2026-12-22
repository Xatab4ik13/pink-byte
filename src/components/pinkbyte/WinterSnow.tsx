import { useEffect, useRef } from "react";

const OVERHANG = 36;
const layer = { position: "absolute", left: 0, width: "100%", pointerEvents: "none" } as const;

// A fixed seed keeps the texture still across resizes and motion toggles.
function random(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function fit(ctx: CanvasRenderingContext2D, width: number, height: number, scale: number) {
  ctx.canvas.width = Math.round(width * scale);
  ctx.canvas.height = Math.round(height * scale);
  ctx.setTransform(ctx.canvas.width / width, 0, 0, ctx.canvas.height / height, 0, 0);
}

// Only drawn when the width or pixel ratio changes. The lower edge blends into the page.
function drawDrift(ctx: CanvasRenderingContext2D, width: number, scale: number) {
  const height = ctx.canvas.clientHeight;
  if (!height) return;
  const paper = getComputedStyle(document.body).backgroundColor;
  fit(ctx, width, height, scale);
  const rand = random(6218);
  const unit = Math.min(1.1, Math.max(0.5, width / 1350));
  const wave = (x: number, span: number) => Math.exp(-((x / span) ** 2));
  const edge = new Float32Array(Math.ceil(width * 2) + 1);
  ctx.beginPath();
  for (let i = 0; i < edge.length; i++) {
    const x = i / 2;
    const u = x / width;
    const rise = 34 * wave(u, 0.115) + 22 * wave(1 - u, 0.061) + 10 * wave(u - 0.405, 0.09);
    const ripple = 2.6 * Math.sin(x / 45) + 1.4 * Math.sin(x / 12) + Math.sin(x / 3.4);
    const y = height - OVERHANG - 6 - unit * (rise + ripple + rand() * 1.6);
    edge[i] = y;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fillStyle = paper;
  ctx.fill();

  // Paint one shaded column per CSS pixel, then dust the ridge with snow crystals.
  for (let x = 0; x < width; x++) {
    const y = edge[2 * x]!;
    const shadow = 0.135 + 0.08 * Math.sin(x / 62) + 0.04 * Math.sin(x / 21);
    const gradient = ctx.createLinearGradient(x, y, x, height);
    gradient.addColorStop(0, "#fff");
    gradient.addColorStop(0.15, "#fcfdfe");
    gradient.addColorStop(0.43, `rgba(144,161,179,${shadow})`);
    gradient.addColorStop(0.9, "rgba(201,213,225,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, 1.1, height - y);
  }
  for (let i = 0; i < width * 18; i++) {
    const x = rand() * width;
    const top = edge[Math.floor(2 * x)]!;
    const depth = rand() ** 2;
    const y = top + depth * (height - top) - unit * (rand() ** 12 * 11 + 1);
    const size = (0.25 + rand() ** 3 * 1.15) * unit;
    ctx.fillStyle = rand() < 0.65 ? "#fff" : "rgba(70,84,104,.18)";
    ctx.globalAlpha = (1 - depth) * (0.35 + rand() * 0.65);
    ctx.fillRect(x, y, size, size);
  }
  ctx.globalAlpha = 1;
}

function makeSky(ctx: CanvasRenderingContext2D, hero: HTMLElement, box: DOMRect) {
  const { width, height } = box;
  const rand = random(13967);
  const count = Math.min(1600, Math.ceil((width * height) / 880));
  const particles = Array.from({ length: count }, () => {
    const soft = rand() < 0.033;
    const radius = soft ? 2.7 + rand() * 5 : 0.36 + 1.9 * rand() ** 4.7;
    return {
      x: rand() * width,
      y: rand() * height,
      radius: radius * (width < 700 ? 0.72 : 1),
      speed: (0.5 + rand() * 0.5) * (radius * 9 + 7),
      sway: 6 + rand() * 15,
      phase: rand() * 2 * Math.PI,
      alpha: 0.24 + rand() * 0.76,
      soft,
    };
  });
  // Measure the text once, outside the animation loop.
  const blocks = Array.from(
    hero.querySelectorAll("h1, .pb-hero-lead, .pb-hero-actions"),
    (node) => {
      const rect = node.getBoundingClientRect();
      return {
        left: rect.left - box.left,
        right: rect.right - box.left,
        top: rect.top - box.top,
        bottom: rect.bottom - box.top,
      };
    },
  );
  return (time: number) => {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#f6f9ff";
    for (const p of particles) {
      const x = (p.x + 5 * time + Math.sin(p.phase + time * 0.53) * p.sway + width) % width;
      const y = ((p.y + p.speed * time) % (height + 20)) - 10;
      let distance = 60;
      for (const b of blocks) {
        distance = Math.min(distance, Math.max(b.left - x, x - b.right, b.top - y, y - b.bottom));
      }
      const fade = 0.12 + 0.88 * Math.min(1, Math.max(0, distance + 14) / 60);
      const opacity = p.alpha * fade * Math.min(1, 0.12 + (0.88 * Math.max(0, y - 65)) / 72);
      const r = p.radius;
      if (p.soft) {
        ctx.globalAlpha = opacity * 0.38;
        const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 1.7);
        glow.addColorStop(0, "#f4f9ff");
        glow.addColorStop(1, "rgba(244,249,255,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(x - r * 1.7, y - r * 1.7, r * 3.4, r * 3.4);
        ctx.fillStyle = "#f6f9ff";
      } else {
        ctx.globalAlpha = opacity * (0.58 + 0.42 * Math.min(1, r / 2));
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
  };
}

export function WinterSnow({ moving }: { moving: boolean }) {
  const sky = useRef<HTMLCanvasElement>(null);
  const drift = useRef<HTMLCanvasElement>(null);
  const setMoving = useRef<((enabled: boolean) => void) | null>(null);

  useEffect(() => {
    const hero = sky.current?.parentElement;
    const weather = sky.current?.getContext("2d");
    const ground = drift.current?.getContext("2d");
    if (!hero || !weather || !ground) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let enabled = false;
    let visible = typeof IntersectionObserver === "undefined";
    let draw: ((time: number) => void) | undefined;
    let frame = 0;
    let time = 0;
    let last = 0;
    let driftWidth = 0;
    let pixelRatio = 0;

    const tick = (now: number) => {
      if (now - last >= 32) {
        if (last) time += Math.min(64, now - last) / 1000;
        last = now;
        draw?.(time);
      }
      frame = requestAnimationFrame(tick);
    };
    const update = () => {
      if (enabled && visible && !document.hidden && !reduced.matches && draw) {
        if (!frame) frame = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frame);
        frame = last = 0;
      }
    };
    const layout = () => {
      const box = weather.canvas.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const scale = Math.min(2, window.devicePixelRatio || 1);
      if (box.width !== driftWidth || scale !== pixelRatio) {
        driftWidth = box.width;
        pixelRatio = scale;
        drawDrift(ground, driftWidth, pixelRatio);
      }
      fit(weather, box.width, box.height, scale);
      draw = makeSky(weather, hero, box);
      draw(time);
      update();
    };

    setMoving.current = (value) => {
      enabled = value;
      update();
    };
    const visibility =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = !!entry?.isIntersecting;
            update();
          });
    visibility?.observe(hero);
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(layout);
    resize?.observe(hero);
    hero.querySelectorAll("h1, .pb-hero-lead").forEach((node) => resize?.observe(node));
    if (!resize) window.addEventListener("resize", layout);
    document.addEventListener("visibilitychange", update);
    reduced.addEventListener("change", update);
    layout();

    return () => {
      setMoving.current = null;
      cancelAnimationFrame(frame);
      resize?.disconnect();
      visibility?.disconnect();
      window.removeEventListener("resize", layout);
      document.removeEventListener("visibilitychange", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    setMoving.current?.(moving);
  }, [moving]);

  return (
    <>
      <canvas
        ref={sky}
        className="pb-winter-sky"
        aria-hidden="true"
        style={{
          ...layer,
          top: 0,
          height: "100%",
          zIndex: -2,
          visibility: moving ? "visible" : "hidden",
        }}
      />
      <canvas
        ref={drift}
        className="pb-winter-drift"
        aria-hidden="true"
        style={{ ...layer, bottom: -OVERHANG, height: 112, zIndex: -1 }}
      />
    </>
  );
}
