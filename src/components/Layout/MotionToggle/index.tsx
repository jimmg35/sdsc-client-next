'use client';

import { isMotionPaused, setMotionPaused } from '@/lib/motion';
import { Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';

/**
 * Pauses every animation on the site: the hero's snow and drift, the story
 * rail's rings and clips, the release notice's shimmer (WCAG 2.2.2). The label
 * names what pressing it will do, like a media player's play/pause.
 *
 * Hidden by CSS (`.motion-toggle`) when the system already asks for reduced
 * motion, since nothing is moving then.
 */
export default function MotionToggle() {
  const t = useTranslations('motion');
  // Unknown until mount: the pause lives on <html>, set by the head script.
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setPaused(isMotionPaused());
  }, []);

  const toggle = () => {
    const next = !paused;
    setMotionPaused(next);
    setPaused(next);
  };

  const Icon = paused ? Play : Pause;

  return (
    <button
      type="button"
      onClick={toggle}
      className="motion-toggle inline-flex h-6 min-w-6 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-1.5 font-semibold text-ink-700 transition-colors hover:text-primary-700"
    >
      <Icon aria-hidden size={11} strokeWidth={2.5} className="fill-current" />
      <span className="sr-only md:not-sr-only">
        {paused ? t('play') : t('pause')}
      </span>
    </button>
  );
}
