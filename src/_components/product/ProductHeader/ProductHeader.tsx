import Image from "next/image";
import Link from "next/link";
import styles from "@/_components/landing/LpHeader/LpHeader.module.css";
import headerLogo from "@/_assets/image/header_logo.svg";
import ContrastToggle from "@/_components/shared/ContrastToggle/ContrastToggle";
import SiteMenu from "@/_components/product/SiteMenu/SiteMenu";
import LanguageMenu from "@/_components/shared/LanguageMenu/LanguageMenu";
import VLibrasButton from "@/_components/shared/VLibrasButton/VLibrasButton";
import type { ProductSections } from "@/_data/productSections";

const HOME_HREF = "/produtos";

function Logo() {
    return <Image className={styles["lp-header__logo"]} src={headerLogo} alt="Manual digital" width={150} height={25} />;
}

// Product pages header: same structure and styles as the landing page header (LpHeader).
// Other languages come from automatic translation (LanguageMenu).
/**
 * sections: on a product page, hides menu links to pages the product has no content for.
 * showMenu: false on the product list (/produtos), where the menu would only link to the page itself.
 */
export default function ProductHeader({ sections, showMenu = true }: { sections?: ProductSections; showMenu?: boolean }) {
    return (
        <header className={styles["lp-header"]}>
            <div className={styles["lp-header__bar"]} aria-hidden="true"></div>
            <div className={styles["lp-header__container"]}>
                <Link className={styles["lp-header__brand"]} href={HOME_HREF} aria-label="Manual digital, ver todos os produtos">
                    <Logo />
                </Link>
                <div className={styles["lp-header__actions"]}>
                    <ContrastToggle />
                    <LanguageMenu />
                    <VLibrasButton />
                    {showMenu && <SiteMenu sections={sections} />}
                </div>
            </div>
        </header>
    );
}

// Static shell shown while the header renders: same bar and height, so there is no layout shift.
export function ProductHeaderFallback() {
    return (
        <header className={styles["lp-header"]}>
            <div className={styles["lp-header__bar"]} aria-hidden="true"></div>
            <div className={styles["lp-header__container"]}>
                <Link className={styles["lp-header__brand"]} href={HOME_HREF}>
                    <Logo />
                </Link>
            </div>
        </header>
    );
}
