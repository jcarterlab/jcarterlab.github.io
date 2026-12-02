"use client";

import { useEffect, useState } from "react";
import { ACTIONS_URL, deployStateFor, type DeployState } from "@/lib/editor/github";

// After a save: "Rebuilding the site…", then "Live", by checking the
// deploy run for that commit every few seconds. A deploy usually takes
// one to two minutes; after ten, it stops checking and says so.
const CHECK_EVERY_MS = 6000;
const GIVE_UP_AFTER_MS = 10 * 60 * 1000;

export default function DeployStatus({ commitSha, pageUrl }: { commitSha: string; pageUrl: string }) {
  const [state, setState] = useState<DeployState | "unknown">("waiting");

  useEffect(() => {
    let stopped = false;
    const started = Date.now();
    let timer = 0;

    async function check() {
      try {
        const next = await deployStateFor(commitSha);
        if (stopped) return;
        setState(next);
        if (next === "live" || next === "failed") return;
      } catch {
        // A failed check (offline, rate limit) isn't a failed deploy:
        // keep trying quietly.
      }
      if (Date.now() - started > GIVE_UP_AFTER_MS) {
        if (!stopped) setState("unknown");
        return;
      }
      timer = window.setTimeout(check, CHECK_EVERY_MS);
    }
    check();
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [commitSha]);

  return (
    <p className={`deploy-status is-${state}`} role="status">
      {(state === "waiting" || state === "building") && <span className="shimmer">Saved. Rebuilding the site…</span>}
      {state === "live" && (
        <>
          Live.{" "}
          <a href={pageUrl} target="_blank" rel="noreferrer">
            View the page
          </a>
        </>
      )}
      {state === "failed" && (
        <>
          Saved, but the rebuild failed, so the site still shows the previous version.{" "}
          <a href={ACTIONS_URL} target="_blank" rel="noreferrer">
            See what went wrong
          </a>
        </>
      )}
      {state === "unknown" && (
        <>
          Saved. The rebuild is taking longer than usual.{" "}
          <a href={ACTIONS_URL} target="_blank" rel="noreferrer">
            Check on GitHub
          </a>
        </>
      )}
    </p>
  );
}
