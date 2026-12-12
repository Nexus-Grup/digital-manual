import { CATALOG_CATEGORIES, catalogToMarkdown, listCatalog } from "@/_data/publicCatalog";
import { preflight, publicJson, publicMarkdown, publicRateLimited, wantsMarkdown } from "@/lib/publicApi";

const CATEGORY_SLUGS: Record<string, string> = {
  eletrodomesticos: "appliances",
  moveis: "furniture",
  ferramentas: "tools",
  eletronicos: "electronics",
  outros: "other",
};

// GET /api/public/products?busca=&categoria=&format=md -> published products (read-only, no sign-in).
export async function GET(req: Request) {
  if (publicRateLimited(req, "public-products")) return publicJson({ error: "Muitas requisições. Tente de novo em um minuto." }, 429);

  const params = new URL(req.url).searchParams;
  const query = (params.get("busca") ?? params.get("q") ?? "").trim().slice(0, 100);
  const rawCategory = (params.get("categoria") ?? params.get("category") ?? "").trim().toLowerCase();
  const category = CATEGORY_SLUGS[rawCategory] ?? (rawCategory || null);

  try {
    const products = await listCatalog(query, category);
    if (wantsMarkdown(req)) return publicMarkdown(catalogToMarkdown(products));
    return publicJson({ count: products.length, categories: CATALOG_CATEGORIES, products });
  } catch (error) {
    console.error("public products failed:", error);
    return publicJson({ error: "Catálogo indisponível no momento." }, 503);
  }
}

export const OPTIONS = preflight;
