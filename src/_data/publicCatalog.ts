import 'server-only';
import { cacheLife } from 'next/cache';
import { getPublicProduct } from '@/_data/publicProduct';
import { getAssembly } from '@/_data/getAssembly';
import { getManual, type ManualBlock, type ProductManual } from '@/_data/getManual';
import { getProducts, filterProducts, type ProductSummary } from '@/_data/products';
import { CATEGORIES, SUBCATEGORIES, DOCUMENT_TYPES, LANGUAGES, labelOf, specTypeLabel } from '@/lib/productConstants';
import { answerQuestion } from '@/lib/assistant/answer';
import { getManualChunks } from '@/lib/assistant/manualChunks';
import { absoluteUrl } from '@/lib/siteUrl';
import { isShowcaseCategory, type ShowcaseCategory } from '@/_data/showcase';

export type ProductLinks = {
  page: string;
  information: string;
  assembly: string | null;
  manual: string | null;
  text: string;
  json: string;
  markdown: string;
};

export type ProductDocument = {
  id: number;
  name: string;
  brand: string;
  model: string | null;
  code: string;
  category: string;
  subcategory: string | null;
  description: string | null;
  updatedAt: string;
  links: ProductLinks;
  images: string[];
  model3dUrl: string | null;
  highlights: { title: string; description: string | null }[];
  technical: {
    material: string | null;
    dimensions: string | null;
    weightKg: number | null;
    specs: { name: string; value: string }[];
  } | null;
  assembly: { title: string; description: string; steps: { number: number; title: string; description: string | null; imageUrl: string | null }[] } | null;
  manuals: { title: string; type: string; language: string; version: string | null; url: string }[];
  videos: { title: string; url: string }[];
  manualText: { title: string; sections: { title: string; text: string }[] } | null;
};

export type CatalogItem = {
  id: string;
  name: string;
  brand: string;
  model: string | null;
  code: string;
  category: ShowcaseCategory;
  imageUrl: string | null;
  links: Pick<ProductLinks, 'page' | 'text' | 'json' | 'markdown'>;
};

const SHOWCASE_LABELS: Record<ShowcaseCategory, string> = {
  appliances: 'Eletrodomésticos',
  furniture: 'Móveis',
  tools: 'Ferramentas',
  electronics: 'Eletrônicos',
  other: 'Outros',
};

export const CATALOG_CATEGORIES = Object.entries(SHOWCASE_LABELS).map(([value, label]) => ({ value, label }));

const linksFor = (id: number | string, sections: { assembly: boolean; manual: boolean }): ProductLinks => ({
  page: absoluteUrl(`/produtos/${id}`),
  information: absoluteUrl(`/produtos/${id}/informacoes`),
  assembly: sections.assembly ? absoluteUrl(`/produtos/${id}/montagem`) : null,
  manual: sections.manual ? absoluteUrl(`/produtos/${id}/manual`) : null,
  text: absoluteUrl(`/produtos/${id}/texto`),
  json: absoluteUrl(`/api/public/products/${id}`),
  markdown: absoluteUrl(`/api/public/products/${id}?format=md`),
});

/** Published products, optionally filtered by text (name, model, code, brand) and catalog category. */
export async function listCatalog(query = '', category: string | null = null): Promise<CatalogItem[]> {
  const { products, available } = await getProducts();
  if (!available) throw new Error('Catálogo de produtos indisponível no momento.');
  const showcaseCategory = category && isShowcaseCategory(category) ? category : null;
  const results = filterProducts(products, {
    query,
    category: showcaseCategory,
    subcategory: null,
    categoryLabels: SHOWCASE_LABELS,
    subcategoryLabels: {} as Parameters<typeof filterProducts>[1]['subcategoryLabels'],
  });
  return results.map((p: ProductSummary) => ({
    id: p.id,
    name: p.name,
    brand: p.brand,
    model: p.model,
    code: p.code,
    category: p.category,
    imageUrl: p.imgUrl ? (p.imgUrl.startsWith('/') ? absoluteUrl(p.imgUrl) : p.imgUrl) : null,
    links: {
      page: absoluteUrl(`/produtos/${p.id}`),
      text: absoluteUrl(`/produtos/${p.id}/texto`),
      json: absoluteUrl(`/api/public/products/${p.id}`),
      markdown: absoluteUrl(`/api/public/products/${p.id}?format=md`),
    },
  }));
}

const blockToText = (block: ManualBlock): string => {
  switch (block.type) {
    case 'heading':
      return `#### ${block.text}`;
    case 'paragraph':
      return block.text;
    case 'list':
      return block.items.map((i) => `- ${i}`).join('\n');
    case 'steps':
      return block.items.map((i, n) => `${n + 1}. ${i}`).join('\n');
    case 'callout':
      return `> **${block.tone === 'warning' ? 'Atenção' : 'Dica'}: ${block.title}** ${block.text}`;
    case 'table': {
      const head = `| ${block.headers.join(' | ')} |\n| ${block.headers.map(() => '---').join(' | ')} |`;
      const rows = block.rows.map((r) => `| ${r.join(' | ')} |`).join('\n');
      return [block.caption ? `**${block.caption}**` : '', head, rows].filter(Boolean).join('\n');
    }
    case 'image':
      return block.caption || block.alt ? `*Imagem: ${block.caption || block.alt}*` : '';
  }
};

const manualToText = (manual: ProductManual | null) =>
  manual && manual.sections.length
    ? {
        title: manual.title,
        sections: manual.sections.map((s) => ({
          title: s.title,
          text: s.blocks.map(blockToText).filter(Boolean).join('\n\n'),
        })),
      }
    : null;

/** Everything public about one product, in a stable shape for agents, assistive software and the text page. */
export async function getProductDocument(productId: string): Promise<ProductDocument | null> {
  'use cache';
  cacheLife('minutes');

  const [p, assembly, manual] = await Promise.all([
    getPublicProduct(productId),
    getAssembly(productId),
    getManual(productId),
  ]);
  if (!p) return null;

  const hasManual = Boolean(manual && (manual.sections.length > 0 || manual.pdfUrl));
  const hasAssembly = Boolean(assembly && assembly.steps.length > 0);
  const specs = Array.isArray(p.technical?.specs) ? (p.technical.specs as { name?: string; value?: string; unit?: string | null }[]) : [];

  return {
    id: p.id,
    name: p.name,
    brand: p.brand.name,
    model: p.model,
    code: p.code,
    category: labelOf(CATEGORIES, p.category),
    subcategory: p.subcategory ? labelOf(SUBCATEGORIES[p.category] ?? [], p.subcategory) : null,
    description: p.description,
    updatedAt: p.updatedAt,
    links: linksFor(p.id, { assembly: hasAssembly, manual: hasManual }),
    images: [p.imgUrl, ...p.gallery].filter((u): u is string => Boolean(u)),
    model3dUrl: p.model3dUrl,
    highlights: (p.information?.cards ?? []).map((c) => ({ title: c.title, description: c.description })),
    technical: p.technical
      ? {
          material: p.technical.material,
          dimensions: p.technical.dimensions,
          weightKg: p.technical.weightKg,
          specs: specs
            .filter((s) => s?.name && s.value)
            .map((s) => ({ name: specTypeLabel(s.name!), value: s.unit ? `${s.value} ${s.unit}` : String(s.value) })),
        }
      : null,
    assembly: hasAssembly && assembly
      ? {
          title: assembly.title,
          description: assembly.description,
          steps: assembly.steps.map((s, i) => ({ number: i + 1, title: s.name, description: s.description, imageUrl: s.imageUrl })),
        }
      : null,
    manuals: p.manuals.map((m) => ({
      title: m.title,
      type: labelOf(DOCUMENT_TYPES, m.documentType),
      language: labelOf(LANGUAGES, m.language),
      version: m.version,
      url: m.fileUrl,
    })),
    videos: p.videos.map((v) => ({ title: v.title, url: v.url })),
    manualText: manualToText(manual),
  };
}

/** Plain Markdown version of a product: headings, lists and tables only, no layout. */
export function productToMarkdown(doc: ProductDocument): string {
  const out: string[] = [`# ${doc.name}`, ''];
  const facts = [
    `- **Marca:** ${doc.brand}`,
    doc.model && `- **Modelo:** ${doc.model}`,
    `- **Código:** ${doc.code}`,
    `- **Categoria:** ${doc.category}${doc.subcategory ? ` › ${doc.subcategory}` : ''}`,
    `- **Página do produto:** ${doc.links.page}`,
    `- **Versão em texto:** ${doc.links.text}`,
  ].filter(Boolean);
  out.push(...(facts as string[]), '');
  if (doc.description) out.push('## Descrição', '', doc.description, '');
  if (doc.highlights.length) {
    out.push('## Destaques', '');
    for (const h of doc.highlights) out.push(`- **${h.title}**${h.description ? `: ${h.description}` : ''}`);
    out.push('');
  }
  if (doc.technical) {
    const t = doc.technical;
    const rows = [
      ...t.specs.map((s) => [s.name, s.value]),
      t.material ? ['Material', t.material] : null,
      t.dimensions ? ['Dimensões', t.dimensions] : null,
      t.weightKg != null ? ['Peso', `${t.weightKg} kg`] : null,
    ].filter((r): r is string[] => Boolean(r));
    if (rows.length) {
      out.push('## Ficha técnica', '', '| Item | Valor |', '| --- | --- |', ...rows.map(([k, v]) => `| ${k} | ${v} |`), '');
    }
  }
  if (doc.assembly) {
    out.push(`## Montagem: ${doc.assembly.title}`, '');
    if (doc.assembly.description) out.push(doc.assembly.description, '');
    for (const s of doc.assembly.steps) out.push(`${s.number}. **${s.title}**${s.description ? `: ${s.description}` : ''}`);
    out.push('');
  }
  if (doc.videos.length) {
    out.push('## Vídeos', '', ...doc.videos.map((v) => `- [${v.title}](${v.url})`), '');
  }
  if (doc.manuals.length) {
    out.push('## Documentos (PDF)', '', ...doc.manuals.map((m) => `- [${m.title}](${m.url}) (${m.type}, ${m.language}${m.version ? `, versão ${m.version}` : ''})`), '');
  }
  if (doc.manualText) {
    out.push(`## Manual: ${doc.manualText.title}`, '');
    for (const s of doc.manualText.sections) out.push(`### ${s.title}`, '', s.text, '');
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

export function catalogToMarkdown(items: CatalogItem[]): string {
  if (!items.length) return '# Manuais digitais\n\nNenhum produto encontrado.\n';
  return [
    '# Manuais digitais',
    '',
    `${items.length} produto(s) publicado(s).`,
    '',
    ...items.map(
      (p) =>
        `- **${p.name}** (${p.brand}${p.model ? `, modelo ${p.model}` : ''}, código ${p.code}) · ${SHOWCASE_LABELS[p.category]} · [página](${p.links.page}) · [texto](${p.links.text}) · [markdown](${p.links.markdown})`,
    ),
    '',
  ].join('\n');
}

export const MAX_QUESTION = 300;

/** Answers a question about a product using only its own content (same engine as "Pergunte ao Lucca"). */
export async function askProduct(productId: string, question: string) {
  const [product, assembly] = await Promise.all([getPublicProduct(productId), getAssembly(productId)]);
  if (!product) return null;
  const m = product.manuals.find((x) => x.documentType === 'USER_MANUAL') ?? product.manuals[0];
  const pdfUrl = m?.fileUrl ?? null;
  const manual = pdfUrl ? await getManualChunks(pdfUrl) : [];
  return answerQuestion(question, product, assembly, manual, pdfUrl);
}
