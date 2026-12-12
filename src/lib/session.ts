import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

const COOKIE_NAME = "session";
const DAY = 60 * 60 * 24;

function getKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return new TextEncoder().encode(secret);
}

export type SessionData = { userId: number; version: number; remember: boolean };

/** `version` must match User.sessionVersion: bumping that column signs out every older session. */
export async function createSession(userId: number, remember: boolean, version: number) {
  const maxAge = remember ? 30 * DAY : DAY;

  const token = await new SignJWT({ sv: version, rem: remember })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(userId))
    .setIssuedAt()
    .setExpirationTime(`${maxAge}s`)
    .sign(getKey());

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(remember && { maxAge }),
  });
}

/** Returns the session data, or null if missing/invalid/expired. Tokens issued before versioning count as version 0. */
export async function readSession(): Promise<SessionData | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;

  const key = getKey();

  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    const userId = Number(payload.sub);
    if (!Number.isInteger(userId)) return null;
    return {
      userId,
      version: typeof payload.sv === "number" ? payload.sv : 0,
      remember: payload.rem === true,
    };
  } catch {
    return null;
  }
}

export async function deleteSession() {
  (await cookies()).delete(COOKIE_NAME);
}
