import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/siteUrl";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/api/public/", "/llms.txt"],
        disallow: ["/painel", "/api/", "/entrar", "/esqueci-a-senha", "/redefinir-senha", "/qr/"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
