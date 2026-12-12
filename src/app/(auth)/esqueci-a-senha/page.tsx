import type { Metadata } from 'next';
import ForgotPasswordForm from '@/_components/auth/ForgotPasswordForm/ForgotPasswordForm';
import styles from '@/_components/auth/shared/PasswordRecovery.module.css';

export const metadata: Metadata = { title: 'Esqueci minha senha | Manual digital' };

export default function ForgotPasswordPage() {
  return (
    <main id="conteudo" className={styles.page}>
      <ForgotPasswordForm />
    </main>
  );
}