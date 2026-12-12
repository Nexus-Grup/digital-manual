import styles from "./TextVersionLink.module.css";

/** Second Tab stop of the product pages, hidden until focused: leads screen reader users to the plain text version. */
export default function TextVersionLink({ productId }: { productId: string }) {
  return (
    <a className={styles["text-version-link"]} href={`/produtos/${productId}/texto`}>
      Ir para a versão em texto
    </a>
  );
}
