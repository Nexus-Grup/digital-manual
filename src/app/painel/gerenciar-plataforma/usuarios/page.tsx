import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { UsersSelects, UsersSearch } from "@/_components/panel/platform/UsersFilters/UsersFilters";
import Link from "next/link";
import { Plus } from "lucide-react";
import { UsersStats } from "@/_components/panel/platform/UsersStats/UsersStats";
import { UsersTable } from "@/_components/panel/platform/UsersTable/UsersTable";
import styles from "@/_components/panel/platform/shared/Users.module.css";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Usuários da plataforma" };

const NEW_USER_HREF = "/painel/gerenciar-plataforma/usuarios/novo";

type SearchParams = Promise<{ q?: string; filter?: string; company?: string }>;

// Loads the companies for the dropdown (rendered inside Suspense)
async function Toolbar() {
  const companies = await prisma.company.findMany({
    where: { isActive: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className={styles.toolbar}>
      <UsersSelects companies={companies} />
      <Link href={NEW_USER_HREF} className={styles.createButton}>
        <Plus size={14} aria-hidden /> Criar usuário
      </Link>
    </div>
  );
}

export default function UsersPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main id="conteudo" className={styles.page}>
      <h1 className={styles.title}>Usuários da plataforma</h1>
      <p className={styles.subtitle}>Gerencie os perfis da sua plataforma.</p>

      <Suspense fallback={<div className={styles.toolbar} />}>
        <Toolbar />
      </Suspense>

      <Suspense fallback={<p className={styles.muted}>Carregando os números...</p>}>
        <UsersStats />
      </Suspense>

      <div className={styles.searchRow}>
        <Suspense fallback={null}>
          <UsersSearch />
        </Suspense>
      </div>

      <h2 className={styles.sectionTitle}>Todos os usuários da plataforma</h2>

      <Suspense fallback={<p className={styles.muted}>Carregando usuários...</p>}>
        <UsersTable searchParams={searchParams} />
      </Suspense>
    </main>
  );
}