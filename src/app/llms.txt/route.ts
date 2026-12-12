import { listCatalog, type CatalogItem } from "@/_data/publicCatalog";
import { absoluteUrl } from "@/lib/siteUrl";

// /llms.txt (llmstxt.org): what the site is and how agents and assistive software can read its data.
export async function GET() {
  let products: CatalogItem[] = [];
  try {
    products = await listCatalog();
  } catch (error) {
    console.error("llms.txt catalog unavailable:", error);
  }

  const body = [
    "# Manual digital",
    "",
    "> Manuais digitais interativos e acessíveis (pt-BR): montagem passo a passo, ficha técnica, manual com busca, vídeos, Libras e leitura em voz alta. Cada produto é aberto pelo QR Code da embalagem ou pela busca do site.",
    "",
    "Todos os dados abaixo são públicos e somente leitura. Só aparecem produtos publicados.",
    "",
    "## Acesso para agentes e softwares assistivos",
    "",
    `- [Servidor MCP](${absoluteUrl("/api/mcp")}): Model Context Protocol (Streamable HTTP). Ferramentas: search_products, get_product, ask_product, list_categories.`,
    `- [Catálogo em JSON](${absoluteUrl("/api/public/products")}): filtros ?busca= e ?categoria= (eletrodomesticos, moveis, ferramentas, eletronicos, outros).`,
    `- [Catálogo em Markdown](${absoluteUrl("/api/public/products?format=md")})`,
    `- Produto em JSON: ${absoluteUrl("/api/public/products/{id}")} (acrescente ?format=md para Markdown)`,
    `- Versão em texto de cada produto: ${absoluteUrl("/produtos/{id}/texto")} (uma página linear, pensada para leitores de tela)`,
    "",
    "## Páginas",
    "",
    `- [Início](${absoluteUrl("/inicio")}): apresentação do manual digital`,
    `- [Buscar manuais](${absoluteUrl("/produtos")}): busca por nome, modelo ou código`,
    "",
    "## Produtos",
    "",
    ...(products.length
      ? products.map((p) => `- [${p.name}](${p.links.markdown}): ${p.brand}${p.model ? `, modelo ${p.model}` : ""}, código ${p.code}`)
      : ["- Catálogo indisponível no momento."]),
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=3600",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
