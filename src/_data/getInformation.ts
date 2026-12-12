import { cacheLife } from 'next/cache';
import { getPublicProduct } from './publicProduct';

export type InformationFeatureIcon = 'light' | 'bolt' | 'gauge' | 'reverse';

export type InformationFeature = {
  id: number;
  icon: InformationFeatureIcon;
  text: string;
};

export type GalleryImage = {
  id: number;
  imageUrl: string | null;
  alt: string;
  is360?: boolean;
};

export type ProductInformation = {
  title: string;
  productName: string;
  description: string;
  gallery: GalleryImage[];
  features: InformationFeature[];
};

const ICON_MAP: Record<string, InformationFeatureIcon> = {
  lightbulb: 'light',
  zap: 'bolt',
  battery: 'gauge',
  clock: 'gauge',
  ruler: 'gauge',
  thermometer: 'gauge',
};

export async function getInformation(productId: string): Promise<ProductInformation | null> {
  'use cache';
  cacheLife('minutes');

  try {
    const p = await getPublicProduct(productId);
    if (!p) return null;

    const urls = [...new Set([p.imgUrl, ...p.gallery].filter((u): u is string => !!u))];
    const gallery: GalleryImage[] = urls.length
      ? urls.map((imageUrl, i) => ({
          id: i + 1,
          imageUrl,
          alt: i === 0 ? p.name : `${p.name} (imagem ${i + 1})`,
          is360: i === 0 && !!p.model3dUrl,
        }))
      : [{ id: 1, imageUrl: null, alt: p.name }];

    const features: InformationFeature[] = (p.information?.cards ?? []).map((c) => ({
      id: c.id,
      icon: ICON_MAP[c.icon ?? ''] ?? 'light',
      text: c.description ? `${c.title}: ${c.description}` : c.title,
    }));

    return {
      title: p.information?.title ?? p.name,
      productName: p.name,
      description: p.information?.description ?? p.description ?? '',
      gallery,
      features,
    };
  } catch (err) {
    console.error('getInformation error:', err);
    return null;
  }
}