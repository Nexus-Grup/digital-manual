import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import ProductHeader, { ProductHeaderFallback } from "@/_components/product/ProductHeader/ProductHeader";
import HubButton from "@/_components/product/HubButton/HubButton";
import VideoShell from "@/_components/product/VideoShell/VideoShell";
import { VideosProvider } from "@/_components/product/context/VideosContext";
import { getVideos } from "@/_data/getVideos";
import { getAudios } from "@/_data/getAudios";
import { getProductSections } from "@/_data/productSections";
import ReadAloud from "@/_components/shared/ReadAloud/ReadAloud";
import TextVersionLink from "@/_components/product/TextVersionLink/TextVersionLink";
import ProductJsonLd from "@/_components/product/ProductJsonLd/ProductJsonLd";
import { getProductDocument } from "@/_data/publicCatalog";
import styles from "./layout.module.css";

const FALLBACK_DESCRIPTION = "Manual digital do produto: montagem passo a passo, manual com busca, informações e vídeos.";

/** Product name in every page title (search results and the title screen readers announce) plus machine-readable alternates. */
export async function generateMetadata({ params }: LayoutProps<"/produtos/[productId]">): Promise<Metadata> {
  const { productId } = await params;
  const doc = await getProductDocument(productId).catch(() => null);
  if (!doc) return { title: { default: "Manual digital", template: "%s | Manual digital" }, description: FALLBACK_DESCRIPTION };

  const title = `${doc.name} | Manual digital`;
  const description = (doc.description ?? `Manual digital de ${doc.name} (${doc.brand}): montagem passo a passo, ficha técnica, manual e vídeos.`).slice(0, 160);
  const images = doc.images.slice(0, 1).map((url) => ({ url, alt: doc.name }));
  return {
    title: { default: title, template: `%s · ${title}` },
    description,
    alternates: {
      canonical: doc.links.page,
      types: { "text/markdown": doc.links.markdown, "application/json": doc.links.json },
    },
    openGraph: {
      type: "website",
      siteName: "Manual digital",
      locale: "pt_BR",
      title,
      description,
      url: doc.links.page,
      ...(images.length ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(images.length ? { images } : {}),
    },
  };
}

async function AgentExtras({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  return (
    <>
      <TextVersionLink productId={productId} />
      <ProductJsonLd productId={productId} />
    </>
  );
}

export const instant = false;

async function VideosLoader({
  params,
  children,
}: {
  params: Promise<{ productId: string }>;
  children: ReactNode;
}) {
  const { productId } = await params;
  const [videos, audio] = await Promise.all([
    getVideos(productId),
    getAudios(productId),
  ]);

  return (
    <VideoShell
      videos={videos}
      audioUrl={audio?.url ?? null}
      productName={audio?.productName}
      productId={productId}
    >
      {children}
    </VideoShell>
  );
}

// Header and hub bar only link to the pages this product has content for (no 404 from the menu).
async function ProductHeaderLoader({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  return <ProductHeader sections={await getProductSections(productId)} />;
}

async function HubLoader({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  return <HubButton sections={await getProductSections(productId)} />;
}

export default function RootLayout({
  children,
  params,
}: LayoutProps<"/produtos/[productId]">) {
  return (
    <main id="conteudo" className={`container-global ${styles.app}`}>
      <Suspense fallback={null}>
        <AgentExtras params={params} />
      </Suspense>
      <VideosProvider>
        <Suspense fallback={<ProductHeaderFallback />}>
          <ProductHeaderLoader params={params} />
        </Suspense>
        <div className={styles.stage}>
          <Suspense fallback={null}>
            <VideosLoader params={params}>{children}</VideosLoader>
          </Suspense>
        </div>
        <Suspense fallback={null}>
          <HubLoader params={params} />
        </Suspense>
        <ReadAloud lang="pt-BR" />
      </VideosProvider>
    </main>
  );
}