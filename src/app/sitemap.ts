import type { MetadataRoute } from "next";
import { getProductDocument, listCatalog } from "@/_data/publicCatalog";
import { absoluteUrl } from "@/lib/siteUrl";

const MAX_PRODUCTS = 500;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/inicio"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/produtos"), changeFrequency: "daily", priority: 0.9 },
  ];

  try {
    const products = (await listCatalog()).slice(0, MAX_PRODUCTS);
    const docs = await Promise.all(products.map((p) => getProductDocument(p.id).catch(() => null)));
    for (const doc of docs) {
      if (!doc) continue;
      const lastModified = new Date(doc.updatedAt);
      const urls = [doc.links.page, doc.links.information, doc.links.assembly, doc.links.manual, doc.links.text];
      for (const url of urls) if (url) pages.push({ url, lastModified, changeFrequency: "weekly", priority: url === doc.links.page ? 0.8 : 0.6 });
    }
  } catch (error) {
    console.error("sitemap catalog unavailable:", error);
  }

  return pages;
}
