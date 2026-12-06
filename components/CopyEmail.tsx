"use client";

import { useEffect, useState } from "react";
import SectionIcon from "@/components/SectionIcon";

// Copies my email address. "Get in touch" and the address itself open a
// mail app, which does nothing on a computer without one set up (common
// with webmail), so one click puts the address on the clipboard instead.
// An icon in the corner of the email card, in brick like the card's top
// edge: a word button took too much of a card a third of the row wide,
// leaving the address too little room. It turns into a green tick for a
// moment once copied, like the editor's Save.
export default function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch (error) {
      // Clipboard access can be refused (an old browser, a page without
      // focus); the address is still there to select by hand.
      console.error("Couldn't copy the email address", error);
      setState("failed");
    }
  }

  const status = state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy: select the address instead" : "";

  return (
    <button
      type="button"
      className={`copy-email${state === "copied" ? " is-copied" : ""}`}
      onClick={copy}
      title={status || "Copy my email address"}
      aria-label={`Copy my email address, ${email}`}
    >
      <SectionIcon name={state === "copied" ? "tick" : "copy"} />
      {/* Read out by screen readers, since the icon change is silent. */}
      <span className="visually-hidden" aria-live="polite">
        {status}
      </span>
    </button>
  );
}
