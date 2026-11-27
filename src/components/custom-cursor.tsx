"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

type CursorMode = "default" | "hover" | "text";

// Text-editable elements → hide the wand and let the native I-beam show.
const TEXT_SEL =
  "input:not([type='checkbox']):not([type='radio']):not([type='button']):not([type='submit']):not([type='reset']):not([type='range']):not([type='image']), textarea, [contenteditable=''], [contenteditable='true']";

// Interactive elements → the wand glows brighter & sparkles intensify.
const INTERACTIVE_SEL =
  "a, button, [role='button'], [role='link'], input, select, textarea, label, summary, " +
  "[data-slot='card'], [data-slot='button'], .cursor-pointer, [tabindex]:not([tabindex='-1'])";

// Sparkle particle pool. Transforms are written each frame directly to the
// DOM, so the trail stays off React's render path (no per-frame re-render).
const SPARKLE_POOL = 34;

const DESKTOP_QUERY = "(hover: hover) and (pointer: fine) and (min-width: 768px)";
const COARSE_QUERY = "(any-pointer: coarse)";
const NARROW_QUERY = "(max-width: 767px)";

function subscribeToPointer(onChange: () => void) {
  const queries = [
    window.matchMedia(DESKTOP_QUERY),
    window.matchMedia(COARSE_QUERY),
    window.matchMedia(NARROW_QUERY),
  ];
  queries.forEach((query) => query.addEventListener("change", onChange));
  return () => queries.forEach((query) => query.removeEventListener("change", onChange));
}

function getPointerSnapshot() {
  return (
    window.matchMedia(DESKTOP_QUERY).matches &&
    !window.matchMedia(COARSE_QUERY).matches &&
    !window.matchMedia(NARROW_QUERY).matches
  );
}

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number; // ms remaining
  max: number; // initial life, for the fade ratio
  size: number; // scale factor
  rot: number;
};

/**
 * Magic Wand cursor — a glowing wand whose star tip tracks the pointer,
 * leaving a twinkle trail and bursting sparkles on click.
 *
 *   • The wand's star tip sits on the pointer; the handle trails up-left,
 *     so it reads like a hand-held wand leading the eye to the click point.
 *   • Moving sprinkles gold sparkles from the tip; clicking casts a radial
 *     burst ("a spell"). Hovering interactive content brightens the star
 *     and tilts the wand slightly.
 *   • Over text fields the wand hides and the native I-beam returns
 *     (restored via CSS) — text editing stays familiar.
 *   • Fine-pointer (mouse) devices only; touch keeps native behaviour.
 *   • Respects prefers-reduced-motion (no trail / burst, snaps to pointer).
 */
export function CustomCursor() {
  const wandPos = useRef<HTMLDivElement>(null);
  const sparkRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Lazy-init the particle pool once.
  const particles = useRef<Particle[] | null>(null);
  if (particles.current === null) {
    particles.current = Array.from({ length: SPARKLE_POOL }, () => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      max: 1,
      size: 1,
      rot: 0,
    }));
  }

  const [mode, setMode] = useState<CursorMode>("default");
  const [pressed, setPressed] = useState(false);
  const [shown, setShown] = useState(false);
  const enabled = useSyncExternalStore(
    subscribeToPointer,
    getPointerSnapshot,
    () => false,
  );

  useEffect(() => {
    if (!enabled) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // The star tip should stay glued to the pointer, so ease tightly.
    const wandK = reduceMotion ? 1 : 0.9;

    const pool = particles.current!;

    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let wx = tx;
    let wy = ty;
    let raf = 0;
    let moved = false;
    let lastSpawn = 0;
    let prev = performance.now();
    let curMode: CursorMode = "default";

    // Activate an idle particle at (x, y). burst = radiating click sparkles.
    const spawn = (x: number, y: number, burst = false) => {
      for (let i = 0; i < pool.length; i++) {
        const p = pool[i];
        if (p.life > 0) continue;
        p.x = x;
        p.y = y;
        if (burst) {
          const a = Math.random() * Math.PI * 2;
          const s = 1.6 + Math.random() * 2.6;
          p.vx = Math.cos(a) * s;
          p.vy = Math.sin(a) * s - 0.4;
          p.max = 620 + Math.random() * 320;
          p.size = 0.9 + Math.random() * 0.7;
        } else {
          p.vx = (Math.random() - 0.5) * 1.1;
          p.vy = -0.5 - Math.random() * 0.9;
          p.max = 520 + Math.random() * 360;
          p.size = 0.55 + Math.random() * 0.5;
        }
        p.life = p.max;
        p.rot = Math.random() * 360;
        return;
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(48, now - prev);
      prev = now;

      wx += (tx - wx) * wandK;
      wy += (ty - wy) * wandK;
      if (wandPos.current) {
        wandPos.current.style.transform = `translate3d(${wx}px, ${wy}px, 0)`;
      }

      const step = dt / 16;
      for (let i = 0; i < pool.length; i++) {
        const p = pool[i];
        if (p.life <= 0) continue;
        p.life -= dt;
        p.x += p.vx * step;
        p.y += p.vy * step;
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.015; // gentle settle, not a fall
        const el = sparkRefs.current[i];
        if (el) {
          const k = Math.max(0, p.life / p.max); // 1 → 0
          el.style.transform =
            `translate3d(${p.x}px, ${p.y}px, 0) rotate(${p.rot}deg) scale(${(0.35 + k * 0.65) * p.size})`;
          el.style.opacity = String(k * k);
        }
        if (p.life <= 0 && el) el.style.opacity = "0";
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!moved) {
        moved = true;
        setShown(true);
      }
      const el = e.target as Element | null;
      let m: CursorMode = "default";
      if (el) {
        if (el.closest(TEXT_SEL)) m = "text";
        else if (el.closest(INTERACTIVE_SEL)) m = "hover";
      }
      curMode = m;
      setMode(m);
      // Trail sparkles come from the wand tip; skip over text fields.
      if (!reduceMotion && m !== "text") {
        const now = e.timeStamp;
        if (now - lastSpawn > 42) {
          lastSpawn = now;
          spawn(wx, wy);
        }
      }
    };
    const onDown = () => {
      setPressed(true);
      // Cast a spell — radial burst from the wand tip (not over text).
      if (!reduceMotion && curMode !== "text") {
        for (let i = 0; i < 10; i++) spawn(wx, wy, true);
      }
    };
    const onUp = () => setPressed(false);
    const onLeave = () => {
      setShown(false);
      setMode("default");
      curMode = "default";
    };
    const onEnter = () => setShown(true);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.documentElement.addEventListener("mouseenter", onEnter);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.documentElement.removeEventListener("mouseenter", onEnter);
    };
  }, [enabled]);

  // Compose hover-brighten and press-flick into the wand's inner transform.
  // transform-origin is the star tip (pointer hotspot), so it pivots in place.
  const wandRotate = pressed ? 14 : mode === "hover" ? -7 : 0;
  const wandScale = pressed ? 0.9 : mode === "hover" ? 1.1 : 1;
  const visible = enabled && shown && mode !== "text";

  return (
    <div
      className="custom-cursor-root"
      aria-hidden="true"
      data-shown={visible}
      data-mode={mode}
    >
      {/* Position wrapper — transform set each frame by JS (no transition). */}
      <div ref={wandPos} className="cursor-pos">
        {/* Visual wand — rotate/scale via inline style (composes hover+press);
            glow via data-mode / data-pressed. */}
        <div
          className="cursor-wand"
          data-mode={mode}
          data-pressed={pressed}
          style={{
            transform: `rotate(${wandRotate}deg) scale(${wandScale})`,
          }}
        >
          <svg
            width="40"
            height="40"
            viewBox="0 0 40 40"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="wandHandle"
                x1="16"
                y1="16"
                x2="33"
                y2="33"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0" stopColor="#f97a18" />
                <stop offset="0.45" stopColor="#7a3b12" />
                <stop offset="1" stopColor="#2a2350" />
              </linearGradient>
              <radialGradient id="wandStar" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor="#fff7e6" />
                <stop offset="0.45" stopColor="#ffd76b" />
                <stop offset="1" stopColor="#f97a18" />
              </radialGradient>
            </defs>
            {/* Handle — extends down-right from the star */}
            <line
              x1="16"
              y1="16"
              x2="33"
              y2="33"
              stroke="url(#wandHandle)"
              strokeWidth="3.1"
              strokeLinecap="round"
            />
            {/* Gold band where the handle meets the star */}
            <line
              x1="13.5"
              y1="13.5"
              x2="16.5"
              y2="16.5"
              stroke="#ffce5c"
              strokeWidth="5.4"
              strokeLinecap="round"
            />
            {/* Twinkle star at the tip (centre = pointer hotspot, at the top) */}
            <path
              d="M12 2 L13.4 10.6 L22 12 L13.4 13.4 L12 22 L10.6 13.4 L2 12 L10.6 10.6 Z"
              fill="url(#wandStar)"
            />
          </svg>
        </div>
      </div>
      {/* Sparkle particle pool — transforms written each frame by JS. */}
      <div className="cursor-sparkles" aria-hidden="true">
        {Array.from({ length: SPARKLE_POOL }).map((_, i) => (
          <span
            key={i}
            ref={(el) => {
              sparkRefs.current[i] = el;
            }}
            className="cursor-spark"
          />
        ))}
      </div>
    </div>
  );
}
