import 'server-only';
import { prisma } from '@/lib/prisma';
import { parseProductId, productVisibility } from './publicProduct';

export type PublicAudio = { url: string; productName: string };

/** Product audio: prefers POWER_ON, then IN_USE. Returns null if there is none. */
export async function getAudios(productId: string): Promise<PublicAudio | null> {
  const id = parseProductId(productId);
  if (!id) return null;

  const audio = await prisma.productAudio.findFirst({
    where: { productId: id, product: productVisibility },
    orderBy: [{ audioType: 'asc' }, { id: 'asc' }],
    select: { audioUrl: true, product: { select: { name: true } } },
  });

  return audio ? { url: audio.audioUrl, productName: audio.product.name } : null;
}