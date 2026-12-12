import { describe, expect, it } from "vitest";
import robots from "@/app/robots";

describe("robots.txt", () => {
  const { rules } = robots();
  const list = Array.isArray(rules) ? rules : [rules];

  it("allows the agent endpoints listed in llms.txt and keeps private areas closed", () => {
    for (const rule of list) {
      expect(rule.allow).toEqual(expect.arrayContaining(["/api/public/", "/api/mcp", "/llms.txt"]));
      expect(rule.disallow).toEqual(expect.arrayContaining(["/painel", "/api/", "/entrar"]));
    }
  });

  it("has a group for AI crawlers", () => {
    const agents = list.flatMap((r) => r.userAgent ?? []);
    expect(agents).toEqual(expect.arrayContaining(["*", "GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"]));
  });
});
