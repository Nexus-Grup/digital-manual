import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';

export const instant = false;

// Public route (outside the panel): /qr/a1b2c3d4e5f6  ->  /produtos/{productId}
export default async function QrRedirectPage({ params }: { params: Promise<{ qrId: string }> }) {
  const { qrId } = await params;

  if (!/^[0-9a-f]{12}$/.test(qrId)) notFound();

  const qr = await prisma.productQrCode.findFirst({
    where: { url: { endsWith: `/qr/${qrId}` }, isActive: true },
    select: { productId: true },
  });

  if (!qr) notFound();

  redirect(`/produtos/${qr.productId}`);
}