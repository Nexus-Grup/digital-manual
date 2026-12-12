import { NextResponse } from "next/server";
import {
  CATALOG_CATEGORIES,
  MAX_QUESTION,
  askProduct,
  catalogToMarkdown,
  getProductDocument,
  listCatalog,
  productToMarkdown,
} from "@/_data/publicCatalog";
import { CORS_HEADERS, preflight } from "@/lib/publicApi";
import { clientIp, isRateLimited } from "@/lib/rateLimit";

const SUPPORTED_VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];
const SERVER_INFO = { name: "manual-digital", title: "Manual digital", version: "1.0.0" };
const INSTRUCTIONS =
  "Catálogo público de manuais digitais (pt-BR). Use search_products para achar um produto, get_product para ler ficha técnica, destaques, montagem passo a passo e o texto do manual, e ask_product para perguntas pontuais. Todos os dados são públicos e somente leitura.";

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const categoryValues = CATALOG_CATEGORIES.map((c) => c.value);

const TOOLS = [
  {
    name: "search_products",
    title: "Buscar produtos",
    description: "Lista os produtos publicados. Filtra por texto (nome, modelo, código ou marca) e por categoria.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Texto da busca. Vazio lista todos." },
        category: { type: "string", enum: categoryValues, description: "Categoria do catálogo." },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: "get_product",
    title: "Ler produto",
    description:
      "Tudo o que é público sobre um produto: descrição, destaques, ficha técnica, montagem passo a passo, vídeos, PDFs e, opcionalmente, o texto completo do manual.",
    inputSchema: {
      type: "object",
      properties: {
        product_id: { type: "string", description: "Id do produto (vem de search_products)." },
        include_manual: { type: "boolean", description: "Inclui o texto completo do manual (pode ser longo).", default: false },
      },
      required: ["product_id"],
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: "ask_product",
    title: "Perguntar sobre o produto",
    description: "Responde uma pergunta usando só o conteúdo do próprio produto (ficha, montagem e manual), com as fontes.",
    inputSchema: {
      type: "object",
      properties: {
        product_id: { type: "string", description: "Id do produto." },
        question: { type: "string", maxLength: MAX_QUESTION, description: "Pergunta em português." },
      },
      required: ["product_id", "question"],
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: "list_categories",
    title: "Listar categorias",
    description: "Categorias usadas para filtrar o catálogo.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: READ_ONLY,
  },
];

type JsonRpcRequest = { jsonrpc: "2.0"; id?: string | number | null; method: string; params?: Record<string, unknown> };
type ToolResult = { content: { type: "text"; text: string }[]; structuredContent?: Record<string, unknown>; isError?: boolean };

class RpcError extends Error {
  constructor(public code: number, message: string) {
    super(message);
  }
}

const text = (value: string, structured?: Record<string, unknown>, isError = false): ToolResult => ({
  content: [{ type: "text", text: value }],
  ...(structured && { structuredContent: structured }),
  ...(isError && { isError }),
});

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

async function callTool(name: string, args: Record<string, unknown>): Promise<ToolResult> {
  switch (name) {
    case "search_products": {
      const category = str(args.category) || null;
      const products = await listCatalog(str(args.query).slice(0, 100), category);
      return text(catalogToMarkdown(products), { count: products.length, products });
    }
    case "get_product": {
      const doc = await getProductDocument(str(args.product_id));
      if (!doc) return text("Produto não encontrado ou não publicado.", undefined, true);
      const view = args.include_manual === true ? doc : { ...doc, manualText: null };
      return text(productToMarkdown(view), view as unknown as Record<string, unknown>);
    }
    case "ask_product": {
      const question = str(args.question);
      if (!question) return text("Escreva a pergunta.", undefined, true);
      if (question.length > MAX_QUESTION) return text(`A pergunta pode ter até ${MAX_QUESTION} caracteres.`, undefined, true);
      const answer = await askProduct(str(args.product_id), question);
      if (!answer) return text("Produto não encontrado ou não publicado.", undefined, true);
      const sources = answer.sources.length ? `\n\nFontes: ${JSON.stringify(answer.sources)}` : "";
      return text(answer.paragraphs.join("\n\n") + sources, answer as unknown as Record<string, unknown>);
    }
    case "list_categories":
      return text(CATALOG_CATEGORIES.map((c) => `- ${c.value}: ${c.label}`).join("\n"), { categories: CATALOG_CATEGORIES });
    default:
      throw new RpcError(-32602, `Ferramenta desconhecida: ${name}`);
  }
}

async function handle(message: JsonRpcRequest) {
  const params = message.params ?? {};
  switch (message.method) {
    case "initialize": {
      const requested = str(params.protocolVersion);
      return {
        protocolVersion: SUPPORTED_VERSIONS.includes(requested) ? requested : SUPPORTED_VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: INSTRUCTIONS,
      };
    }
    case "ping":
      return {};
    case "tools/list":
      return { tools: TOOLS };
    case "tools/call": {
      const name = str(params.name);
      const args = (params.arguments && typeof params.arguments === "object" ? params.arguments : {}) as Record<string, unknown>;
      try {
        return await callTool(name, args);
      } catch (error) {
        if (error instanceof RpcError) throw error;
        console.error("MCP tool failed:", name, error);
        return text("Não foi possível consultar os dados agora. Tente de novo em instantes.", undefined, true);
      }
    }
    default:
      throw new RpcError(-32601, `Método não suportado: ${message.method}`);
  }
}

const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: CORS_HEADERS });

async function respond(message: unknown) {
  const req = message as JsonRpcRequest;
  if (!req || req.jsonrpc !== "2.0" || typeof req.method !== "string") {
    return { jsonrpc: "2.0", id: req?.id ?? null, error: { code: -32600, message: "Requisição JSON-RPC inválida" } };
  }
  if (req.id === undefined) return null;
  try {
    return { jsonrpc: "2.0", id: req.id, result: await handle(req) };
  } catch (error) {
    const rpc = error instanceof RpcError ? error : new RpcError(-32603, "Erro interno");
    return { jsonrpc: "2.0", id: req.id, error: { code: rpc.code, message: rpc.message } };
  }
}

// MCP server (Streamable HTTP, stateless, JSON responses): read-only tools over the public catalog.
export async function POST(req: Request) {
  if (isRateLimited(`mcp:${clientIp(req)}`, 60, 60_000)) {
    return reply({ jsonrpc: "2.0", id: null, error: { code: -32000, message: "Muitas requisições. Tente de novo em um minuto." } }, 429);
  }

  const body = await req.json().catch(() => undefined);
  if (body === undefined) return reply({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "JSON inválido" } }, 400);

  if (Array.isArray(body)) {
    const results = (await Promise.all(body.slice(0, 20).map(respond))).filter(Boolean);
    return results.length ? reply(results) : new NextResponse(null, { status: 202, headers: CORS_HEADERS });
  }
  const result = await respond(body);
  return result ? reply(result) : new NextResponse(null, { status: 202, headers: CORS_HEADERS });
}

export function GET() {
  return new NextResponse("Use POST com JSON-RPC (Model Context Protocol, Streamable HTTP).", {
    status: 405,
    headers: { ...CORS_HEADERS, Allow: "POST, OPTIONS" },
  });
}

export const OPTIONS = preflight;
