'use client';

import { useEffect, useRef, useState } from 'react';

const FLAKE_COUNT = 48;

// The snow starts once the title has finished rising (its last word lands
// about 1.4s in) and the browser has a quiet moment. Styling 48 animated
// layers and starting their 96 animations is the heaviest thing the hero does
// after it mounts; done straight away, it competed with the entrance.
const SNOW_START_DELAY_MS = 1400;

// How many times each flake is drawn down its column, one hero-height apart.
// Only one copy is ever in view, so the flurry looks the same, but the loop
// is that many times longer. Every time an animation loop wraps, the browser
// stops on the main thread (and React's root listener sees the
// animationiteration event); with 48 flakes on short loops that kept the
// page busy. Matches the background-size in .hero-snow-flake.
const FLAKE_REPEATS = 3;

// A fixed seed: the flurry comes out the same on every render and every visit.
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const round = (value: number) => Math.round(value * 100) / 100;

// `depth` runs from the far flakes (0: small, faint, slow) to the near ones
// (1: larger, brighter, faster), which is what makes the flurry read as deep.
// A flake takes 14-28s to cross the hero; its loop is FLAKE_REPEATS crossings.
const FLAKES = (() => {
  const random = seeded(1225);
  return Array.from({ length: FLAKE_COUNT }, () => {
    const depth = random();
    const loop = FLAKE_REPEATS * (28 - depth * 14);
    return {
      left: round(random() * 100),
      size: round(3 + depth * 5.5),
      opacity: round(0.4 + depth * 0.5),
      sway: round(6 + random() * 16),
      loop: round(loop),
      delay: round(-random() * loop)
    };
  });
})();

/**
 * Snow drifting down the home hero. Each flake is a column three heroes tall
 * with the flake painted at the foot of each third; sliding the column by its
 * own height carries the copies down through the hero one after another. The
 * fall and the sway are both transforms (the sway on the separate `translate`
 * property, on the same loop as the fall), so they run on the compositor with
 * no repaints. The flakes stop while the hero is out of view.
 */
const Snowfall = () => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isFalling, setIsFalling] = useState(false);

  useEffect(() => {
    let idle = 0;
    const timer = window.setTimeout(() => {
      if (typeof window.requestIdleCallback !== 'function') {
        setIsFalling(true);
        return;
      }
      idle = window.requestIdleCallback(() => setIsFalling(true), {
        timeout: 1000
      });
    }, SNOW_START_DELAY_MS);

    return () => {
      window.clearTimeout(timer);
      if (idle) window.cancelIdleCallback(idle);
    };
  }, []);

  useEffect(() => {
    const field = ref.current;
    if (!field) return;

    const observer = new IntersectionObserver(([entry]) => {
      field.classList.toggle('is-paused', !entry.isIntersecting);
    });
    observer.observe(field);

    return () => observer.disconnect();
  }, [isFalling]);

  if (!isFalling) return null;

  return (
    <div ref={ref} aria-hidden className="hero-snow absolute inset-0">
      {FLAKES.map((flake, index) => (
        <i
          key={index}
          className="hero-snow-flake"
          style={
            {
              left: `${flake.left}%`,
              '--flake-size': `${flake.size}px`,
              '--flake-opacity': flake.opacity,
              '--sway': `${flake.sway}px`,
              animationDuration: `${flake.loop}s`,
              animationDelay: `${flake.delay}s`
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};

export default Snowfall;
