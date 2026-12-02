"use client";

import { useState } from "react";
import { GitHubError, checkToken } from "@/lib/editor/github";
import { REPO } from "@/lib/site";

// Sign-in: paste a fine-grained GitHub token once, checked with one call
// and then remembered in this browser only.
export default function SignIn({ onSignedIn, notice }: { onSignedIn: (token: string) => void; notice?: string }) {
  const [token, setToken] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(notice ?? null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = token.trim();
    if (!trimmed) {
      setError("Paste your token first.");
      return;
    }
    setChecking(true);
    setError(null);
    try {
      await checkToken(trimmed);
      onSignedIn(trimmed);
    } catch (cause) {
      setError(cause instanceof GitHubError ? cause.message : "Couldn't check the token. Try again.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="admin-narrow">
      <header className="page-head">
        <h1>Editor</h1>
        <p className="lead">Sign in with a GitHub token to write and edit case studies and posts.</p>
      </header>

      <form className="card admin-signin" onSubmit={submit} noValidate>
        <label className="field">
          <span className="field-label">GitHub token</span>
          <input
            type="password"
            autoComplete="off"
            spellCheck={false}
            value={token}
            onChange={(event) => {
              setToken(event.target.value);
              setError(null);
            }}
            placeholder="github_pat_…"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "signin-error" : undefined}
          />
        </label>
        {error && (
          <p className="field-error" id="signin-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="button primary" disabled={checking}>
          {checking ? "Checking…" : "Sign in"}
        </button>
        <p className="field-help">
          Kept in this browser only. Sign in only on your own computers.
        </p>
      </form>

      <details className="admin-help">
        <summary>How to make a token</summary>
        <ol>
          <li>
            Open{" "}
            <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer">
              GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token
            </a>
            .
          </li>
          <li>Name it something like “Website editor” and pick an expiry (90 days is a good balance).</li>
          <li>
            Under <strong>Repository access</strong>, choose <strong>Only select repositories</strong> and pick{" "}
            <code>
              {REPO.owner}/{REPO.name}
            </code>
            .
          </li>
          <li>
            Under <strong>Permissions → Repository permissions</strong>, set <strong>Contents</strong> to{" "}
            <strong>Read and write</strong>. Leave everything else as it is.
          </li>
          <li>Generate it, copy it (it starts with <code>github_pat_</code>) and paste it above.</li>
        </ol>
        <p>When it expires, make a new one the same way and sign in again.</p>
      </details>
    </div>
  );
}
