import { afterEach, describe, expect, it, vi } from "vitest";
import { clientIp, isRateLimited, tooManyRequests } from "@/lib/rateLimit";

const request = (headers: Record<string, string>) => new Request("http://localhost/", { headers });

describe("isRateLimited", () => {
  afterEach(() => vi.useRealTimers());

  it("allows up to the limit and blocks the next hit", () => {
    const key = `test:${crypto.randomUUID()}`;
    for (let i = 0; i < 3; i++) expect(isRateLimited(key, 3, 60_000)).toBe(false);
    expect(isRateLimited(key, 3, 60_000)).toBe(true);
  });

  it("counts each key separately", () => {
    const a = `test:${crypto.randomUUID()}`;
    const b = `test:${crypto.randomUUID()}`;
    isRateLimited(a, 1, 60_000);
    expect(isRateLimited(a, 1, 60_000)).toBe(true);
    expect(isRateLimited(b, 1, 60_000)).toBe(false);
  });

  it("opens again after the window", () => {
    vi.useFakeTimers();
    const key = `test:${crypto.randomUUID()}`;
    isRateLimited(key, 1, 1_000);
    expect(isRateLimited(key, 1, 1_000)).toBe(true);
    vi.advanceTimersByTime(1_001);
    expect(isRateLimited(key, 1, 1_000)).toBe(false);
  });
});

describe("clientIp", () => {
  it("takes the first address of x-forwarded-for", () => {
    expect(clientIp(request({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }))).toBe("203.0.113.7");
  });

  it("falls back to x-real-ip, then to a fixed key", () => {
    expect(clientIp(request({ "x-real-ip": "198.51.100.2" }))).toBe("198.51.100.2");
    expect(clientIp(request({}))).toBe("local");
  });
});

describe("tooManyRequests", () => {
  it("answers 429 with a message", async () => {
    const res = tooManyRequests();
    expect(res.status).toBe(429);
    expect((await res.json()).error).toMatch(/tentativas/);
  });
});
