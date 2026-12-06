import { describe, expect, it } from "vitest";
import { cubicBezier, motionEase } from "@/lib/motion";
import { carryOnEase, isNewScroll, isSecondScroll, stepTarget } from "@/lib/section-settle";

// The home page's sections at 1366 × 768: the hero, "What I do", "My
// journey", and the bottom of the page (Contact and the footer).
const POINTS = [0, 699, 1398, 2185];

describe("stepTarget", () => {
  it("steps down to the next section", () => {
    expect(stepTarget(POINTS, 0, 1)).toBe(699);
    expect(stepTarget(POINTS, 699, 1)).toBe(1398);
    expect(stepTarget(POINTS, 1398, 1)).toBe(2185);
  });

  it("steps up to the previous section", () => {
    expect(stepTarget(POINTS, 2185, -1)).toBe(1398);
    expect(stepTarget(POINTS, 699, -1)).toBe(0);
  });

  it("counts a page a pixel off a section as on it", () => {
    expect(stepTarget(POINTS, 700, 1)).toBe(1398);
    expect(stepTarget(POINTS, 698, -1)).toBe(0);
  });

  it("goes to the nearer section that way from between two", () => {
    expect(stepTarget(POINTS, 1000, 1)).toBe(1398);
    expect(stepTarget(POINTS, 1000, -1)).toBe(699);
  });

  it("goes nowhere past the top or bottom", () => {
    expect(stepTarget(POINTS, 0, -1)).toBeNull();
    expect(stepTarget(POINTS, 2185, 1)).toBeNull();
  });

  it("accepts the points in any order", () => {
    expect(stepTarget([2185, 699, 0, 1398], 0, 1)).toBe(699);
  });
});

describe("isNewScroll", () => {
  it("starts a new scroll after a pause, however small", () => {
    expect(isNewScroll(3, 300)).toBe(true);
  });

  it("treats a mouse wheel's click as the reader going on", () => {
    expect(isNewScroll(100, 40)).toBe(true);
    expect(isNewScroll(-100, 40)).toBe(true);
  });

  it("ignores a trackpad's momentum dying away", () => {
    expect(isNewScroll(12, 16)).toBe(false);
    expect(isNewScroll(-4, 16)).toBe(false);
  });
});

describe("isSecondScroll", () => {
  it("counts a scroll after a pause as a second one", () => {
    expect(isSecondScroll(100, 100, 300)).toBe(true);
    expect(isSecondScroll(5, 3, 300)).toBe(true);
  });

  it("treats a wheel rolled through several clicks as one scroll", () => {
    expect(isSecondScroll(100, 100, 50)).toBe(false);
  });

  it("ignores a trackpad's momentum", () => {
    expect(isSecondScroll(12, 14, 16)).toBe(false);
  });

  it("counts a sudden full click over dying momentum as a second one", () => {
    expect(isSecondScroll(100, 6, 16)).toBe(true);
  });
});

describe("carryOnEase", () => {
  it("starts exactly as fast as the page was moving", () => {
    const ease = carryOnEase(1.2, 1000, 900);
    const tiny = 0.0001;
    expect((ease(tiny) * 1000) / (tiny * 900)).toBeCloseTo(1.2, 2);
  });

  it("arrives at rest and never overshoots", () => {
    for (const [speed, distance] of [[2, 900], [0.5, 1400], [3, 300], [0, 700]]) {
      const ease = carryOnEase(speed, distance, 900);
      let previous = 0;
      for (let u = 0; u <= 1.0001; u += 0.01) {
        const value = ease(u);
        expect(value).toBeLessThanOrEqual(1.0000001);
        expect(value).toBeGreaterThanOrEqual(previous - 1e-9);
        previous = value;
      }
      expect(ease(1)).toBe(1);
    }
  });
});

describe("cubicBezier", () => {
  it("starts at 0 and ends at 1", () => {
    expect(motionEase(0)).toBe(0);
    expect(motionEase(1)).toBe(1);
  });

  it("matches a straight line for a linear curve", () => {
    const linear = cubicBezier(0, 0, 1, 1);
    expect(linear(0.25)).toBeCloseTo(0.25, 4);
    expect(linear(0.7)).toBeCloseTo(0.7, 4);
  });

  it("eases in and out like the site's CSS transitions", () => {
    // cubic-bezier(0.4, 0, 0.2, 1): slow to start, ahead by the middle.
    expect(motionEase(0.1)).toBeLessThan(0.1);
    expect(motionEase(0.5)).toBeGreaterThan(0.5);
    expect(motionEase(0.5)).toBeCloseTo(0.774, 2);
  });

  it("only ever moves forward", () => {
    let previous = 0;
    for (let t = 0.05; t <= 1; t += 0.05) {
      const value = motionEase(t);
      expect(value).toBeGreaterThanOrEqual(previous);
      previous = value;
    }
  });
});
