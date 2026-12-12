import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/siteUrl";

const ALLOW = ["/", "/api/public/", "/api/mcp", "/llms.txt"];
const DISALLOW = ["/painel", "/api/", "/entrar", "/esqueci-a-senha", "/redefinir-senha", "/qr/"];

// AI crawlers get their own group (a crawler that matches a named group ignores "*"), with the same public/private split.
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Meta-ExternalAgent",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: ALLOW, disallow: DISALLOW },
      { userAgent: AI_CRAWLERS, allow: ALLOW, disallow: DISALLOW },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
