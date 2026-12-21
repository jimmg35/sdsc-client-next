export const MOTION_STORAGE_KEY = 'sdsc.motion';

export const REDUCE_QUERY = '(prefers-reduced-motion: reduce)';

/** Fired on window whenever the reader pauses or resumes animation here. */
export const MOTION_EVENT = 'sdsc:motionchange';

/**
 * Animation can be paused two ways: the system "reduce motion" setting, or the
 * pause button in the top bar (WCAG 2.2.2 asks for a way to stop anything that
 * moves on its own for more than five seconds, like the hero's snow and drift
 * or the story rail's looping clips). The button sets `data-motion="reduce"`
 * on <html>, and the `motion-reduce` variant in globals.css answers to either,
 * so every reduced-motion rule is written once.
 *
 * Runs blocking in <head>, before first paint, so a paused page never starts
 * animating and then stops.
 */
export const motionInitScript = `(function(){try{if(localStorage.getItem(${JSON.stringify(
  MOTION_STORAGE_KEY
)})==="reduce"){document.documentElement.setAttribute("data-motion","reduce")}}catch(e){}})();`;

/** Whether the system asks for reduced motion, whatever the pause button says. */
export function systemReducesMotion(): boolean {
  return window.matchMedia(REDUCE_QUERY).matches;
}

/** Whether the reader has paused animation with the top-bar button. */
export function isMotionPaused(): boolean {
  return document.documentElement.getAttribute('data-motion') === 'reduce';
}

/** Whether animation should be off right now, for either reason. */
export function isMotionReduced(): boolean {
  return isMotionPaused() || systemReducesMotion();
}

export function setMotionPaused(paused: boolean) {
  const root = document.documentElement;
  if (paused) root.setAttribute('data-motion', 'reduce');
  else root.removeAttribute('data-motion');

  try {
    if (paused) window.localStorage.setItem(MOTION_STORAGE_KEY, 'reduce');
    else window.localStorage.removeItem(MOTION_STORAGE_KEY);
  } catch {
    // Storage disabled: the pause still holds for this page.
  }

  window.dispatchEvent(new Event(MOTION_EVENT));
}
