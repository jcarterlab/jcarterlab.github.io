import { Document, isSeq, parse } from "yaml";
import { blogSchema, workSchema } from "@/lib/content/schema";

// Turns a Markdown file into the editor's form and back. The build reads
// the same files with gray-matter; this uses the `yaml` package because
// it runs in the browser without Node's Buffer. Both are checked by the
// one schema (lib/content/schema.ts), so the editor refuses anything the
// build would.

export type EditorKind = "work" | "blog" | "about";

// Every field as the form holds it: strings for text inputs (empty means
// "not set"), so the form never has to juggle undefined.
export type EntryForm = {
  title: string;
  date: string;
  summary: string;
  tags: string[];
  draft: boolean;
  updated: string;
  cover: string;
  // Case studies only.
  // Not in the form yet: kept so a save doesn't drop it.
  pageImage: string;
  client: string;
  role: string;
  year: string;
  outcome: string;
  figure: string;
  figureLabel: string;
};

export function today(): string {
  // The local date, not UTC: writing at 00:30 in London is today here.
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function emptyForm(): EntryForm {
  return {
    title: "",
    date: today(),
    summary: "",
    tags: [],
    // New writing starts as a draft, so a half-finished save never goes
    // public by accident; publishing is a deliberate untick.
    draft: true,
    updated: "",
    pageImage: "",
    client: "",
    role: "",
    year: "",
    cover: "",
    outcome: "",
    figure: "",
    figureLabel: "",
  };
}

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

export function splitFile(text: string): { data: Record<string, unknown>; body: string } {
  const match = FRONTMATTER.exec(text);
  if (!match) return { data: {}, body: text.trim() };
  const data = parse(match[1]) ?? {};
  return { data: typeof data === "object" ? (data as Record<string, unknown>) : {}, body: text.slice(match[0].length).trim() };
}

function asText(value: unknown): string {
  if (value === undefined || value === null) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value);
}

export function parseEntryFile(text: string): { form: EntryForm; body: string } {
  const { data, body } = splitFile(text);
  const form = emptyForm();
  return {
    body,
    form: {
      ...form,
      title: asText(data.title),
      date: asText(data.date) || form.date,
      summary: asText(data.summary),
      tags: Array.isArray(data.tags) ? data.tags.map(asText).filter(Boolean) : [],
      draft: data.draft === true,
      updated: asText(data.updated),
      pageImage: asText(data.pageImage),
      client: asText(data.client),
      role: asText(data.role),
      year: asText(data.year),
      cover: asText(data.cover),
      outcome: asText(data.outcome),
      figure: asText(data.figure),
      figureLabel: asText(data.figureLabel),
    },
  };
}

// The frontmatter as an object in a fixed, readable order, leaving out
// optional fields that are empty (so files stay tidy and diffs small).
export function frontmatterFor(kind: EditorKind, form: EntryForm): Record<string, unknown> {
  if (kind === "about") return form.summary.trim() ? { summary: form.summary.trim() } : {};

  const data: Record<string, unknown> = {
    title: form.title.trim(),
    date: form.date,
    summary: form.summary.trim(),
    tags: form.tags,
    draft: form.draft,
  };
  if (form.updated) data.updated = form.updated;
  if (form.cover.trim()) data.cover = form.cover.trim();
  if (kind === "work") {
    if (form.pageImage.trim()) data.pageImage = form.pageImage.trim();
    if (form.client.trim()) data.client = form.client.trim();
    if (form.role.trim()) data.role = form.role.trim();
    if (form.year.trim()) data.year = Number(form.year);
    if (form.outcome.trim()) data.outcome = form.outcome.trim();
    if (form.figure.trim()) data.figure = form.figure.trim();
    if (form.figureLabel.trim()) data.figureLabel = form.figureLabel.trim();
  }
  return data;
}

export function serializeEntryFile(kind: EditorKind, form: EntryForm, body: string): string {
  const data = frontmatterFor(kind, form);
  if (!Object.keys(data).length) return `${body.trim()}\n`;

  const doc = new Document(data);
  // Tags on one line, as written by hand: tags: [rag, evals]
  const tags = doc.get("tags", true);
  if (isSeq(tags)) tags.flow = true;
  const yaml = doc.toString({ lineWidth: 0, flowCollectionPadding: false });
  return `---\n${yaml.trimEnd()}\n---\n\n${body.trim()}\n`;
}

// The problems the build would refuse, as { field: message } for the
// form to show beside each field. Empty when it's fine to save.
export function validateForm(kind: EditorKind, form: EntryForm): Record<string, string> {
  if (kind === "about") return {};
  const schema = kind === "work" ? workSchema : blogSchema;
  const result = schema.safeParse(frontmatterFor(kind, form));
  if (result.success) return {};

  const problems: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0] ?? "title");
    if (problems[field]) continue;
    problems[field] = issue.code === "too_small" || /required/i.test(issue.message) ? "Can't be empty" : sentence(issue.message);
  }
  if (kind === "work" && form.year.trim() && !/^\d{4}$/.test(form.year.trim())) problems.year = "Write the year as four digits";
  return problems;
}

function sentence(message: string) {
  return message.charAt(0).toUpperCase() + message.slice(1);
}

// A file name from a title: "Do 'expert' personas help?" → do-expert-personas-help.
export function slugify(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // é → e
    .toLowerCase()
    .replace(/['’"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
}

export function pathFor(kind: EditorKind, slug: string): string {
  return kind === "about" ? "content/about.md" : `content/${kind}/${slug}.md`;
}

export function publicUrlFor(kind: EditorKind, slug: string): string {
  return kind === "about" ? "/" : `/${kind}/${slug}/`;
}
