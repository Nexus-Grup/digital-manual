import type { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { HttpError, requireUser } from '@/lib/companyAccess';

/** Validates the body with zod and throws the first error message as HttpError 400. */
export function parseBody<S extends z.ZodTypeAny>(schema: S, data: unknown): z.infer<S> {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new HttpError(400, result.error.issues[0]?.message ?? 'Dados inválidos');
  }
  return result.data;
}

/** Converts the route param into a numeric id (404 if invalid). */
export function parseId(value: string) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(404, 'Não encontrado');
  return id;
}

/**
 * Who can create and edit a company's brands:
 * the company's OWNER or MANAGER, or a platform ADMIN.
 */
export async function assertCanManageBrands(userId: number, companyId: number) {
  const membership = await prisma.userCompany.findUnique({
    where: { userId_companyId: { userId, companyId } },
    select: { companyRole: true },
  });
  if (membership?.companyRole === 'OWNER' || membership?.companyRole === 'MANAGER') return;

  const me = await prisma.user.findUnique({
    where: { id: userId },
    select: { systemRole: true },
  });
  if (me?.systemRole === 'ADMIN') return;

  throw new HttpError(403, 'Você não tem permissão para gerenciar marcas nesta empresa');
}

/**
 * For routes of an existing brand: requires sign-in and the user to be
 * OWNER or MANAGER of the company that owns the brand (or ADMIN).
 * Returns the user and the brand.
 */
export async function requireBrandManager(brandId: number) {
  const user = await requireUser();

  const brand = await prisma.brand.findUnique({
    where: { id: brandId },
    select: { id: true, name: true, companyId: true, imgUrl: true, isActive: true },
  });
  if (!brand) throw new HttpError(404, 'Marca não encontrada');

  await assertCanManageBrands(user.id, brand.companyId);
  return { user, brand };
}

/** A user's membership in the brand (404 if it does not exist). */
export async function findBrandMember(brandId: number, companyId: number, userId: number) {
  const member = await prisma.userBrand.findFirst({
    where: { brandId, userCompany: { userId, companyId } },
    select: { id: true },
  });
  if (!member) throw new HttpError(404, 'O usuário não está nesta marca');
  return member;
}