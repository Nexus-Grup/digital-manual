import { cacheLife } from 'next/cache';
import { LANGUAGES, labelOf } from '@/lib/productConstants';
import { getPublicProduct } from '@/_data/publicProduct';

export type ManualBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'steps'; items: string[] }
  | { type: 'callout'; tone: 'warning' | 'tip'; title: string; text: string }
  | { type: 'table'; caption: string; headers: string[]; rows: string[][] }
  | { type: 'image'; imageUrl: string | null; alt: string; caption: string };

export type ManualSection = {
  id: string;
  title: string;
  page?: number;
  blocks: ManualBlock[];
};

export type ProductManual = {
  title: string;
  productName: string;
  version: string;
  language: string;
  updatedAt: string;
  pdfUrl: string | null;
  sections: ManualSection[];
};

export async function getManual(productId: string): Promise<ProductManual | null> {
  'use cache';
  cacheLife('minutes');

  try {
    const p = await getPublicProduct(productId);
    if (!p) return null;

    const m = p.manuals.find((x) => x.documentType === 'USER_MANUAL') ?? p.manuals[0];
    if (!m) return null;

    return {
      title: m.title,
      productName: p.name,
      version: m.version ?? '',
      language: m.language ? labelOf(LANGUAGES, m.language) : '',
      updatedAt: p.updatedAt,
      pdfUrl: m.fileUrl,
      sections: [],
    };
  } catch (err) {
    console.error('getManual error:', err);
    return null;
  }
}