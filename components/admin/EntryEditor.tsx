"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import RichEditor from "./RichEditor";
import Popup from "./Popup";
import DeployStatus from "./DeployStatus";
import SectionIcon from "@/components/SectionIcon";
import { useUnsavedChangesWarning } from "./useUnsavedChangesWarning";
import { GitHubError, commitChanges, fileShaAt, readFile, type FileChange } from "@/lib/editor/github";
import {
  emptyForm,
  parseEntryFile,
  pathFor,
  publicUrlFor,
  serializeEntryFile,
  slugify,
  validateForm,
  type EditorKind,
  type EntryForm,
} from "@/lib/editor/entry-file";
import {
  ACCEPTED_IMAGE_TYPES,
  editorSrcsToMarkdown,
  fileToBase64,
  imageProblem,
  markdownToEditorSrcs,
  mediaFileName,
  toEditorSrc,
} from "@/lib/editor/media";
import { htmlToMarkdown, richModeProblem } from "@/lib/editor/rich-text";
import { markdownToEditorHtml } from "@/lib/markdown";
import { draftStore } from "@/lib/editor/storage";
import { SITE } from "@/lib/site";

type SaveState = "idle" | "saving" | "saved" | "error";

// An image added while editing, held in the browser until Save commits
// it to public/media/ alongside the post.
type PendingImage = { file: File; blobUrl: string };

const LABELS: Record<EditorKind, { one: string; section: string }> = {
  work: { one: "case study", section: "Case studies" },
  blog: { one: "post", section: "Blog" },
  about: { one: "About page", section: "About" },
};

export default function EntryEditor({
  token,
  kind,
  slug: openedSlug,
  onClose,
  onCreated,
  onSignedOut,
}: {
  token: string;
  kind: EditorKind;
  slug: string | null; // null: a new entry (or the About page)
  onClose: (message?: string) => void;
  onCreated: (slug: string) => void;
  onSignedOut: (message: string) => void;
}) {
  const isAbout = kind === "about";
  const [isNew, setIsNew] = useState(!openedSlug && !isAbout);
  const [slug, setSlug] = useState(openedSlug ?? "");
  // Until the address is typed by hand, a new entry's address follows
  // its title.
  const [slugTouched, setSlugTouched] = useState(false);

  const [loading, setLoading] = useState(!isNew);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [form, setForm] = useState<EntryForm>(emptyForm);
  const [tagsText, setTagsText] = useState("");
  // The body as Markdown: the source of truth. The rich editor's HTML is
  // turned into Markdown as you type (see onRichChange).
  const [body, setBody] = useState("");
  const [initialHtml, setInitialHtml] = useState("");
  const [mode, setMode] = useState<"rich" | "markdown">("rich");
  const [richBlocked, setRichBlocked] = useState<string | null>(null);
  // The file's sha when opened (null: it doesn't exist yet), sent with
  // the save so it can't overwrite someone else's newer save.
  const baseSha = useRef<string | null>(null);
  const pending = useRef(new Map<string, PendingImage>());

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [conflict, setConflict] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [restoredAt, setRestoredAt] = useState<number | null>(null);
  const [deployed, setDeployed] = useState<{ sha: string; url: string } | null>(null);
  const [popup, setPopup] = useState<null | "delete" | "leave" | { file: File; resolve: (alt: string | null) => void }>(null);
  const [deleting, setDeleting] = useState(false);
  useUnsavedChangesWarning(dirty);

  const path = pathFor(kind, slug);

  // ---------- Opening ----------

  function show(text: string, sha: string | null) {
    const parsed = parseEntryFile(text);
    applyContent(parsed.form, parsed.body);
    baseSha.current = sha;
  }

  function applyContent(nextForm: EntryForm, nextBody: string) {
    setForm(nextForm);
    setTagsText(nextForm.tags.join(", "));
    setBody(nextBody);
    const problem = richModeProblem(nextBody);
    setRichBlocked(problem);
    setMode(problem ? "markdown" : "rich");
    setInitialHtml(htmlForEditor(nextBody));
  }

  // The body as the rich editor shows it: images already on GitHub from
  // there, images held for this save from the browser. (Swapped after
  // the HTML is made, as the safe-links step drops blob: addresses.)
  function htmlForEditor(markdown: string) {
    let html = markdownToEditorHtml(markdownForSave(markdown));
    for (const [mediaPath, image] of pending.current) html = html.split(`"${mediaPath}"`).join(`"${image.blobUrl}"`);
    return markdownToEditorSrcs(html);
  }

  async function load() {
    setLoading(true);
    setLoadError(null);
    try {
      const file = isNew ? null : await readFile(token, path);
      if (file) show(file.text, file.sha);
      else baseSha.current = null;

      // Unsaved work from last time is put back, with a note and a way
      // to throw it away.
      const draft = draftStore.get(kind, isNew ? null : slug);
      if (draft) {
        applyContent(draft.form, draft.body);
        setRestoredAt(draft.savedAt);
        setDirty(true);
        // Keep the sha the draft was based on: if GitHub's copy has
        // moved on since, saving says so instead of overwriting it.
        if (!isNew) baseSha.current = draft.baseSha;
      }
    } catch (cause) {
      if (cause instanceof GitHubError && cause.kind === "signed-out") return onSignedOut(cause.message);
      setLoadError(cause instanceof GitHubError ? cause.message : "Couldn't open this. Try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // Opening happens once per editor; a different file gets a new one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- Editing ----------

  function changed() {
    setDirty(true);
    if (saveState !== "saving") setSaveState("idle");
    setDeployed(null);
  }

  // A field's error goes as soon as it's edited.
  function clearError(field: string) {
    setErrors((current) => {
      if (!(field in current)) return current;
      const { [field]: _gone, ...rest } = current;
      return rest;
    });
  }

  function update<K extends keyof EntryForm>(field: K, value: EntryForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    clearError(field);
    if (field === "title" && isNew && !slugTouched) {
      setSlug(slugify(String(value)));
      clearError("slug");
    }
    changed();
  }

  const onRichChange = (html: string) => {
    setBody(htmlToMarkdown(html));
    clearError("body");
    changed();
  };

  // Keep unsaved work in this browser as you type (a moment after you
  // stop), so a closed tab or crash loses nothing.
  useEffect(() => {
    if (!dirty || loading) return;
    const timer = window.setTimeout(() => {
      draftStore.set(kind, isNew ? null : slug, {
        form: { ...form, tags: tagsFrom(tagsText) },
        body: markdownForSave(body),
        baseSha: baseSha.current,
        savedAt: Date.now(),
      });
    }, 600);
    return () => window.clearTimeout(timer);
  }, [dirty, loading, form, tagsText, body, kind, isNew, slug]);

  // ---------- Images ----------

  // Asks for alt text, then holds the image until Save. Returns what the
  // editor should show, or null if it was refused or cancelled.
  async function addImage(file: File): Promise<{ src: string; alt: string } | null> {
    const problem = imageProblem(file);
    if (problem) {
      setMessage(problem);
      setSaveState("error");
      return null;
    }
    const alt = await new Promise<string | null>((resolve) => setPopup({ file, resolve }));
    setPopup(null);
    if (alt === null) return null;

    const name = mediaFileName(slug || slugify(form.title), file.type);
    const blobUrl = URL.createObjectURL(file);
    pending.current.set(`/media/${name}`, { file, blobUrl });
    changed();
    return { src: blobUrl, alt };
  }

  async function chooseCover(file: File | undefined) {
    if (!file) return;
    const problem = imageProblem(file);
    if (problem) {
      setErrors((current) => ({ ...current, cover: problem }));
      return;
    }
    const name = mediaFileName(slug || slugify(form.title), file.type);
    pending.current.set(`/media/${name}`, { file, blobUrl: URL.createObjectURL(file) });
    update("cover", `/media/${name}`);
  }

  // Images held for this save are shown by temporary blob: addresses;
  // swap those for their /media/ addresses, and the GitHub addresses
  // used to show existing images back to /media/.
  function markdownForSave(markdown: string) {
    let result = editorSrcsToMarkdown(markdown);
    for (const [mediaPath, image] of pending.current) result = result.split(image.blobUrl).join(mediaPath);
    return result;
  }

  const coverPreview = useMemo(() => {
    if (!form.cover) return null;
    return pending.current.get(form.cover)?.blobUrl ?? toEditorSrc(form.cover);
  }, [form.cover]);

  // ---------- Saving ----------

  async function save() {
    const finalForm = { ...form, tags: tagsFrom(tagsText) };
    const problems = validateForm(kind, finalForm);
    if (isNew && !slug) problems.slug = "Give it an address";
    else if (isNew && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) problems.slug = "Lower case letters, numbers and hyphens only";
    if (!body.trim()) problems.body = "Write something first";
    setErrors(problems);
    if (Object.keys(problems).length) {
      setMessage("Fix the highlighted fields, then save again.");
      setSaveState("error");
      return;
    }

    setSaveState("saving");
    setMessage(null);
    setConflict(false);
    const markdown = markdownForSave(body);
    const text = serializeEntryFile(kind, finalForm, markdown);
    const filePath = pathFor(kind, slug);

    try {
      const changes: FileChange[] = [{ path: filePath, text }];
      // Only the held images still in use (an image added then deleted
      // isn't committed).
      for (const [mediaPath, image] of pending.current) {
        if (!markdown.includes(mediaPath) && finalForm.cover !== mediaPath) continue;
        changes.push({ path: `public${mediaPath}`, base64: await fileToBase64(image.file) });
      }

      const title = isAbout ? "About page" : finalForm.title;
      const commitSha = await commitChanges(token, {
        message: `content: ${isNew ? "Add" : "Update"} "${title}"`,
        changes,
        expected: { [filePath]: baseSha.current },
      });

      baseSha.current = await fileShaAt(token, filePath, commitSha);
      draftStore.clear(kind, isNew ? null : slug);
      pending.current.clear();
      setForm(finalForm);
      setBody(markdown);
      setDirty(false);
      setRestoredAt(null);
      setSaveState("saved");
      setDeployed({ sha: commitSha, url: SITE.url + publicUrlFor(kind, slug) });
      if (isNew) {
        setIsNew(false);
        onCreated(slug);
      }
      // "Saved" with a tick for a moment, then back to plain "Save".
      window.setTimeout(() => setSaveState((state) => (state === "saved" ? "idle" : state)), 2500);
    } catch (cause) {
      if (cause instanceof GitHubError && cause.kind === "signed-out") {
        setSaveState("error");
        setMessage(`Couldn't save: ${lower(cause.message)} Your changes are kept in this browser.`);
        return;
      }
      setSaveState("error");
      if (cause instanceof GitHubError && cause.kind === "conflict") {
        setConflict(true);
        setMessage(
          isNew
            ? `Couldn't save: there's already a ${LABELS[kind].one} at that address. Choose another.`
            : "Couldn't save: this was changed on GitHub since you opened it. Your changes are kept in this browser.",
        );
        if (isNew) setErrors({ slug: "Already taken" });
        return;
      }
      setMessage(cause instanceof GitHubError ? `Couldn't save: ${lower(cause.message)}` : "Couldn't save. Try again.");
    }
  }

  // Throws away the local changes and opens GitHub's latest copy.
  async function reloadLatest() {
    draftStore.clear(kind, isNew ? null : slug);
    pending.current.clear();
    setDirty(false);
    setConflict(false);
    setMessage(null);
    setSaveState("idle");
    setRestoredAt(null);
    setInitialHtml("");
    await load();
  }

  function discardRestored() {
    draftStore.clear(kind, isNew ? null : slug);
    if (isNew) {
      applyContent(emptyForm(), "");
      setSlug("");
      setDirty(false);
      setRestoredAt(null);
      return;
    }
    reloadLatest();
  }

  async function remove() {
    setDeleting(true);
    try {
      const commitSha = await commitChanges(token, {
        message: `content: Delete "${form.title}"`,
        changes: [{ path, delete: true }],
        expected: { [path]: baseSha.current },
      });
      void commitSha;
      draftStore.clear(kind, slug);
      setDirty(false);
      onClose(`Deleted “${form.title}”. It'll disappear from the site in a minute or two.`);
    } catch (cause) {
      setPopup(null);
      setSaveState("error");
      setMessage(
        cause instanceof GitHubError && cause.kind === "conflict"
          ? "Couldn't delete: this was changed on GitHub since you opened it. Reload it first."
          : cause instanceof GitHubError
            ? `Couldn't delete: ${lower(cause.message)}`
            : "Couldn't delete. Try again.",
      );
    } finally {
      setDeleting(false);
    }
  }

  function leave() {
    if (dirty) setPopup("leave");
    else onClose();
  }

  // ---------- Rendering ----------

  if (loading) return <p className="empty shimmer">Opening…</p>;
  if (loadError) {
    return (
      <div>
        <p className="field-error" role="alert">
          {loadError}
        </p>
        <button type="button" className="button quiet small" onClick={() => onClose()}>
          Back to your content
        </button>
      </div>
    );
  }

  const heading = isAbout ? "About page" : isNew ? `New ${LABELS[kind].one}` : form.title || `Untitled ${LABELS[kind].one}`;

  return (
    <div className="entry-editor">
      <nav aria-label="Breadcrumb">
        <ol className="breadcrumb">
          <li>
            <button type="button" className="link-button" onClick={leave}>
              Your content
            </button>
          </li>
          <li style={{ display: "contents" }}>
            <SectionIcon name="chevron" />
            <span aria-current="page">{heading}</span>
          </li>
        </ol>
      </nav>
      <h1 className="admin-title">{heading}</h1>

      {restoredAt && (
        <p className="admin-notice" role="status">
          Put back your unsaved changes from {new Date(restoredAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}.{" "}
          <button type="button" className="link-button" onClick={discardRestored}>
            Discard them
          </button>
        </p>
      )}

      <form
        className="editor-form"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
        noValidate
      >
        {!isAbout && (
          <div className="card editor-fields">
            <Field label="Title" error={errors.title}>
              <input type="text" value={form.title} onChange={(e) => update("title", e.target.value)} />
            </Field>

            <Field
              label="Summary"
              help="One or two sentences, shown on cards and in search results."
              error={errors.summary}
            >
              <textarea rows={2} value={form.summary} onChange={(e) => update("summary", e.target.value)} />
            </Field>

            <div className="field-row">
              <Field label="Published" error={errors.date}>
                <input type="date" value={form.date} onChange={(e) => update("date", e.target.value)} />
              </Field>
              {!isNew && (
                <Field label="Last updated" help="Optional." error={errors.updated}>
                  <input type="date" value={form.updated} onChange={(e) => update("updated", e.target.value)} />
                </Field>
              )}
              <Field label="Tags" help="Separated by commas." error={errors.tags}>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => {
                    setTagsText(e.target.value);
                    changed();
                  }}
                  placeholder="rag, evals"
                />
              </Field>
            </div>

            <Field
              label="Address"
              help={isNew ? `${SITE.url.replace(/^https?:\/\//, "")}/${kind}/${slug || "…"}/` : "Fixed once saved."}
              error={errors.slug}
            >
              <input
                type="text"
                value={slug}
                readOnly={!isNew}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"));
                  clearError("slug");
                  changed();
                }}
              />
            </Field>

            <Field
              label="Cover image"
              help={kind === "work" ? "Shown beside the card's text and at the top of the page." : "Shown beside the card's text."}
              error={errors.cover}
            >
              <div className="cover-picker">
                {coverPreview && <img src={coverPreview} alt="" />}
                <label className="button quiet small">
                  {form.cover ? "Change" : "Choose an image"}
                  <input type="file" accept={ACCEPTED_IMAGE_TYPES} hidden onChange={(e) => chooseCover(e.target.files?.[0])} />
                </label>
                {form.cover && (
                  <button type="button" className="button quiet small" onClick={() => update("cover", "")}>
                    Remove
                  </button>
                )}
              </div>
            </Field>

            {kind === "work" && (
              <details className="editor-more" open={Boolean(form.client || form.role || form.figure)}>
                <summary>Case study details</summary>
                <div className="field-row">
                  <Field label="Client" help="Or “My own business”." error={errors.client}>
                    <input type="text" value={form.client} onChange={(e) => update("client", e.target.value)} />
                  </Field>
                  <Field label="Role" error={errors.role}>
                    <input type="text" value={form.role} onChange={(e) => update("role", e.target.value)} />
                  </Field>
                  <Field label="Year" error={errors.year}>
                    <input type="text" inputMode="numeric" value={form.year} onChange={(e) => update("year", e.target.value)} />
                  </Field>
                </div>
                <Field label="Outcome" help="One line, shown on the card if there's no figure." error={errors.outcome}>
                  <input type="text" value={form.outcome} onChange={(e) => update("outcome", e.target.value)} />
                </Field>
                <div className="field-row">
                  <Field label="Figure" help="A big number for the card, e.g. 80–90%." error={errors.figure}>
                    <input type="text" value={form.figure} onChange={(e) => update("figure", e.target.value)} maxLength={12} />
                  </Field>
                  <Field label="What the figure means" help="e.g. lower LLM costs." error={errors.figureLabel}>
                    <input
                      type="text"
                      value={form.figureLabel}
                      onChange={(e) => update("figureLabel", e.target.value)}
                      maxLength={40}
                    />
                  </Field>
                </div>
              </details>
            )}

            <label className="check">
              <input type="checkbox" checked={form.draft} onChange={(e) => update("draft", e.target.checked)} />
              <span>
                Draft <span className="field-help">(not on the public site until you untick this)</span>
              </span>
            </label>
          </div>
        )}

        {isAbout && (
          <div className="card editor-fields">
            <Field label="Description for search results" help="One sentence about you." error={errors.summary}>
              <textarea rows={2} value={form.summary} onChange={(e) => update("summary", e.target.value)} />
            </Field>
          </div>
        )}

        <div className="editor-body-head">
          <span className="field-label" id="body-label">
            {isAbout ? "About text" : "Body"}
          </span>
          <div className="mode-switch" role="group" aria-label="Editing mode">
            <button
              type="button"
              aria-pressed={mode === "rich"}
              disabled={Boolean(richBlocked)}
              title={richBlocked ? `Markdown only: ${richBlocked}` : undefined}
              onClick={() => {
                // The rich editor starts from the Markdown as it is now.
                setInitialHtml(htmlForEditor(body));
                setMode("rich");
              }}
            >
              Rich text
            </button>
            <button type="button" aria-pressed={mode === "markdown"} onClick={() => setMode("markdown")}>
              Markdown
            </button>
          </div>
        </div>
        {richBlocked && (
          <p className="field-help">
            This opens as Markdown because {richBlocked}, which the rich text editor would lose.
          </p>
        )}
        {errors.body && <p className="field-error">{errors.body}</p>}

        {mode === "rich" ? (
          <RichEditor key={initialHtml} initialHtml={initialHtml} onChange={onRichChange} onImage={addImage} />
        ) : (
          <textarea
            className="markdown-area"
            aria-labelledby="body-label"
            value={markdownForSave(body)}
            onChange={(e) => {
              setBody(e.target.value);
              setRichBlocked(richModeProblem(e.target.value));
              clearError("body");
              changed();
            }}
            spellCheck
          />
        )}

        <div className="save-bar">
          <div className="save-bar-status" aria-live="polite">
            {message && <span className={saveState === "error" ? "save-error" : undefined}>{message}</span>}
            {conflict && !isNew && (
              <button type="button" className="link-button" onClick={reloadLatest}>
                Reload the latest version (loses your changes)
              </button>
            )}
            {!message && deployed && <DeployStatus commitSha={deployed.sha} pageUrl={deployed.url} />}
          </div>
          <div className="save-bar-actions">
            {!isNew && !isAbout && (
              <button type="button" className="button quiet small danger-quiet" onClick={() => setPopup("delete")}>
                Delete
              </button>
            )}
            <button type="button" className="button quiet" onClick={leave}>
              {dirty ? "Cancel" : "Close"}
            </button>
            <button
              type="submit"
              className={`button primary${saveState === "saving" ? " shimmer" : ""}${saveState === "saved" ? " is-saved" : ""}`}
              disabled={saveState === "saving"}
            >
              {saveState === "saving" ? "Saving…" : saveState === "saved" ? "✓ Saved" : "Save"}
            </button>
          </div>
        </div>
      </form>

      {popup === "delete" && (
        <Popup
          title={`Delete this ${LABELS[kind].one}?`}
          confirmLabel="Delete"
          destructive
          busy={deleting}
          onConfirm={remove}
          onCancel={() => setPopup(null)}
        >
          <p>
            “{form.title}” will be removed from the site. Its history stays on GitHub, so it can be brought back
            from there.
          </p>
        </Popup>
      )}

      {popup === "leave" && (
        <Popup
          title="Discard your changes?"
          confirmLabel="Discard"
          cancelLabel="Keep editing"
          destructive
          onConfirm={() => {
            draftStore.clear(kind, isNew ? null : slug);
            setDirty(false);
            onClose();
          }}
          onCancel={() => setPopup(null)}
        >
          <p>You have changes that haven’t been saved.</p>
        </Popup>
      )}

      {popup && typeof popup === "object" && <AltTextPopup file={popup.file} onDone={popup.resolve} />}
    </div>
  );
}

function AltTextPopup({ file, onDone }: { file: File; onDone: (alt: string | null) => void }) {
  const [alt, setAlt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const preview = useMemo(() => URL.createObjectURL(file), [file]);
  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);

  return (
    <Popup
      title="Describe this image"
      confirmLabel="Add image"
      onConfirm={() => {
        if (!alt.trim()) {
          setError("Add a short description first");
          return;
        }
        onDone(alt.trim());
      }}
      onCancel={() => onDone(null)}
    >
      <img className="alt-preview" src={preview} alt="" />
      <label className="field">
        <span className="field-label">Alt text</span>
        <input
          type="text"
          value={alt}
          onChange={(e) => {
            setAlt(e.target.value);
            setError(null);
          }}
          placeholder="A chart of pass rates by subject"
          aria-invalid={Boolean(error)}
        />
      </label>
      {error ? (
        <p className="field-error">{error}</p>
      ) : (
        <p className="field-help">What the image shows, for people who can’t see it.</p>
      )}
    </Popup>
  );
}

function Field({ label, help, error, children }: { label: string; help?: string; error?: string; children: React.ReactNode }) {
  return (
    <label className={`field${error ? " has-error" : ""}`}>
      <span className="field-label">{label}</span>
      {children}
      {error ? <span className="field-error">{error}</span> : help && <span className="field-help">{help}</span>}
    </label>
  );
}

function tagsFrom(text: string): string[] {
  const tags = text
    .split(",")
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);
  return [...new Set(tags)];
}

function lower(sentence: string) {
  return sentence.charAt(0).toLowerCase() + sentence.slice(1);
}
