import { notFound, redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { canAccessCompanyArea } from '@/lib/companyAccess';
import { CompanyForm } from '@/_components/panel/companies/CompanyForm/CompanyForm';
import styles from "@/_components/panel/companies/shared/Companies.module.css"

export const instant = false;

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Nova empresa" };

export default async function NewCompanyPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/entrar');

  if (!(await canAccessCompanyArea(user))) notFound();

  return (
    <div className={styles.container_main_page}>
        <CompanyForm mode="create" />
    </div>
  );
}