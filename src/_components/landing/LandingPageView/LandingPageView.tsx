import styles from "@/_components/shared/LandingPage.module.css";
import type { ProductSummary } from "@/_data/products";
import MaterialRegistry from "@/_components/shared/MaterialRegistry/MaterialRegistry";
import LpHeader from "@/_components/landing/LpHeader/LpHeader";
import Hero from "@/_components/landing/Hero/Hero";
import Problem from "@/_components/landing/Problem/Problem";
import ImpactCalculator from "@/_components/landing/ImpactCalculator/ImpactCalculator";
import Solution from "@/_components/landing/Solution/Solution";
import Accessibility from "@/_components/landing/Accessibility/Accessibility";
import Brand from "@/_components/landing/Brand/Brand";
import Sustainability from "@/_components/landing/Sustainability/Sustainability";
import Business from "@/_components/landing/Business/Business";
import HowItWorks from "@/_components/landing/HowItWorks/HowItWorks";
import Catalog from "@/_components/landing/Catalog/Catalog";
import Contact from "@/_components/landing/Contact/Contact";
import LpFooter from "@/_components/landing/LpFooter/LpFooter";
import WaveDivider from "@/_components/landing/WaveDivider/WaveDivider";
import BrandBand from "@/_components/landing/BrandBand/BrandBand";
import LogoMarquee from "@/_components/landing/LogoMarquee/LogoMarquee";
import ReadAloud from "@/_components/shared/ReadAloud/ReadAloud";

type LandingPageViewProps = {
    products: ProductSummary[];
};

// Whole landing page (pt-BR). Each section holds its own texts.
export default function LandingPageView({ products }: LandingPageViewProps) {
    return (
        <div className={styles["landing"]}>
            <MaterialRegistry />
            <LpHeader />
            <main id="conteudo" className={styles["landing__main"]}>
                <Hero />
                <WaveDivider from="var(--lp-surface)" to="var(--lp-bg)" />
                <Problem />
                <WaveDivider from="var(--lp-bg)" to="var(--lp-surface)" flip />
                <ImpactCalculator />
                <WaveDivider from="var(--lp-surface)" to="var(--lp-bg)" />
                <Solution />
                <WaveDivider from="var(--lp-bg)" to="var(--lp-surface-dark)" accent="var(--lp-brand-blue)" flip />
                <Accessibility />
                <WaveDivider from="var(--lp-surface-dark)" to="var(--lp-bg)" accent="var(--lp-brand-blue)" />
                <Brand />
                <BrandBand />
                <LogoMarquee />
                <WaveDivider from="var(--lp-bg)" to="var(--lp-surface)" flip />
                <Sustainability />
                <WaveDivider from="var(--lp-surface)" to="var(--lp-bg)" />
                <Business />
                <WaveDivider from="var(--lp-bg)" to="var(--lp-surface)" flip />
                <HowItWorks />
                <WaveDivider from="var(--lp-surface)" to="var(--lp-bg)" />
                <Catalog products={products} />
                <WaveDivider from="var(--lp-bg)" to="var(--lp-surface-dark)" accent="var(--lp-brand-blue)" flip />
                <Contact />
            </main>
            <LpFooter />
            <ReadAloud lang="pt-BR" />
        </div>
    );
}
