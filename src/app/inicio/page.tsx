import type { Metadata } from "next";
import LandingPageView from "@/_components/landing/LandingPageView/LandingPageView";
import { getProducts } from "@/_data/products";
import SiteJsonLd from "@/_components/shared/SiteJsonLd/SiteJsonLd";

export const metadata: Metadata = {
    title: "Manual digital | O manual do futuro: interativo, acessível e sustentável",
    description:
        "Troque manuais de papel confusos por manuais digitais em 3D, acessíveis e via QR Code. Para quem monta, um guia intuitivo; para marcas, menos custo, metas ESG e menos chamados no SAC.",
    alternates: { canonical: "/inicio" },
};

export default async function LandingPage() {
    const { products } = await getProducts();
    return (
        <>
            <SiteJsonLd />
            <LandingPageView products={products} />
        </>
    );
}
