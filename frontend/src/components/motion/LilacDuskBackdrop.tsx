"use client";

import React, { useEffect, useRef, useState } from "react";

interface MeadowLayer {
  readonly base: number;
  readonly mounds: readonly (readonly [number, number, number])[];
  readonly size: readonly [number, number];
  readonly density: number;
  readonly band: number;
  readonly haze: number;
  readonly straws: number;
  readonly wobble: number;
  readonly petals?: boolean;
}

type MeadowItem =
  | {
      readonly t: 0;
      readonly x: number;
      readonly y: number;
      readonly r: number;
      readonly c: string;
      readonly h: string;
      readonly k: string;
      readonly p: boolean;
      readonly a: number;
    }
  | {
      readonly t: 1;
      readonly x: number;
      readonly y: number;
      readonly x2: number;
      readonly y2: number;
      readonly cx: number;
      readonly cy: number;
      readonly w: number;
      readonly c: string;
      readonly head: boolean;
    };

interface MeadowPaint {
  readonly W: number;
  readonly H: number;
  readonly ridge: readonly (readonly [number, number])[];
  readonly top: number;
  readonly fill: readonly [string, string];
  readonly items: readonly MeadowItem[];
}

const NIGHT_FLOWERS = [
  "#07061a",
  "#191443",
  "#352b86",
  "#6a5bcc",
  "#b2a6f6",
  "#ebe7ff",
] as const;

const NIGHT_SKY = ["#0e0c24", "#211c4a", "#3c3379"] as const;
const NIGHT_STRAW = ["#6f6650", "#3b3528"] as const;

const DUSK_LAYERS: readonly MeadowLayer[] = [
  {
    base: 0.78,
    mounds: [
      [0.08, 0.18, 0.1],
      [0.34, 0.18, 0.06],
      [0.62, 0.2, 0.08],
      [0.88, 0.18, 0.12],
    ],
    size: [1.3, 2.5],
    density: 0.95,
    band: 80,
    haze: 0.45,
    straws: 14,
    wobble: 0.012,
  },
  {
    base: 0.91,
    mounds: [
      [0.14, 0.18, 0.12],
      [0.42, 0.16, 0.18],
      [0.72, 0.15, 0.14],
      [0.94, 0.16, 0.22],
    ],
    size: [2.0, 4.2],
    density: 1.05,
    band: 999,
    haze: 0.1,
    straws: 26,
    wobble: 0.018,
    petals: true,
  },
];

function clamp(v: number, a: number, b: number): number {
  return Math.min(b, Math.max(a, v));
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex: string): [number, number, number] {
  let h = hex.trim().replace(/^#/, "");
  if (h.length === 3) {
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const n = parseInt(h, 16);
  if (h.length !== 6 || Number.isNaN(n)) {
    return [0, 0, 0];
  }
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(rgb: readonly [number, number, number]): string {
  return (
    "#" +
    rgb
      .map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0"))
      .join("")
  );
}

function mix(a: string, b: string, t: number): string {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  const k = clamp(t, 0, 1);
  return rgbToHex([
    x[0] + (y[0] - x[0]) * k,
    x[1] + (y[1] - x[1]) * k,
    x[2] + (y[2] - x[2]) * k,
  ]);
}

function ramp(stops: readonly string[], t: number): string {
  if (!stops.length) return "#0e0c24";
  if (stops.length === 1) return stops[0] ?? "#0e0c24";
  const f = clamp(t, 0, 1) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(f));
  return mix(stops[i] ?? "#0e0c24", stops[i + 1] ?? "#352b86", f - i);
}

function ridgeAt(
  x: number,
  W: number,
  H: number,
  L: MeadowLayer,
  phase: number,
  s: number,
): number {
  const base = L.base * H;
  let top = base;
  for (const m of L.mounds) {
    const u = (x - m[0] * W) / Math.max(1, m[1] * W);
    if (u <= -1 || u >= 1) continue;
    top = Math.min(top, base - m[2] * H * Math.pow(1 - u * u, 0.7));
  }
  const q = x / s;
  const n =
    Math.sin(q * 0.031 + phase) * 0.5 +
    Math.sin(q * 0.077 + phase * 2.3) * 0.3 +
    Math.sin(q * 0.19 + phase * 4.1) * 0.2;
  return top + n * L.wobble * H;
}

function buildMeadow(
  L: MeadowLayer,
  W: number,
  H: number,
  seed: number,
  skyTint: string,
): MeadowPaint {
  const rnd = mulberry32(seed);
  const s = clamp(W / 1200, 0.6, 1.35);
  const phase = rnd() * 100;
  const ridge = (x: number): number => ridgeAt(x, W, H, L, phase, s);
  const haze = (c: string, d: number): string =>
    L.haze > 0 ? mix(c, skyTint, L.haze * (1 - d * 0.35)) : c;

  const LEVELS = 36;
  const shades: string[] = [];
  const lights: string[] = [];
  const darks: string[] = [];
  const baseDark = NIGHT_FLOWERS[0];

  for (let i = 0; i < LEVELS; i++) {
    const c = ramp(NIGHT_FLOWERS, i / (LEVELS - 1));
    shades.push(c);
    lights.push(mix(c, "#ffffff", 0.28));
    darks.push(mix(c, baseDark, 0.35));
  }

  const ridgePts: [number, number][] = [];
  let top = H;
  for (let x = -12; x <= W + 12; x += 8) {
    const y = ridge(x);
    ridgePts.push([x, y]);
    top = Math.min(top, y);
  }

  const r0 = L.size[0] * s;
  const r1 = L.size[1] * s;
  const rm = (r0 + r1) / 2;
  const band = L.band * s;
  let area = 0;
  for (const p of ridgePts) {
    area += Math.max(0, Math.min(band, H - p[1]) + r1 * 1.4) * 8;
  }

  const n = Math.min(
    18000,
    Math.round((L.density * area) / (Math.PI * rm * rm)),
  );
  const items: MeadowItem[] = [];
  const grow = L.petals ? 1.45 : 1;
  const cr0 = 24 * s * grow;
  const cr1 = 60 * s * grow;
  const clumps: [number, number, number][] = [];
  const kc = Math.min(
    500,
    Math.round((area / (Math.PI * Math.pow((cr0 + cr1) / 2, 2))) * 2.1),
  );

  for (let i = 0; i < kc; i++) {
    const x = rnd() * (W + 60) - 30;
    const rg = ridge(x);
    clumps.push([
      x,
      rg + rnd() * (Math.max(0, Math.min(band, H - rg)) + 10 * s),
      cr0 + (cr1 - cr0) * rnd(),
    ]);
  }

  let guard = n * 6;
  let count = 0;
  while (count < n && guard-- > 0) {
    const x = rnd() * (W + 24) - 12;
    const rg = ridge(x);
    const depth = Math.max(0, Math.min(band, H - rg));
    const y = rg - r1 * 1.4 + rnd() * (depth + r1 * 1.4);
    const d = clamp(
      (y - rg) / Math.max(40 * s, Math.min(H - rg, band) * 0.95),
      0,
      1,
    );
    const r =
      (r0 + (r1 - r0) * Math.pow(rnd(), 1.7)) *
      (1 + d * (L.petals ? 0.42 : 0.2));
    if (y < rg - r * (0.3 + rnd() * 0.9)) continue;

    const slope = (ridge(x - 8 * s) - ridge(x + 8 * s)) / (16 * s);
    let dome = 0;
    let lit = 0;
    for (const c of clumps) {
      const dx = x - c[0];
      const dy = y - c[1];
      const cr = c[2];
      if (dx > cr || dx < -cr || dy > cr || dy < -cr) continue;
      const q = (dx * dx + dy * dy) / (cr * cr);
      if (q >= 1) continue;
      const hh = Math.sqrt(1 - q);
      if (hh > dome) {
        dome = hh;
        lit = clamp((-0.55 * dx - 0.83 * dy) / cr, -1, 1);
      }
    }

    const lum = dome * (0.45 + (lit * 0.5 + 0.5) * 0.55);
    const glow = Math.exp(-Math.max(0, y - rg) / (22 * s));
    let b =
      0.22 +
      lum * 0.72 +
      glow * 0.2 -
      d * 0.16 +
      clamp(slope, -1, 1) * 0.12 +
      (rnd() - 0.5) * 0.2;
    if (lum > 0.55 && rnd() < 0.035) b += 0.22;
    const idx = Math.round(clamp(b, 0, 1) * (LEVELS - 1));

    items.push({
      t: 0,
      x,
      y,
      r,
      c: haze(shades[idx] ?? baseDark, d),
      h: haze(lights[idx] ?? "#b2a6f6", d),
      k: haze(darks[idx] ?? baseDark, d),
      p: Boolean(L.petals && r > 2.2),
      a: rnd() * Math.PI,
    });
    count++;
  }

  for (let i = 0; i < L.straws; i++) {
    const x = rnd() * W;
    if (ridge(x) > H - 6 * s) continue;
    const y = ridge(x) + (3 + rnd() * 16) * s;
    const len = (14 + rnd() * 36) * s * (L.petals ? 1.3 : 1);
    const lean = (rnd() - 0.5) * 0.9;
    const x2 = x + Math.sin(lean) * len;
    const y2 = y - Math.cos(lean) * len;
    const bow = (rnd() - 0.5) * len * 0.35;
    items.push({
      t: 1,
      x,
      y,
      x2,
      y2,
      cx: (x + x2) / 2 + bow,
      cy: (y + y2) / 2,
      w: (0.5 + rnd() * 0.9) * s * (L.petals ? 1.3 : 1),
      c: haze(mix(NIGHT_STRAW[0], NIGHT_STRAW[1], rnd()), 0),
      head: rnd() < 0.4,
    });
  }

  items.sort((p, q) => p.y - q.y);
  return {
    W,
    H,
    ridge: ridgePts,
    top,
    fill: [
      haze(ramp(NIGHT_FLOWERS, 0.32), 0),
      haze(ramp(NIGHT_FLOWERS, 0.1), 1),
    ],
    items,
  };
}

function paintMeadow(ctx: CanvasRenderingContext2D, m: MeadowPaint): void {
  const firstPt = m.ridge[0];
  const lastPt = m.ridge[m.ridge.length - 1];
  if (!firstPt || !lastPt) return;

  const g = ctx.createLinearGradient(0, m.top, 0, m.H);
  g.addColorStop(0, m.fill[0]);
  g.addColorStop(1, m.fill[1]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(firstPt[0], m.H + 2);
  for (const p of m.ridge) {
    ctx.lineTo(p[0], p[1] + 3);
  }
  ctx.lineTo(lastPt[0], m.H + 2);
  ctx.closePath();
  ctx.fill();
  ctx.lineCap = "round";

  const TAU = Math.PI * 2;
  for (const it of m.items) {
    if (it.t === 1) {
      ctx.strokeStyle = it.c;
      ctx.lineWidth = it.w;
      ctx.beginPath();
      ctx.moveTo(it.x, it.y);
      ctx.quadraticCurveTo(it.cx, it.cy, it.x2, it.y2);
      ctx.stroke();
      if (it.head) {
        ctx.fillStyle = it.c;
        ctx.beginPath();
        ctx.ellipse(
          it.x2,
          it.y2,
          it.w * 1.3,
          it.w * 3.4,
          Math.atan2(it.y2 - it.cy, it.x2 - it.cx) + Math.PI / 2,
          0,
          TAU,
        );
        ctx.fill();
      }
      continue;
    }

    const { x, y, r } = it;
    if (it.p) {
      ctx.fillStyle = it.k;
      ctx.beginPath();
      ctx.arc(x + r * 0.15, y + r * 0.35, r * 0.95, 0, TAU);
      ctx.fill();
      ctx.fillStyle = it.c;
      ctx.beginPath();
      for (let j = 0; j < 5; j++) {
        const a = it.a + (j * TAU) / 5;
        const px = x + Math.cos(a) * r * 0.52;
        const py = y + Math.sin(a) * r * 0.46;
        ctx.moveTo(px + r * 0.47, py);
        ctx.arc(px, py, r * 0.47, 0, TAU);
      }
      ctx.fill();
      ctx.fillStyle = it.h;
      ctx.beginPath();
      ctx.arc(x - r * 0.1, y - r * 0.12, r * 0.24, 0, TAU);
      ctx.fill();
    } else {
      ctx.fillStyle = it.c;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      if (r > 1.6) {
        ctx.fillStyle = it.h;
        ctx.beginPath();
        ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.34, 0, TAU);
        ctx.fill();
      }
    }
  }
}

export function LilacDuskBackdrop(): React.JSX.Element | null {
  const [mounted, setMounted] = useState(false);
  const meadowCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fireflyCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const cv = meadowCanvasRef.current;
    if (!cv) return;

    let last = "";
    let timer = 0;

    const draw = (): void => {
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      if (!w || !h) return;
      const sig = `${w}x${h}`;
      if (sig === last) return;
      last = sig;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      const ctx = cv.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      DUSK_LAYERS.forEach((layer, idx) => {
        const meadow = buildMeadow(
          layer,
          w,
          h,
          7141 + idx * 97,
          NIGHT_SKY[1],
        );
        paintMeadow(ctx, meadow);
      });
    };

    draw();
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(draw, 120);
    });
    ro.observe(cv);

    return () => {
      ro.disconnect();
      window.clearTimeout(timer);
    };
  }, [mounted]);

  useEffect(() => {
    if (!mounted) return;
    const cv = fireflyCanvasRef.current;
    if (!cv) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let raf = 0;
    const rnd = mulberry32(4291);
    const motes = Array.from({ length: 24 }, () => ({
      x: rnd(),
      y: 0.15 + rnd() * 0.78,
      r: 0.9 + rnd() * 1.8,
      vx: (rnd() - 0.5) * 0.00018,
      vy: -0.00008 - rnd() * 0.00012,
      phase: rnd() * Math.PI * 2,
      speed: 0.015 + rnd() * 0.025,
    }));

    const renderFrame = (): void => {
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
      }
      const ctx = cv.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      for (const m of motes) {
        if (!prefersReduced) {
          m.x = (m.x + m.vx + 1) % 1;
          m.y += m.vy;
          if (m.y < 0.08) m.y = 0.92;
          m.phase += m.speed;
        }
        const alpha = 0.18 + ((Math.sin(m.phase) + 1) * 0.5) * 0.42;
        const px = m.x * w;
        const py = m.y * h;
        const grad = ctx.createRadialGradient(px, py, 0, px, py, m.r * 5);
        grad.addColorStop(0, `rgba(235, 231, 255, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.45, `rgba(178, 166, 246, ${(alpha * 0.45).toFixed(3)})`);
        grad.addColorStop(1, "rgba(178, 166, 246, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, m.r * 5, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        raf = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [mounted]);

  if (!mounted) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Dusk indigo-violet sky base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 50% 0%, rgba(60, 51, 121, 0.34) 0%, rgba(33, 28, 74, 0.24) 48%, rgba(14, 12, 36, 0.92) 100%)",
        }}
      />
      {/* Soft top-left & bottom-right atmospheric blooms */}
      <div
        className="absolute -top-44 left-1/4 h-[440px] w-[660px] rounded-full blur-[150px] opacity-60"
        style={{ background: "var(--glow-primary)" }}
      />
      <div
        className="absolute bottom-0 right-1/6 h-[360px] w-[540px] rounded-full blur-[145px] opacity-50"
        style={{ background: "var(--glow-secondary)" }}
      />
      {/* Subtle meadow horizon canvas at bottom of viewport */}
      <canvas
        ref={meadowCanvasRef}
        className="absolute inset-x-0 bottom-0 h-[44vh] w-full opacity-55"
      />
      {/* Drifting twilight fireflies */}
      <canvas
        ref={fireflyCanvasRef}
        className="absolute inset-0 h-full w-full opacity-75"
      />
      {/* Gentle bottom-to-top legibility veil */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0e0c24]/30 via-transparent to-[#07061a]/75" />
    </div>
  );
}
