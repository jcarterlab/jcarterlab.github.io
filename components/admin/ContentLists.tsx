"use client";

import { useEffect, useState } from "react";
import { GitHubError, listFiles, readFile } from "@/lib/editor/github";
import { parseEntryFile } from "@/lib/editor/entry-file";
import { formatDate, sortNewestFirst } from "@/lib/content/entries";
import SectionIcon from "@/components/SectionIcon";

type Row = { slug: string; title: string; date: string; draft: boolean };

// Every case study and post as committed on GitHub (not as last
// deployed), drafts included, newest first.
async function loadSection(token: string, section: "work" | "blog"): Promise<Row[]> {
  const files = (await listFiles(token, `content/${section}`)).filter((file) => file.name.endsWith(".md"));
  const rows = await Promise.all(
    files.map(async (file) => {
      const { text } = await readFile(token, file.path);
      const { form } = parseEntryFile(text);
      return { slug: file.name.replace(/\.md$/, ""), title: form.title || file.name, date: form.date, draft: form.draft };
    }),
  );
  return sortNewestFirst(rows);
}

export default function ContentLists({
  token,
  notice,
  onOpen,
  onNew,
  onSignedOut,
}: {
  token: string;
  notice?: string | null;
  onOpen: (kind: "work" | "blog" | "about", slug?: string) => void;
  onNew: (kind: "work" | "blog") => void;
  onSignedOut: (message: string) => void;
}) {
  const [rows, setRows] = useState<{ work: Row[]; blog: Row[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([loadSection(token, "work"), loadSection(token, "blog")])
      .then(([work, blog]) => !cancelled && setRows({ work, blog }))
      .catch((cause) => {
        if (cancelled) return;
        if (cause instanceof GitHubError && cause.kind === "signed-out") return onSignedOut(cause.message);
        setError(cause instanceof GitHubError ? cause.message : "Couldn't load your content. Try again.");
      });
    return () => {
      cancelled = true;
    };
  }, [token, onSignedOut]);

  return (
    <>
      {notice && (
        <p className="admin-notice" role="status">
          {notice}
        </p>
      )}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}

      <div className="admin-sections">
        {(["work", "blog"] as const).map((section) => (
          <section key={section} className="card admin-list-card" aria-labelledby={`list-${section}`}>
            <div className="card-head">
              <SectionIcon name={section} className={`tint-${section}`} />
              <h2 id={`list-${section}`}>{section === "work" ? "Case studies" : "Blog posts"}</h2>
              <button type="button" className="button primary small" onClick={() => onNew(section)}>
                New {section === "work" ? "case study" : "post"}
              </button>
            </div>
            {!rows && !error && <p className="empty shimmer">Loading…</p>}
            {rows && rows[section].length === 0 && (
              <p className="empty">
                Nothing here yet. Use “New {section === "work" ? "case study" : "post"}” to write the first one.
              </p>
            )}
            {rows && rows[section].length > 0 && (
              <ul className="admin-rows">
                {rows[section].map((row) => (
                  <li key={row.slug}>
                    <button type="button" className="admin-row" onClick={() => onOpen(section, row.slug)}>
                      <span className="admin-row-title">{row.title}</span>
                      <span className="admin-row-meta">
                        {row.draft ? <span className="draft-chip">Draft</span> : "Published"}
                        {" · "}
                        {/^\d{4}-\d{2}-\d{2}$/.test(row.date) ? formatDate(row.date) : row.date}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <section className="card admin-list-card" aria-labelledby="list-about">
          <div className="card-head">
            <SectionIcon name="about" className="tint-about" />
            <h2 id="list-about">About page</h2>
            <button type="button" className="button quiet small" onClick={() => onOpen("about")}>
              Edit
            </button>
          </div>
          <p className="empty">The text on the home page, under the introduction.</p>
        </section>
      </div>
    </>
  );
}
