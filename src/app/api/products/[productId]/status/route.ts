import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { HttpError, handleError, parseId, readBody } from '@/lib/companyAccess';
import { getProgress } from '@/lib/productQueries';
import { missingSteps } from '@/lib/productConstants';
import { requireProductAccess } from '@/lib/productAccess';
import { statusInput } from '@/lib/productSchemas';

type Ctx = { params: Promise<{ productId: string }> };

// PATCH { status: 'DRAFT' | 'PUBLISHED' }  ("Publicar produto" button; publishing requires 100%)
export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const productId = parseId((await params).productId);
    await requireProductAccess(productId, 'edit');
    const { status } = await readBody(req, statusInput);
    if (status === 'PUBLISHED') {
      const progress = await getProgress(productId);
      const missing = missingSteps(progress.steps);
      if (progress.completion < 100 && missing.length > 0) {
        throw new HttpError(400, `Complete o cadastro antes de publicar. Falta preencher: ${missing.join(', ')}.`);
      }
    }
    await prisma.product.update({ where: { id: productId }, data: { status } });
    return NextResponse.json({ ok: true, status });
  } catch (e) {
    return handleError(e);
  }
}