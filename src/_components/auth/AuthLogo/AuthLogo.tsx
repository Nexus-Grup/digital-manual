import Image from 'next/image';
import styles from '@/_components/auth/shared/Auth.module.css';
import Lucca from '@/_assets/image/lucca.svg';

export default function AuthLogo() {
  return (
    <div className={styles.logo}>
      <Image src={Lucca} alt="" width={286} priority />
    </div>
  );
}