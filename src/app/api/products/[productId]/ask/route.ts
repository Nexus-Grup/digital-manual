import { NextResponse } from 'next/server';
import { getPublicProduct } from '@/_data/publicProduct';
import { getAssembly } from '@/_data/getAssembly';
import { askProduct, MAX_QUESTION } from '@/_data/publicCatalog';
import { suggestions } from '@/lib/assistant/answer';
import { clientIp, isRateLimited, tooManyRequests } from '@/lib/rateLimit';

type Ctx = { params: Promise<{ productId: string }> };

// GET: starter questions for this product
export async function GET(_req: Request, { params }: Ctx) {
  const { productId } = await params;
  const [product, assembly] = await Promise.all([getPublicProduct(productId), getAssembly(productId)]);
  if (!product) return NextResponse.json({ error: 'Produto não encontrado' }, { status: 404 });
  return NextResponse.json({ suggestions: suggestions(product, assembly) });
}

// POST { question } -> { paragraphs, sources }. Public (product pages are public); answers come only
// from the product's own data: sheet, highlights, description, assembly steps and the manual PDF.
export async function POST(req: Request, { params }: Ctx) {
  if (isRateLimited(`ask:${clientIp(req)}`, 20, 60_000)) {
    return tooManyRequests('Muitas perguntas seguidas. Espere um pouco e tente de novo.');
  }

  const body = await req.json().catch(() => null);
  const question = typeof body?.question === 'string' ? body.question.trim() : '';
  if (!question) return NextResponse.json({ error: 'Escreva sua pergunta.' }, { status: 400 });
  if (question.length > MAX_QUESTION) {
    return NextResponse.json({ error: `A pergunta pode ter até ${MAX_QUESTION} caracteres.` }, { status: 400 });
  }

  const { productId } = await params;
  const answer = await askProduct(productId, question);
  if (!answer) return NextResponse.json({ error: 'Produto não encontrado.' }, { status: 404 });
  return NextResponse.json(answer);
}
