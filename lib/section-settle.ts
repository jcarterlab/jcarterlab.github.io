// The rules for moving the home page section by section
// (components/SectionSettle.tsx does the moving). Kept apart from the
// component so they can be tested without a browser.

// Within this many pixels of a section's top, the page counts as on it.
export const ON_SECTION_TOLERANCE = 2;

/**
 * The section to glide to for one step up or down from `y`, or null at
 * the top or bottom of the page. From between two sections (after a
 * resize, or a drag of the scrollbar) the step goes to the nearer one in
 * that direction rather than skipping it.
 *
 * @param points     scroll positions of each section, in any order
 * @param y          where the page is
 * @param direction  1 for down, -1 for up
 */
export function stepTarget(points: number[], y: number, direction: number): number | null {
  const sorted = [...points].sort((a, b) => a - b);
  const target =
    direction > 0
      ? sorted.find((point) => point > y + ON_SECTION_TOLERANCE)
      : sorted.filter((point) => point < y - ON_SECTION_TOLERANCE).pop();
  return target ?? null;
}

// A wheel event this long after the last one starts a new scroll.
export const QUIET_GAP = 120;
// A wheel movement this large is a mouse wheel's click (about 100px) or
// a fresh trackpad swipe; the tail of a trackpad's flick is smaller.
export const CLICK_SIZE = 40;

/**
 * Once a glide has finished, whether a wheel event is the reader asking
 * to go on (a new scroll after a pause, or a mouse wheel still turning)
 * rather than what's left of the scroll that started the glide (a
 * trackpad's momentum dying away), which must not move the page again.
 *
 * @param delta          the wheel event's movement in pixels
 * @param sinceLastWheel milliseconds since the previous wheel event
 */
export function isNewScroll(delta: number, sinceLastWheel: number): boolean {
  return sinceLastWheel > QUIET_GAP || Math.abs(delta) >= CLICK_SIZE;
}

/**
 * During a glide, whether a wheel event is a second, separate scroll (to
 * carry on past the section being glided to) rather than more of the one
 * that started it. Stricter than isNewScroll: a mouse wheel rolled
 * through two or three clicks in one turn, or a trackpad's momentum,
 * must still move only one section. So it takes a pause first, or a
 * sudden jump from small movements to a full click.
 *
 * @param delta          the wheel event's movement in pixels
 * @param previousDelta  the movement of the wheel event before it
 * @param sinceLastWheel milliseconds since the previous wheel event
 */
export function isSecondScroll(delta: number, previousDelta: number, sinceLastWheel: number): boolean {
  if (sinceLastWheel > QUIET_GAP) return true;
  const size = Math.abs(delta);
  return size >= CLICK_SIZE && size >= 3 * Math.abs(previousDelta);
}

/**
 * The curve for a glide that carries straight on from one already
 * moving: it starts at that speed (so the page never slows and speeds up
 * again in between) and arrives at rest, without lurching or braking at
 * either end (a quintic curve; the cubic tried earlier lurched).
 *
 * @param speed     how fast the page is moving now, in px per ms
 * @param distance  how far it has to go, in px
 * @param duration  how long the glide lasts, in ms
 */
export function carryOnEase(speed: number, distance: number, duration: number): (progress: number) => number {
  // The starting slope that matches the speed. Capped at 2.4: past 2.5
  // the curve would overshoot the section and come back.
  const startSlope = distance > 0 ? Math.min(2.4, Math.max(0, (speed * duration) / distance)) : 0;
  return (u: number) => {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    const u3 = u * u * u;
    const u4 = u3 * u;
    const u5 = u4 * u;
    return startSlope * (u - 6 * u3 + 8 * u4 - 3 * u5) + (10 * u3 - 15 * u4 + 6 * u5);
  };
}
