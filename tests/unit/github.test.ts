import { afterEach, describe, expect, it, vi } from "vitest";
import { GitHubError, checkToken, commitChanges, readFile } from "@/lib/editor/github";

const encodeBase64Utf8 = (text: string) => Buffer.from(text, "utf8").toString("base64");

type Handler = (url: string, init: RequestInit) => { status?: number; body?: unknown; headers?: Record<string, string> };

// A pretend GitHub: each request is answered by the first route whose
// method and path match, and every request is recorded.
function fakeGitHub(routes: [string, RegExp, Handler][]) {
  const calls: { method: string; url: string; body?: unknown }[] = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit = {}) => {
    const method = init.method ?? "GET";
    calls.push({ method, url, body: init.body ? JSON.parse(String(init.body)) : undefined });
    const route = routes.find(([m, pattern]) => m === method && pattern.test(url));
    if (!route) return new Response("no route", { status: 500 });
    const { status = 200, body = {}, headers = {} } = route[2](url, init);
    return new Response(JSON.stringify(body), { status, headers });
  });
  return calls;
}

afterEach(() => vi.unstubAllGlobals());

const branch = (headSha = "head1"): [string, RegExp, Handler][] => [
  ["GET", /\/git\/ref\/heads\/main$/, () => ({ body: { object: { sha: headSha } } })],
  ["GET", /\/git\/commits\//, () => ({ body: { tree: { sha: "tree1" } } })],
];

describe("commitChanges", () => {
  it("makes one commit with the post and its image", async () => {
    const calls = fakeGitHub([
      ...branch(),
      ["GET", /\/contents\/content\/blog\/post\.md\?ref=head1$/, () => ({ body: { sha: "old" } })],
      ["POST", /\/git\/blobs$/, () => ({ body: { sha: "imgblob" } })],
      ["POST", /\/git\/trees$/, () => ({ body: { sha: "tree2" } })],
      ["POST", /\/git\/commits$/, () => ({ body: { sha: "commit2" } })],
      ["PATCH", /\/git\/refs\/heads\/main$/, () => ({ body: {} })],
    ]);

    const sha = await commitChanges("t", {
      message: 'content: Update "Post"',
      changes: [
        { path: "content/blog/post.md", text: "# Hi" },
        { path: "public/media/post-abc.png", base64: "AAAA" },
      ],
      expected: { "content/blog/post.md": "old" },
    });

    expect(sha).toBe("commit2");
    const tree = calls.find((c) => c.url.endsWith("/git/trees"))?.body as { base_tree: string; tree: unknown[] };
    expect(tree.base_tree).toBe("tree1");
    expect(tree.tree).toEqual([
      { path: "content/blog/post.md", mode: "100644", type: "blob", content: "# Hi" },
      { path: "public/media/post-abc.png", mode: "100644", type: "blob", sha: "imgblob" },
    ]);
    expect(calls.filter((c) => c.method === "PATCH")).toHaveLength(1);
    expect(calls.find((c) => c.method === "PATCH")?.body).toEqual({ sha: "commit2", force: false });
  });

  it("refuses to overwrite a file that changed since it was opened", async () => {
    const calls = fakeGitHub([
      ...branch(),
      ["GET", /\/contents\/content\/blog\/post\.md/, () => ({ body: { sha: "someone-elses" } })],
    ]);

    await expect(
      commitChanges("t", {
        message: "m",
        changes: [{ path: "content/blog/post.md", text: "x" }],
        expected: { "content/blog/post.md": "old" },
      }),
    ).rejects.toMatchObject({ kind: "conflict" });
    expect(calls.some((c) => c.method === "POST" || c.method === "PATCH")).toBe(false);
  });

  it("refuses to create a post whose file name is already taken", async () => {
    fakeGitHub([...branch(), ["GET", /\/contents\/content\/blog\/new\.md/, () => ({ body: { sha: "exists" } })]]);
    await expect(
      commitChanges("t", { message: "m", changes: [{ path: "content/blog/new.md", text: "x" }], expected: { "content/blog/new.md": null } }),
    ).rejects.toMatchObject({ kind: "conflict" });
  });

  it("tries once more if the branch moves while saving", async () => {
    let refReads = 0;
    let patches = 0;
    fakeGitHub([
      ["GET", /\/git\/ref\/heads\/main$/, () => ({ body: { object: { sha: `head${++refReads}` } } })],
      ["GET", /\/git\/commits\//, () => ({ body: { tree: { sha: "tree1" } } })],
      ["GET", /\/contents\//, () => ({ body: { sha: "old" } })],
      ["POST", /\/git\/trees$/, () => ({ body: { sha: "tree2" } })],
      ["POST", /\/git\/commits$/, () => ({ body: { sha: "commit2" } })],
      ["PATCH", /\/git\/refs\/heads\/main$/, () => (++patches === 1 ? { status: 422 } : { body: {} })],
    ]);
    await expect(
      commitChanges("t", { message: "m", changes: [{ path: "content/blog/p.md", text: "x" }], expected: { "content/blog/p.md": "old" } }),
    ).resolves.toBe("commit2");
    expect(refReads).toBe(2);
  });
});

describe("errors", () => {
  it("turns a 401 into a plain sentence", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fakeGitHub([["GET", /\/repos\//, () => ({ status: 401, body: { message: "Bad credentials" } })]]);
    const error = await checkToken("bad").catch((e) => e);
    expect(error).toBeInstanceOf(GitHubError);
    expect(error.kind).toBe("signed-out");
    expect(error.message).toMatch(/Paste a new token/);
    expect(error.message).not.toMatch(/Bad credentials/);
  });

  it("tells a rate limit from a missing permission", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fakeGitHub([["GET", /\/repos\//, () => ({ status: 403, headers: { "x-ratelimit-remaining": "0" } })]]);
    await expect(checkToken("t")).rejects.toMatchObject({ kind: "rate-limit" });
  });

  it("reads files as UTF-8", async () => {
    fakeGitHub([["GET", /\/contents\/content\/about\.md/, () => ({ body: { content: encodeBase64Utf8("Café – hi"), sha: "s" } })]]);
    await expect(readFile("t", "content/about.md")).resolves.toEqual({ text: "Café – hi", sha: "s" });
  });
});
