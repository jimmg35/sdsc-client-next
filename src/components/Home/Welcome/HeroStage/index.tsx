'use client';

import Snowfall from '@/components/Holiday/Snowfall';
import { useHolidaySeason } from '@/lib/holiday';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';
import { Snowflake } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { preload } from 'react-dom';

const HERO_IMAGE = '/img/welcome-banner/mgwr-bg.png';

// How far the pointer is allowed to push the artwork, in the unitless values
// the hero's transforms multiply by. Small on purpose: the image should drift
// under the cursor, not slide around.
const TILT_RANGE = 0.5;

type HeroStageProps = {
  title: string;
  scrollLabel: string;
  holidayGreeting: string;
};

const HeroStage = ({ title, scrollLabel, holidayGreeting }: HeroStageProps) => {
  const stageRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<number | null>(null);
  const isHoliday = useHolidaySeason();
  const reducedMotion = useReducedMotion();

  // The artwork is only named in a CSS custom property, so the browser would
  // not find it until styles and layout had run: the hero painted dark and the
  // picture arrived later, under the rising title. A preload in <head> starts
  // it alongside the stylesheets.
  preload(HERO_IMAGE, { as: 'image', fetchPriority: 'high' });

  // Pointer parallax is written straight to CSS custom properties rather than
  // React state: the values change on every mouse move and nothing else on the
  // page depends on them, so a re-render per frame would be pure waste. It
  // stays off while motion is reduced, by the system or the top bar's pause.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (reducedMotion) {
      stage.style.removeProperty('--tilt-x');
      stage.style.removeProperty('--tilt-y');
      return;
    }
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches)
      return;

    const apply = (x: number, y: number) => {
      stage.style.setProperty('--tilt-x', x.toFixed(4));
      stage.style.setProperty('--tilt-y', y.toFixed(4));
    };

    const handleMove = (event: PointerEvent) => {
      if (frameRef.current !== null) return;
      frameRef.current = window.requestAnimationFrame(() => {
        frameRef.current = null;
        const bounds = stage.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        apply(
          Math.max(-TILT_RANGE, Math.min(TILT_RANGE, x)),
          Math.max(-TILT_RANGE, Math.min(TILT_RANGE, y))
        );
      });
    };

    const handleLeave = () => apply(0, 0);

    stage.addEventListener('pointermove', handleMove);
    stage.addEventListener('pointerleave', handleLeave);

    return () => {
      stage.removeEventListener('pointermove', handleMove);
      stage.removeEventListener('pointerleave', handleLeave);
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, [reducedMotion]);

  const words = title.split(/\s+/).filter(Boolean);

  return (
    <section
      ref={stageRef}
      className="hero-stage relative isolate flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden"
      style={{ '--hero-image': `url(${HERO_IMAGE})` } as React.CSSProperties}
    >
      {/* The artwork runs to all four edges. A blurred, over-scaled copy sits
          underneath it so the parts of the frame the 1300x450 crop cannot reach
          are still its own colour rather than a flat fill. */}
      <div aria-hidden className="hero-ambient" />
      <div aria-hidden className="hero-plate" />
      <div aria-hidden className="hero-scrim absolute inset-0" />
      <div aria-hidden className="hero-weave absolute inset-0" />
      <div aria-hidden className="hero-sheen absolute inset-0" />
      <div aria-hidden className="hero-vignette absolute inset-0" />
      {isHoliday && <Snowfall />}

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col justify-center px-6 pt-24 pb-28 sm:px-8">
        {/* A fixed height, so the greeting arriving after hydration does not
            nudge the title down. */}
        <div className="hero-rule mb-6 flex h-4 items-center gap-3">
          <i aria-hidden className="hero-pip" />
          <i aria-hidden className="hero-line" />
          {isHoliday && (
            <p className="hero-greeting">
              <Snowflake aria-hidden size={12} strokeWidth={2.25} />
              {holidayGreeting}
            </p>
          )}
        </div>

        <h1 className="max-w-[15ch] text-[2.15rem] leading-[1.08] font-semibold tracking-tight text-white sm:text-[3rem] lg:text-[3.9rem]">
          {words.map((word, index) => (
            <span key={`${word}-${index}`} className="hero-word">
              <span
                className="hero-word-inner"
                style={{ animationDelay: `${120 + index * 85}ms` }}
              >
                {word}
              </span>
            </span>
          ))}
        </h1>
      </div>

      <div className="hero-scroll absolute inset-x-0 bottom-7 z-10 flex flex-col items-center gap-3">
        <span className="text-[0.6rem] font-semibold tracking-[0.42em] text-white/85 uppercase">
          {scrollLabel}
        </span>
        <span aria-hidden className="hero-scroll-track">
          <i className="hero-scroll-dot" />
        </span>
      </div>
    </section>
  );
};

export default HeroStage;
