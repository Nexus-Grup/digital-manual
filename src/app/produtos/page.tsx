import type { Metadata } from "next";
import { Suspense } from "react";
import landingStyles from "@/_components/shared/LandingPage.module.css";
import MaterialRegistry from "@/_components/shared/MaterialRegistry/MaterialRegistry";
import ProductHeader, { ProductHeaderFallback } from "@/_components/product/ProductHeader/ProductHeader";
import ProductSearchView, { ProductSearchFallback } from "@/_components/productSearch/ProductSearchView/ProductSearchView";

export const metadata: Metadata = {
    title: "Encontre o manual do seu produto | Manual digital",
    description:
        "Pesquise pelo nome, modelo ou código e abra o manual digital do seu produto, com vídeos, Libras e leitura em voz alta.",
    alternates: { canonical: "/produtos" },
};

// Public product search: besides the QR Code on the box, users can find any manual here.
export default function ProductsPage({ searchParams }: PageProps<"/produtos">) {
    return (
        <div className={landingStyles["landing"]}>
            <MaterialRegistry />
            <Suspense fallback={<ProductHeaderFallback />}>
                <ProductHeader showMenu={false} />
            </Suspense>
            <main id="conteudo" className={landingStyles["landing__main"]}>
                <Suspense fallback={<ProductSearchFallback />}>
                    <ProductSearchView searchParams={searchParams} />
                </Suspense>
            </main>
        </div>
    );
}
