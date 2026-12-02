import { REPO } from "@/lib/site";

// Images added in the editor. They're held in the browser until Save,
// then committed to public/media/ in the same commit as the post, and
// referenced in the Markdown as /media/<file>.

// SVG is left out on purpose: an SVG opened directly runs its own
// scripts on this site's address, where the editor keeps its token.
const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

export const ACCEPTED_IMAGE_TYPES = Object.keys(TYPES).join(",");

// Large photos straight off a phone slow the site down; 5 MB is well
// above a sensibly sized web image and under GitHub's comfortable limit.
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function imageProblem(file: { type: string; size: number }): string | null {
  if (!TYPES[file.type]) return "That isn't an image the site can use. Use a JPG, PNG, WebP, GIF or AVIF.";
  if (file.size > MAX_IMAGE_BYTES) return "That image is over 5 MB. Make it smaller first (around 2000px wide is plenty).";
  return null;
}

// A safe, unique name: the post's slug, a short random part, and the
// right extension, e.g. newsmonitor-k3f9x2.jpg. Never the original file
// name, which could clash or contain anything.
export function mediaFileName(slug: string, type: string, random: string = randomPart()): string {
  const base = slug || "image";
  return `${base}-${random}.${TYPES[type] ?? "img"}`;
}

function randomPart() {
  return Math.random().toString(36).slice(2, 8).padEnd(6, "0");
}

// While editing, /media/x.jpg isn't on this computer's copy of the site
// (and a new one isn't deployed yet), so the editor shows it from the
// repository on GitHub instead. Saving turns it back into /media/x.jpg.
const RAW = `https://raw.githubusercontent.com/${REPO.owner}/${REPO.name}/${REPO.branch}/public/media/`;

export function toEditorSrc(src: string): string {
  return src.startsWith("/media/") ? RAW + src.slice("/media/".length) : src;
}

// Every /media/ address in a Markdown body or HTML, both ways.
export function markdownToEditorSrcs(text: string): string {
  return text.replace(/(["(])\/media\//g, `$1${RAW}`);
}

export function editorSrcsToMarkdown(text: string): string {
  return text.split(RAW).join("/media/");
}

export function fileToBase64(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
