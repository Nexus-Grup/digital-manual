import { CreateUserAdmin } from "@/_components/panel/platform/CreateUserAdmin/CreateUserAdmin";
import styles from "@/_components/panel/platform/shared/Users.module.css";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Novo usuário" };

export default function NewUserPage() {
  return (
    <main id="conteudo" className={styles.container_main}>
      <CreateUserAdmin />
    </main>
  );
}