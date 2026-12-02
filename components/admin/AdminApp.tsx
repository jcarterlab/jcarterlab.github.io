"use client";

import { useCallback, useEffect, useState } from "react";
import SignIn from "./SignIn";
import ContentLists from "./ContentLists";
import EntryEditor from "./EntryEditor";
import { forgetEverything, tokenStore } from "@/lib/editor/storage";
import type { EditorKind } from "@/lib/editor/entry-file";

// Where the editor is, kept in the address after "#" so reloading or
// the back button keep your place:
//   (nothing)          the lists
//   #/new/blog         a new post (or #/new/work)
//   #/edit/blog/slug   an existing post
//   #/edit/about       the About page
type View =
  | { name: "lists" }
  | { name: "new"; kind: "work" | "blog" }
  | { name: "edit"; kind: EditorKind; slug: string | null };

function viewFromHash(hash: string): View {
  const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (parts[0] === "new" && (parts[1] === "work" || parts[1] === "blog")) return { name: "new", kind: parts[1] };
  if (parts[0] === "edit" && parts[1] === "about") return { name: "edit", kind: "about", slug: null };
  if (parts[0] === "edit" && (parts[1] === "work" || parts[1] === "blog") && parts[2]) {
    return { name: "edit", kind: parts[1], slug: decodeURIComponent(parts[2]) };
  }
  return { name: "lists" };
}

function hashFor(view: View): string {
  if (view.name === "new") return `#/new/${view.kind}`;
  if (view.name === "edit") return view.kind === "about" ? "#/edit/about" : `#/edit/${view.kind}/${view.slug}`;
  return "";
}

export default function AdminApp() {
  // undefined until the browser has been checked for a saved token, so
  // the sign-in form doesn't flash up for someone already signed in.
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [view, setView] = useState<View>({ name: "lists" });
  const [notice, setNotice] = useState<string | null>(null);
  const [signInNotice, setSignInNotice] = useState<string | undefined>();

  useEffect(() => {
    setToken(tokenStore.get());
    const sync = () => setView(viewFromHash(window.location.hash));
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const go = useCallback((next: View, message: string | null = null) => {
    setNotice(message);
    const hash = hashFor(next);
    if (window.location.hash !== hash) {
      // Assigning "" leaves a bare "#" behind; replace the whole address.
      window.history.pushState(null, "", hash || window.location.pathname);
    }
    setView(next);
    window.scrollTo(0, 0);
  }, []);

  const signedOut = useCallback((message: string) => {
    tokenStore.clear();
    setSignInNotice(message);
    setToken(null);
  }, []);

  function signOut() {
    forgetEverything();
    setSignInNotice(undefined);
    setToken(null);
    go({ name: "lists" });
  }

  if (token === undefined) return null;

  if (!token) {
    return (
      <div className="wrap admin">
        <SignIn
          notice={signInNotice}
          onSignedIn={(newToken) => {
            tokenStore.set(newToken);
            setSignInNotice(undefined);
            setToken(newToken);
          }}
        />
      </div>
    );
  }

  return (
    <div className="wrap admin">
      <div className="admin-bar">
        <p className="eyebrow about">Editor</p>
        <button type="button" className="link-button" onClick={signOut}>
          Sign out on this computer
        </button>
      </div>

      {view.name === "lists" && (
        <>
          <h1 className="admin-title">Your content</h1>
          <ContentLists
            token={token}
            notice={notice}
            onOpen={(kind, slug) => go({ name: "edit", kind, slug: slug ?? null })}
            onNew={(kind) => go({ name: "new", kind })}
            onSignedOut={signedOut}
          />
        </>
      )}

      {view.name !== "lists" && (
        <EntryEditor
          // A different file is a fresh editor, not the old one reused.
          key={hashFor(view)}
          token={token}
          kind={view.kind}
          slug={view.name === "edit" ? view.slug : null}
          onClose={(message) => go({ name: "lists" }, message ?? null)}
          onCreated={(slug) => {
            // The new file now exists: from here on it's edited, not new.
            window.history.replaceState(null, "", `#/edit/${view.kind}/${slug}`);
          }}
          onSignedOut={signedOut}
        />
      )}
    </div>
  );
}
