import { ENTER_RISE, EXIT_LIFT } from '../config';

export type Range = [number, number];
export interface Timing {
  enter?: Range;
  exit?: Range;
}

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Frame-rate independent smoothing factor for a "per 60 fps frame" factor. */
export const damp = (factor: number, dtMs: number) =>
  1 - Math.pow(1 - factor, clamp(dtMs, 0, 100) / 16.67);
export const smoothstep = (t: number) => t * t * (3 - 2 * t);
export const invLerp = (a: number, b: number, v: number) => clamp((v - a) / (b - a || 1));
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function stateStyle(progress: number, { enter, exit }: Timing) {
  let opacity = 1;
  let y = 0;
  if (enter && progress < enter[1]) {
    const t = smoothstep(invLerp(enter[0], enter[1], progress));
    opacity = t;
    y = lerp(ENTER_RISE, 0, t);
  } else if (exit && progress > exit[0]) {
    const t = smoothstep(invLerp(exit[0], exit[1], progress));
    opacity = 1 - t;
    y = lerp(0, EXIT_LIFT, t);
  }
  return { opacity, y, visible: opacity > 0.002 };
}

export interface ChapterTiming {
  range: Range;
  copy: Timing;
  cardsDesktop: Timing[];
  cardsPhone: Timing[];
  /** Progress at which the chapter is fully shown (used by the nav links). */
  anchor: number;
}

/**
 * Lays the chapters out along the scroll. Each chapter gets a share of the scroll proportional
 * to its weight; the copy rises in near its start and lifts away near its end, leaving a stretch
 * of bare cave between chapters. On desktop a chapter's cards come in together (staggered); on
 * phones they take turns, one card at a time.
 */
export function buildTimeline(chapters: Array<{ weight: number; cardCount: number }>) {
  const total = chapters.reduce((sum, chapter) => sum + chapter.weight, 0);
  const U = 1 / total;
  let cursor = 0;

  return chapters.map((chapter, index): ChapterTiming => {
    const a = cursor;
    const b = index === chapters.length - 1 ? 1 : cursor + chapter.weight * U;
    cursor = b;
    const isFirst = index === 0;
    const isLast = index === chapters.length - 1;

    const exit: Range | undefined = isLast
      ? undefined
      : isFirst
        ? [b - 0.5 * U, b - 0.15 * U]
        : [b - 0.28 * U, b - 0.06 * U];
    const enter: Range | undefined = isFirst ? undefined : [a + 0.1 * U, a + 0.32 * U];
    const copy: Timing = { enter, exit };

    const n = chapter.cardCount;
    const cardsDesktop: Timing[] = [];
    const cardsPhone: Timing[] = [];
    const r0 = a + 0.22 * U;
    const r1 = exit ? exit[0] : 1 - 0.04 * U;
    const slot = n > 0 ? (r1 - r0) / n : 0;
    for (let k = 0; k < n; k += 1) {
      cardsDesktop.push({ enter: [r0 + 0.07 * U * k, r0 + 0.2 * U + 0.07 * U * k], exit });
      const start = r0 + k * slot;
      cardsPhone.push({
        enter: [start, start + 0.25 * slot],
        exit: k < n - 1 ? [start + 0.78 * slot, start + slot] : exit,
      });
    }

    // The last chapter's anchor is the very end, where the final frame (and the symbol sway) is.
    const anchor = isFirst
      ? 0
      : isLast
        ? 1
        : n > 0
        ? Math.min(r0 + 0.2 * U + 0.07 * U * (n - 1) + 0.02 * U, r1)
        : (enter as Range)[1] + 0.03 * U;

    return { range: [a, b], copy, cardsDesktop, cardsPhone, anchor };
  });
}
