import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";
import { clientIp, isRateLimited, tooManyRequests } from "@/lib/rateLimit";

const WINDOW_MS = 15 * 60 * 1000;

const schema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
  remember: z.boolean().optional(),
});

const DUMMY_HASH = bcrypt.hashSync("dummy-password", 12);

const invalid = () =>
  NextResponse.json({ error: "E-mail ou senha inválidos" }, { status: 401 });

export async function POST(req: Request) {
  if (isRateLimited(`login:ip:${clientIp(req)}`, 30, WINDOW_MS)) return tooManyRequests();

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return invalid();

  const { email, password, remember } = parsed.data;
  if (isRateLimited(`login:email:${email}`, 10, WINDOW_MS)) return tooManyRequests();

  const user = await prisma.user.findUnique({ where: { email } });
  const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

  if (!user || !valid || !user.isActive) return invalid();

  await createSession(user.id, remember ?? false, user.sessionVersion);

  return NextResponse.json({
    ok: true,
    mustChangePassword: user.mustChangePassword,
  });
}
