import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { HttpError, handleError, requireUser } from '@/lib/companyAccess';
import { assertCanManageBrands, parseBody } from '@/lib/brandAccess';
import { createBrandInput } from '@/lib/brandSchema';

// POST /api/brands  -> creates a brand in a company the user is OWNER of
export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const data = parseBody(createBrandInput, await req.json().catch(() => null));

    await assertCanManageBrands(user.id, data.companyId);

    const company = await prisma.company.findFirst({
      where: { id: data.companyId, isActive: true },
      select: { id: true },
    });
    if (!company) throw new HttpError(404, 'Empresa não encontrada');

    const brand = await prisma.brand.create({
      data: {
        name: data.name,
        description: data.description,
        imgUrl: data.logoUrl,
        companyId: data.companyId,
      },
      select: { id: true },
    });

    return NextResponse.json({ brand }, { status: 201 });
  } catch (e) {
    return handleError(e);
  }
}