import type { Metadata } from "next";

type ProductPageProps = { params: Promise<{ productId: string }> };

/** Builds generateMetadata for a product sub-page: its title plus a canonical link to that exact sub-page. */
export function productPageMetadata(title: string, subpath: string, extra: Metadata = {}) {
  return async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
    const { productId } = await params;
    return { ...extra, title, alternates: { canonical: `/produtos/${encodeURIComponent(productId)}${subpath}` } };
  };
}
