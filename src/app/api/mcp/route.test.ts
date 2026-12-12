import { beforeEach, describe, expect, it, vi } from "vitest";

const catalog = vi.hoisted(() => ({
  CATALOG_CATEGORIES: [{ value: "tools", label: "Ferramentas" }],
  MAX_QUESTION: 300,
  listCatalog: vi.fn(),
  getProductDocument: vi.fn(),
  askProduct: vi.fn(),
  catalogToMarkdown: vi.fn(() => "# Catálogo"),
  productToMarkdown: vi.fn(() => "# Produto"),
}));
vi.mock("@/_data/publicCatalog", () => catalog);

const { GET, POST } = await import("@/app/api/mcp/route");

let ip = 0;
const rpc = (body: unknown) =>
  POST(new Request("http://localhost/api/mcp", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": `10.0.0.${++ip}` },
    body: typeof body === "string" ? body : JSON.stringify(body),
  }));
const call = async (method: string, params?: Record<string, unknown>) => (await rpc({ jsonrpc: "2.0", id: 1, method, params })).json();

describe("MCP server", () => {
  beforeEach(() => vi.clearAllMocks());

  it("negotiates the protocol version", async () => {
    expect((await call("initialize", { protocolVersion: "2025-03-26" })).result.protocolVersion).toBe("2025-03-26");
    expect((await call("initialize", { protocolVersion: "1999-01-01" })).result.protocolVersion).toBe("2025-06-18");
  });

  it("lists only read-only tools", async () => {
    const { tools } = (await call("tools/list")).result;
    expect(tools.map((t: { name: string }) => t.name)).toEqual(["search_products", "get_product", "ask_product", "list_categories"]);
    for (const tool of tools) expect(tool.annotations.readOnlyHint).toBe(true);
  });

  it("searches the catalog with trimmed, bounded input", async () => {
    catalog.listCatalog.mockResolvedValue([{ id: "1" }]);
    const res = await call("tools/call", { name: "search_products", arguments: { query: `  ${"x".repeat(150)}  `, category: "tools" } });
    expect(catalog.listCatalog).toHaveBeenCalledWith("x".repeat(100), "tools");
    expect(res.result.structuredContent.count).toBe(1);
  });

  it("hides the manual text unless asked", async () => {
    catalog.getProductDocument.mockResolvedValue({ id: "1", manualText: "long" });
    const res = await call("tools/call", { name: "get_product", arguments: { product_id: "1" } });
    expect(res.result.structuredContent.manualText).toBeNull();
  });

  it("reports missing products and long questions as tool errors", async () => {
    catalog.getProductDocument.mockResolvedValue(null);
    expect((await call("tools/call", { name: "get_product", arguments: { product_id: "9" } })).result.isError).toBe(true);
    const long = await call("tools/call", { name: "ask_product", arguments: { product_id: "1", question: "a".repeat(301) } });
    expect(long.result.isError).toBe(true);
    expect(catalog.askProduct).not.toHaveBeenCalled();
  });

  it("does not leak internal errors", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    catalog.listCatalog.mockRejectedValue(new Error("connect ETIMEDOUT db.internal:5432"));
    const res = await call("tools/call", { name: "search_products", arguments: {} });
    expect(res.result.isError).toBe(true);
    expect(JSON.stringify(res)).not.toMatch(/ETIMEDOUT|5432/);
  });

  it("returns JSON-RPC errors for unknown methods and tools", async () => {
    expect((await call("resources/list")).error.code).toBe(-32601);
    expect((await call("tools/call", { name: "delete_all" })).error.code).toBe(-32602);
  });

  it("rejects invalid JSON and invalid requests", async () => {
    expect((await rpc("{oops")).status).toBe(400);
    expect((await (await rpc({ id: 1, method: "ping" })).json()).error.code).toBe(-32600);
  });

  it("accepts notifications with 202 and no body", async () => {
    const res = await rpc({ jsonrpc: "2.0", method: "notifications/initialized" });
    expect(res.status).toBe(202);
  });

  it("answers batches, capped at 20 messages", async () => {
    const batch = Array.from({ length: 25 }, (_, i) => ({ jsonrpc: "2.0", id: i, method: "ping" }));
    expect(await (await rpc(batch)).json()).toHaveLength(20);
  });

  it("rate limits each client to 60 requests per minute", async () => {
    const send = () => POST(new Request("http://localhost/api/mcp", { method: "POST", headers: { "x-forwarded-for": "192.0.2.99" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "ping" }) }));
    for (let i = 0; i < 60; i++) expect((await send()).status).toBe(200);
    expect((await send()).status).toBe(429);
  });

  it("refuses GET with 405", () => {
    const res = GET();
    expect(res.status).toBe(405);
    expect(res.headers.get("allow")).toMatch(/POST/);
  });
});
