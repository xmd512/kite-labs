export const WAIT_MS = 3_000;
export const FADE_MS = 20_000;

/** How bright the screen should be this far into the fade. Slow at first, like dusk. */
export function screenLevel(start: number, elapsedMs: number): number {
  const progress = Math.min(1, Math.max(0, elapsedMs / FADE_MS));
  return start * (1 - progress * progress);
}
