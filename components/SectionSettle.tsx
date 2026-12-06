"use client";

import { useEffect } from "react";
import { motionEase } from "@/lib/motion";
import { carryOnEase, isNewScroll, isSecondScroll, stepTarget } from "@/lib/section-settle";

// On the home page, where each section fills one screen, the page moves
// section by section: one wheel click, trackpad swipe, arrow key, Page
// Down or Space glides straight to the next or previous section in one
// smooth movement. A second scroll the same way during the glide carries
// it on to the section after; anything else during it is ignored.
//
// Deciding once, at the start of the scroll, is what makes it one
// movement. Letting the browser scroll and then gliding on from where it
// slowed was tried first (CSS scroll snapping, then a script taking over
// as the scroll died away), but the browser never says when the reader
// has finished: a mouse wheel's clicks and a trackpad's momentum both
// slow and speed up again, so the page seemed to stop on a section and
// then set off again.
//
// Touch, dragging the scrollbar and find-in-page scroll normally, as does
// "Get in touch" (the browser's own smooth scroll to the bottom).
//
// Laptops and desktops at least 700px tall only: the same sizes at which
// the sections are one screen each (globals.css). Elsewhere the page
// scrolls normally.
const WHERE = "(min-width: 861px) and (min-height: 700px)";
const SECTIONS = [".hero", ".home-section.about-first", ".home-section.travel"];
// The glide's length: slow enough to follow, the site's own easing.
const GLIDE = 900;

// Distance from the top of the document, ignoring transforms (sections
// lift slightly as they first appear, which would shift the target).
function documentTop(element: HTMLElement): number {
  let top = 0;
  for (let node: HTMLElement | null = element; node; node = node.offsetParent as HTMLElement | null) {
    top += node.offsetTop;
  }
  return top;
}

// Each section's top just under the sticky header, and the very bottom
// of the page, where Contact and the footer show together (as "Get in
// touch" leaves them). Worked out each time, so a resize can't leave them
// stale.
function sectionPoints(): number[] {
  const header = document.querySelector<HTMLElement>("header.site")?.offsetHeight ?? 0;
  const bottom = document.documentElement.scrollHeight - window.innerHeight;
  const tops = SECTIONS.flatMap((selector) => {
    const element = document.querySelector<HTMLElement>(selector);
    return element ? [Math.min(bottom, Math.max(0, documentTop(element) - header))] : [];
  });
  return [...tops, bottom];
}

// Keys that type or press something where they are: left to do that.
function isTypingOrPressing(event: KeyboardEvent): boolean {
  const target = event.target as HTMLElement | null;
  if (!target) return false;
  if (target.isContentEditable || target.closest("input, textarea, select")) return true;
  // Space on a focused button or link presses it.
  return event.key === " " && target.closest("button, a, summary") !== null;
}

export default function SectionSettle() {
  useEffect(() => {
    const media = window.matchMedia(WHERE);
    let frame: number | undefined;
    let gliding = false;
    let lastWheelAt = -Infinity;
    let lastDelta = 0;
    // The glide under way, to carry it on to a further section.
    let glide = { from: 0, to: 0, start: 0, ease: motionEase };

    function isActive() {
      // A photo open in the lightbox has the page to itself.
      return media.matches && document.querySelector('[role="dialog"]') === null;
    }

    function glideTo(to: number, ease: (progress: number) => number = motionEase) {
      const from = window.scrollY;
      if (Math.abs(to - from) < 1) return;
      if (frame !== undefined) cancelAnimationFrame(frame);
      gliding = true;
      glide = { from, to, start: performance.now(), ease };
      const step = (now: number) => {
        const progress = Math.min(1, (now - glide.start) / GLIDE);
        // "instant": the page's smooth scrolling (for "Get in touch")
        // would otherwise ease every step of this one.
        window.scrollTo({ top: from + (to - from) * ease(progress), behavior: "instant" });
        if (progress < 1) frame = requestAnimationFrame(step);
        else gliding = false;
      };
      frame = requestAnimationFrame(step);
    }

    // The glide's speed right now, in px per ms, the way it's going.
    function glideSpeed(): number {
      const progress = Math.min(1, (performance.now() - glide.start) / GLIDE);
      const tiny = 0.001;
      const slope = (glide.ease(Math.min(1, progress + tiny)) - glide.ease(progress)) / tiny;
      return (slope * Math.abs(glide.to - glide.from)) / GLIDE;
    }

    function step(direction: number) {
      if (gliding) {
        // A second scroll the same way carries the glide on, without
        // slowing, to the section after the one it was heading for, so
        // moving several sections needn't wait for each glide to end.
        // The other way is ignored: turning round mid-glide would jolt.
        if (Math.sign(glide.to - glide.from) !== direction) return;
        const target = stepTarget(sectionPoints(), glide.to, direction);
        if (target === null) return;
        const speed = glideSpeed();
        glideTo(target, carryOnEase(speed, Math.abs(target - window.scrollY), GLIDE));
        return;
      }
      const target = stepTarget(sectionPoints(), window.scrollY, direction);
      if (target !== null) glideTo(target);
    }

    const onWheel = (event: WheelEvent) => {
      // Ctrl + wheel zooms; a sideways swipe isn't a scroll down the page.
      if (!isActive() || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      event.preventDefault();
      const now = performance.now();
      const sinceLast = now - lastWheelAt;
      const previousDelta = lastDelta;
      lastWheelAt = now;
      lastDelta = event.deltaY;
      if (event.deltaY === 0) return;
      // Only a new scroll moves the page on, not more of the one before
      // (a wheel's further clicks in one turn, a trackpad's momentum).
      const isNew = gliding
        ? isSecondScroll(event.deltaY, previousDelta, sinceLast)
        : isNewScroll(event.deltaY, sinceLast);
      if (isNew) step(Math.sign(event.deltaY));
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (!isActive() || event.altKey || event.ctrlKey || event.metaKey) return;
      if (isTypingOrPressing(event)) return;
      let direction = 0;
      if (event.key === "ArrowDown" || event.key === "PageDown") direction = 1;
      else if (event.key === "ArrowUp" || event.key === "PageUp") direction = -1;
      else if (event.key === " ") direction = event.shiftKey ? -1 : 1;
      else if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        if (gliding) return;
        const points = sectionPoints();
        glideTo(event.key === "Home" ? Math.min(...points) : Math.max(...points));
        return;
      }
      if (direction === 0) return;
      event.preventDefault();
      // A held key repeats: only a fresh press moves on.
      if (!event.repeat) step(direction);
    };

    // Not passive: it cancels the browser's own scrolling.
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return null;
}
