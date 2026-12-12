import { getProductDocument, productToMarkdown } from "@/_data/publicCatalog";
import { preflight, publicJson, publicMarkdown, publicRateLimited, wantsMarkdown } from "@/lib/publicApi";

// GET /api/public/products/{id}?format=md -> everything public about one product (read-only, no sign-in).
export async function GET(req: Request, ctx: RouteContext<"/api/public/products/[productId]">) {
  if (publicRateLimited(req, "public-product")) return publicJson({ error: "Muitas requisições. Tente de novo em um minuto." }, 429);

  const { productId } = await ctx.params;
  try {
    const doc = await getProductDocument(productId);
    if (!doc) {
      return wantsMarkdown(req) ? publicMarkdown("# Produto não encontrado\n", 404) : publicJson({ error: "Produto não encontrado." }, 404);
    }
    return wantsMarkdown(req) ? publicMarkdown(productToMarkdown(doc)) : publicJson(doc);
  } catch (error) {
    console.error("public product failed:", error);
    return publicJson({ error: "Produto indisponível no momento." }, 503);
  }
}

export const OPTIONS = preflight;
