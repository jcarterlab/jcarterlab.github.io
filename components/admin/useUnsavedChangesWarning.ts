"use client";

import { useEffect } from "react";

// Asks before closing the tab or reloading while there are unsaved
// changes. (Leaving within the editor, by Cancel, asks with its own
// pop-up.) Browsers show their own wording; they ignore any we give.
export function useUnsavedChangesWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);
}
