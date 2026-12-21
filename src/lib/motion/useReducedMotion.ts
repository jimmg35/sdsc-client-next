'use client';

import { MOTION_EVENT, REDUCE_QUERY, isMotionReduced } from '@/lib/motion';
import { useEffect, useState } from 'react';

/**
 * Whether animation should be off, kept current as the system setting or the
 * pause button changes. False on the server and the first client render, so
 * static HTML and hydration agree.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(REDUCE_QUERY);
    const update = () => setReduced(isMotionReduced());

    update();
    query.addEventListener('change', update);
    window.addEventListener(MOTION_EVENT, update);
    return () => {
      query.removeEventListener('change', update);
      window.removeEventListener(MOTION_EVENT, update);
    };
  }, []);

  return reduced;
}
