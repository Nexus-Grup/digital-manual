import { beforeEach, describe, expect, it, vi } from "vitest";
import { SignJWT } from "jose";

const jar = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
    delete: (name: string) => void jar.delete(name),
  }),
}));

const { createSession, readSession, deleteSession } = await import("@/lib/session");

const SECRET = "test-secret-with-enough-length-1234567890";
const sign = (claims: Record<string, unknown>, sub: string, secret = SECRET) =>
  new SignJWT(claims).setProtectedHeader({ alg: "HS256" }).setSubject(sub).setExpirationTime("1h").sign(new TextEncoder().encode(secret));

describe("session", () => {
  beforeEach(() => {
    jar.clear();
    vi.stubEnv("AUTH_SECRET", SECRET);
  });

  it("round-trips user id, version and remember flag", async () => {
    await createSession(42, true, 3);
    expect(await readSession()).toEqual({ userId: 42, version: 3, remember: true });
  });

  it("returns null without a cookie and after sign-out", async () => {
    expect(await readSession()).toBeNull();
    await createSession(1, false, 0);
    await deleteSession();
    expect(await readSession()).toBeNull();
  });

  it("rejects a token signed with another secret", async () => {
    jar.set("session", await sign({ sv: 0 }, "1", "another-secret-another-secret-123456"));
    expect(await readSession()).toBeNull();
  });

  it("rejects a tampered token", async () => {
    await createSession(7, false, 1);
    const [header, , signature] = jar.get("session")!.split(".");
    const forged = Buffer.from(JSON.stringify({ sub: "1", sv: 1 })).toString("base64url");
    jar.set("session", `${header}.${forged}.${signature}`);
    expect(await readSession()).toBeNull();
  });

  it("treats tokens issued before versioning as version 0", async () => {
    jar.set("session", await sign({}, "5"));
    expect(await readSession()).toEqual({ userId: 5, version: 0, remember: false });
  });

  it("rejects a non-numeric subject", async () => {
    jar.set("session", await sign({ sv: 0 }, "admin"));
    expect(await readSession()).toBeNull();
  });

  it("refuses to sign without AUTH_SECRET", async () => {
    vi.stubEnv("AUTH_SECRET", "");
    await expect(createSession(1, false, 0)).rejects.toThrow(/AUTH_SECRET/);
  });
});
