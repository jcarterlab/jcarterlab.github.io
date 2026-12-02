"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Fades and lifts each .reveal element into place the first time it
// scrolls into view (the CSS is in globals.css). Once only: content
// that moves every time you scroll past it is distracting.
//
// Mounted once in the layout rather than wrapping each element, so the
// pages themselves stay server-rendered HTML with no client code.
export default function Reveal() {
  // The layout stays mounted as you move between pages, so look again
  // for new elements whenever the address changes.
  const pathname = usePathname();

  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>(".reveal:not(.is-visible)"));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      // A little before the element reaches the bottom of the window, so
      // it's already moving as it comes into sight.
      { rootMargin: "0px 0px -8% 0px" },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
