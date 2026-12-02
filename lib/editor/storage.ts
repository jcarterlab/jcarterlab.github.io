import type { EditorKind, EntryForm } from "./entry-file";

// What the editor keeps in this browser: the token, and unsaved work.
// localStorage can be unavailable (private windows, blocked storage), so
// every access is wrapped and failing quietly just means not remembered.

const TOKEN_KEY = "editor:token";

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Not remembered; nothing else to do.
  }
}

export const tokenStore = {
  get: () => read(TOKEN_KEY),
  set: (token: string) => write(TOKEN_KEY, token),
  clear: () => write(TOKEN_KEY, null),
};

// An unsaved draft, kept as you type so a closed tab loses nothing.
// baseSha is the file's sha when it was opened: if GitHub's copy has
// changed since, the draft is offered with a warning rather than
// silently restored over newer work.
export type LocalDraft = {
  form: EntryForm;
  body: string;
  baseSha: string | null;
  savedAt: number;
};

const draftKey = (kind: EditorKind, slug: string | null) => `editor:draft:${kind}:${slug ?? "new"}`;

export const draftStore = {
  get(kind: EditorKind, slug: string | null): LocalDraft | null {
    const raw = read(draftKey(kind, slug));
    if (!raw) return null;
    try {
      return JSON.parse(raw) as LocalDraft;
    } catch {
      return null;
    }
  },
  set(kind: EditorKind, slug: string | null, draft: LocalDraft) {
    write(draftKey(kind, slug), JSON.stringify(draft));
  },
  clear(kind: EditorKind, slug: string | null) {
    write(draftKey(kind, slug), null);
  },
};

// Signing out also forgets unsaved drafts, so nothing of the session is
// left behind on a computer that isn't mine.
export function forgetEverything() {
  tokenStore.clear();
  try {
    for (const key of Object.keys(window.localStorage)) {
      if (key.startsWith("editor:")) window.localStorage.removeItem(key);
    }
  } catch {
    // Nothing to forget.
  }
}
