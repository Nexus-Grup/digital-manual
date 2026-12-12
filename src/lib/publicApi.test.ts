import { describe, expect, it } from "vitest";
import { preflight, publicJson, publicMarkdown, wantsMarkdown } from "@/lib/publicApi";

const req = (url: string, accept?: string) => new Request(url, { headers: accept ? { accept } : {} });

describe("wantsMarkdown", () => {
  it("follows ?format= first", () => {
    expect(wantsMarkdown(req("http://x/api?format=md"))).toBe(true);
    expect(wantsMarkdown(req("http://x/api?format=MARKDOWN"))).toBe(true);
    expect(wantsMarkdown(req("http://x/api?format=json", "text/markdown"))).toBe(false);
  });

  it("falls back to the Accept header", () => {
    expect(wantsMarkdown(req("http://x/api", "text/markdown, */*"))).toBe(true);
    expect(wantsMarkdown(req("http://x/api", "application/json"))).toBe(false);
  });
});

describe("public responses", () => {
  it("are open to any origin and cached only on success", () => {
    const ok = publicJson({ a: 1 });
    expect(ok.headers.get("access-control-allow-origin")).toBe("*");
    expect(ok.headers.get("cache-control")).toMatch(/max-age/);
    expect(publicJson({ error: "x" }, 503).headers.get("cache-control")).toBe("no-store");
  });

  it("serves markdown with the right content type", () => {
    expect(publicMarkdown("# x").headers.get("content-type")).toMatch(/text\/markdown/);
  });

  it("answers CORS preflight with 204", () => {
    const res = preflight();
    expect(res.status).toBe(204);
    expect(res.headers.get("access-control-allow-methods")).toMatch(/POST/);
  });
});
