import Image from 'next/image';
import Link from 'next/link';
import styles from '@/_components/landing/LpHeader/LpHeader.module.css';
import headerLogo from '@/_assets/image/header_logo.svg';
import NotificationBell, { type NotificationItem } from '@/_components/panel/notifications/NotificationBell/NotificationBell';
import UserMenu from '@/_components/panel/layout/UserMenu/UserMenu';
import { PanelHelp } from '@/_components/panel/layout/PanelHelp/PanelHelp';
import ContrastToggle from '@/_components/shared/ContrastToggle/ContrastToggle';
import LanguageMenu from '@/_components/shared/LanguageMenu/LanguageMenu';
import VLibrasButton from '@/_components/shared/VLibrasButton/VLibrasButton';

interface PanelHeaderProps {
    user: { firstName: string; lastName: string; email: string };
    notifications: NotificationItem[];
    unreadCount: number;
}

// User panel header: same structure and styles as the landing and product headers
// (container 4% / 6% / 1140px, brand bar on top, 44px actions), with the same contrast, language and
// Libras controls.
export default function PanelHeader({ user, notifications, unreadCount }: PanelHeaderProps) {
    return (
        <header className={styles['lp-header']}>
            <div className={styles['lp-header__bar']} aria-hidden="true"></div>
            <div className={styles['lp-header__container']}>
                <Link className={`${styles['lp-header__brand']} ${styles['lp-header__brand--panel']}`} href="/inicio" aria-label="Manual digital, ir para a página inicial">
                    <Image className={styles['lp-header__logo']} src={headerLogo} alt="Manual digital" width={150} height={25} />
                </Link>
                <div className={`${styles['lp-header__actions']} ${styles['lp-header__actions--panel']}`}>
                    <ContrastToggle />
                    <LanguageMenu />
                    <VLibrasButton />
                    <NotificationBell notifications={notifications} unreadCount={unreadCount} />
                    <PanelHelp />
                    <UserMenu name={`${user.firstName} ${user.lastName}`} email={user.email} />
                </div>
            </div>
        </header>
    );
}
