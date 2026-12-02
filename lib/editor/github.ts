import { REPO } from "@/lib/site";

// Everything the editor at /admin asks of GitHub. The site has no server,
// so the browser talks to the GitHub REST API directly, using a
// fine-grained token that can only read and write this repository's
// contents. GitHub enforces that: anyone can load /admin, but nothing
// can be saved without the token.

const API = "https://api.github.com";
const REPO_PATH = `/repos/${REPO.owner}/${REPO.name}`;

export type GitHubErrorKind =
  | "signed-out" // token missing, wrong or expired
  | "forbidden" // token can't do this (e.g. read-only)
  | "not-found"
  | "conflict" // the file changed on GitHub since it was opened
  | "rate-limit"
  | "network"
  | "other";

// Errors carry a plain sentence to show, never GitHub's own text; the
// original details go to the console for debugging.
export class GitHubError extends Error {
  constructor(
    public kind: GitHubErrorKind,
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = "GitHubError";
  }
}

const MESSAGES: Record<GitHubErrorKind, string> = {
  "signed-out": "Your sign-in has expired or the token isn't right. Paste a new token.",
  forbidden: "Your token isn't allowed to do that. It needs “Contents: Read and write” on this repository.",
  "not-found": "That file isn't on GitHub any more. It may have been deleted.",
  conflict: "This was changed on GitHub since you opened it.",
  "rate-limit": "GitHub has asked us to slow down. Wait a minute and try again.",
  network: "Couldn't reach GitHub. Check your connection and try again.",
  other: "Something went wrong talking to GitHub. Try again in a moment.",
};

function errorFor(kind: GitHubErrorKind, status?: number) {
  return new GitHubError(kind, MESSAGES[kind], status);
}

async function kindOf(response: Response): Promise<GitHubErrorKind> {
  if (response.status === 401) return "signed-out";
  if (response.status === 404) return "not-found";
  if (response.status === 409) return "conflict";
  if (response.status === 403 || response.status === 429) {
    // GitHub uses 403 for both "not allowed" and "too many requests".
    if (response.headers.get("x-ratelimit-remaining") === "0" || response.status === 429) return "rate-limit";
    return "forbidden";
  }
  return "other";
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  // Leave the token off: for public endpoints whose fine-grained
  // permission the token doesn't have (Actions runs).
  anonymous?: boolean;
};

async function request<T>(token: string, path: string, options: RequestOptions = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API}${path}`, {
      method: options.method ?? "GET",
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        ...(options.anonymous ? {} : { Authorization: `Bearer ${token}` }),
        ...(options.body ? { "Content-Type": "application/json" } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      // Always ask GitHub: a cached answer could hide a newer save and
      // lead to overwriting it.
      cache: "no-store",
    });
  } catch (cause) {
    console.error("GitHub request failed", path, cause);
    throw errorFor("network");
  }

  if (!response.ok) {
    const kind = await kindOf(response);
    console.error("GitHub said no", options.method ?? "GET", path, response.status, await response.text().catch(() => ""));
    throw errorFor(kind, response.status);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

// ---------- Text out of base64 (GitHub's file encoding) ----------

export function decodeBase64Utf8(base64: string): string {
  const binary = atob(base64.replace(/\s/g, ""));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

// ---------- Signing in ----------

// One call to check a pasted token: can it see this repository? Whether
// it can also write is only known on the first save, which says so
// plainly if not.
export async function checkToken(token: string): Promise<void> {
  await request(token, REPO_PATH);
}

// ---------- Reading ----------

export type RepoFile = { path: string; name: string; sha: string };

export async function listFiles(token: string, dir: string): Promise<RepoFile[]> {
  try {
    const items = await request<{ type: string; path: string; name: string; sha: string }[]>(
      token,
      `${REPO_PATH}/contents/${dir}?ref=${REPO.branch}`,
    );
    return items.filter((item) => item.type === "file").map(({ path, name, sha }) => ({ path, name, sha }));
  } catch (error) {
    // No folder yet just means nothing has been written there.
    if (error instanceof GitHubError && error.kind === "not-found") return [];
    throw error;
  }
}

export async function readFile(token: string, path: string, ref: string = REPO.branch): Promise<{ text: string; sha: string }> {
  const file = await request<{ content: string; sha: string }>(token, `${REPO_PATH}/contents/${path}?ref=${ref}`);
  return { text: decodeBase64Utf8(file.content), sha: file.sha };
}

// The file's current blob sha at a commit, or null if it doesn't exist.
async function shaAt(token: string, path: string, ref: string): Promise<string | null> {
  try {
    const file = await request<{ sha: string }>(token, `${REPO_PATH}/contents/${path}?ref=${ref}`);
    return file.sha;
  } catch (error) {
    if (error instanceof GitHubError && error.kind === "not-found") return null;
    throw error;
  }
}

// ---------- Saving: one commit per save ----------

export type FileChange =
  | { path: string; text: string } // a Markdown file
  | { path: string; base64: string } // an image
  | { path: string; delete: true };

export type CommitRequest = {
  message: string;
  changes: FileChange[];
  // Each file's sha as it was when opened (null: it shouldn't exist
  // yet). If GitHub's copy differs, someone saved in between, so the
  // save stops with a "conflict" rather than overwrite their work.
  expected: Record<string, string | null>;
};

type TreeEntry = { path: string; mode: "100644"; type: "blob"; sha?: string | null; content?: string };

// Builds a commit from the latest one on the branch with every change at
// once, through Git's data API (the Contents API makes one commit per
// file, so a post with two new images would be three commits and three
// rebuilds). Returns the new commit's sha.
export async function commitChanges(token: string, commit: CommitRequest): Promise<string> {
  // Someone could save between reading the branch and moving it: moving
  // it then fails, and one fresh attempt picks up their commit (and
  // re-checks for a conflict) before giving up.
  for (let attempt = 0; attempt < 2; attempt++) {
    const ref = await request<{ object: { sha: string } }>(token, `${REPO_PATH}/git/ref/heads/${REPO.branch}`);
    const headSha = ref.object.sha;
    const head = await request<{ tree: { sha: string } }>(token, `${REPO_PATH}/git/commits/${headSha}`);

    for (const [path, expectedSha] of Object.entries(commit.expected)) {
      const current = await shaAt(token, path, headSha);
      if (current !== expectedSha) throw errorFor("conflict", 409);
    }

    const tree: TreeEntry[] = [];
    for (const change of commit.changes) {
      if ("delete" in change) {
        tree.push({ path: change.path, mode: "100644", type: "blob", sha: null });
      } else if ("text" in change) {
        tree.push({ path: change.path, mode: "100644", type: "blob", content: change.text });
      } else {
        const blob = await request<{ sha: string }>(token, `${REPO_PATH}/git/blobs`, {
          method: "POST",
          body: { content: change.base64, encoding: "base64" },
        });
        tree.push({ path: change.path, mode: "100644", type: "blob", sha: blob.sha });
      }
    }

    const newTree = await request<{ sha: string }>(token, `${REPO_PATH}/git/trees`, {
      method: "POST",
      body: { base_tree: head.tree.sha, tree },
    });
    const newCommit = await request<{ sha: string }>(token, `${REPO_PATH}/git/commits`, {
      method: "POST",
      body: { message: commit.message, tree: newTree.sha, parents: [headSha] },
    });

    try {
      await request(token, `${REPO_PATH}/git/refs/heads/${REPO.branch}`, {
        method: "PATCH",
        body: { sha: newCommit.sha, force: false },
      });
      return newCommit.sha;
    } catch (error) {
      // 422: the branch moved on since we read it (not a fast-forward).
      const moved = error instanceof GitHubError && error.status === 422;
      if (!moved || attempt === 1) throw moved ? errorFor("conflict", 409) : error;
    }
  }
  throw errorFor("other");
}

// The sha a file has after a commit, so the next save from the same
// editor checks against what it just saved.
export function fileShaAt(token: string, path: string, commitSha: string) {
  return shaAt(token, path, commitSha);
}

// ---------- After saving: is it live yet? ----------

export type DeployState = "waiting" | "building" | "live" | "failed";

// The deploy run for a commit. Asked without the token: the repository
// is public, and the token only has permission for contents, not
// Actions. A run takes a few seconds to appear after the commit.
export async function deployStateFor(commitSha: string): Promise<DeployState> {
  const runs = await request<{ workflow_runs: { status: string; conclusion: string | null }[] }>(
    "",
    `${REPO_PATH}/actions/runs?head_sha=${commitSha}&per_page=5`,
    { anonymous: true },
  );
  const run = runs.workflow_runs[0];
  if (!run) return "waiting";
  if (run.status !== "completed") return "building";
  return run.conclusion === "success" ? "live" : "failed";
}

export const ACTIONS_URL = `https://github.com/${REPO.owner}/${REPO.name}/actions`;
