import { productPageMetadata } from "@/_components/product/lib/productPageMetadata";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import LuccaLoader from "@/_components/shared/LuccaLoader/LuccaLoader";
import { getProductDocument } from "@/_data/publicCatalog";
import { getManual, type ManualBlock } from "@/_data/getManual";
import styles from "./page.module.css";

export const instant = false;

export const generateMetadata = productPageMetadata("Versão em texto", "/texto", {
  description: "Todas as informações do produto em uma página de texto simples, pensada para leitores de tela.",
});

type PageProps = { params: Promise<{ productId: string }> };

export default function TextVersionPage({ params }: PageProps) {
  return (
    <Suspense fallback={<LuccaLoader />}>
      <TextVersion params={params} />
    </Suspense>
  );
}

function ManualBlockView({ block }: { block: ManualBlock }) {
  switch (block.type) {
    case "heading":
      return <h4 className={styles["text-version__subheading"]}>{block.text}</h4>;
    case "paragraph":
      return <p className={styles["text-version__text"]}>{block.text}</p>;
    case "list":
      return (
        <ul className={styles["text-version__list"]}>
          {block.items.map((item, i) => <li key={i}>{item}</li>)}
        </ul>
      );
    case "steps":
      return (
        <ol className={styles["text-version__list"]}>
          {block.items.map((item, i) => <li key={i}>{item}</li>)}
        </ol>
      );
    case "callout":
      return (
        <p className={styles["text-version__callout"]}>
          <strong>{block.tone === "warning" ? "Atenção" : "Dica"}: {block.title}.</strong> {block.text}
        </p>
      );
    case "table":
      return (
        <table className={styles["text-version__table"]}>
          {block.caption ? <caption className={styles["text-version__caption"]}>{block.caption}</caption> : null}
          <thead>
            <tr>{block.headers.map((h, i) => <th key={i} scope="col" className={styles["text-version__cell"]}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {block.rows.map((row, r) => (
              <tr key={r}>{row.map((cell, c) => <td key={c} className={styles["text-version__cell"]}>{cell}</td>)}</tr>
            ))}
          </tbody>
        </table>
      );
    case "image":
      return block.caption || block.alt ? <p className={styles["text-version__text"]}>Imagem: {block.caption || block.alt}</p> : null;
  }
}

async function TextVersion({ params }: PageProps) {
  const { productId } = await params;
  const [doc, manual] = await Promise.all([getProductDocument(productId), getManual(productId)]);
  if (!doc) notFound();

  const t = doc.technical;
  const techRows = t
    ? [
        ...t.specs.map((s) => [s.name, s.value]),
        t.material ? ["Material", t.material] : null,
        t.dimensions ? ["Dimensões", t.dimensions] : null,
        t.weightKg != null ? ["Peso", `${t.weightKg} kg`] : null,
      ].filter((r): r is string[] => Boolean(r))
    : [];
  const manualSections = manual?.sections ?? [];

  const parts = [
    doc.description && { id: "descricao", title: "Descrição" },
    doc.highlights.length > 0 && { id: "destaques", title: "Destaques" },
    techRows.length > 0 && { id: "ficha-tecnica", title: "Ficha técnica" },
    doc.assembly && { id: "montagem", title: "Montagem passo a passo" },
    doc.videos.length > 0 && { id: "videos", title: "Vídeos" },
    doc.manuals.length > 0 && { id: "documentos", title: "Documentos em PDF" },
    manualSections.length > 0 && { id: "manual", title: "Manual" },
    { id: "outros-formatos", title: "Outros formatos" },
  ].filter((p): p is { id: string; title: string } => Boolean(p));

  return (
    <section className={styles["text-version"]} aria-labelledby="text-version-title">
      <div className={styles["text-version__container"]}>
        <div className={styles["text-version__header"]}>
          <p className={styles["text-version__eyebrow"]}>Versão em texto</p>
          <h1 id="text-version-title" className={styles["text-version__title"]}>{doc.name}</h1>
          <dl className={styles["text-version__facts"]}>
            <div className={styles["text-version__fact"]}><dt>Marca</dt><dd>{doc.brand}</dd></div>
            {doc.model ? <div className={styles["text-version__fact"]}><dt>Modelo</dt><dd>{doc.model}</dd></div> : null}
            <div className={styles["text-version__fact"]}><dt>Código</dt><dd>{doc.code}</dd></div>
            <div className={styles["text-version__fact"]}>
              <dt>Categoria</dt>
              <dd>{doc.subcategory ? `${doc.category} › ${doc.subcategory}` : doc.category}</dd>
            </div>
          </dl>
        </div>

        <nav className={styles["text-version__toc"]} aria-labelledby="text-version-toc">
          <h2 id="text-version-toc" className={styles["text-version__heading"]}>Nesta página</h2>
          <ul className={styles["text-version__list"]}>
            {parts.map((p) => (
              <li key={p.id}><a className={styles["text-version__link"]} href={`#${p.id}`}>{p.title}</a></li>
            ))}
          </ul>
        </nav>

        {doc.description ? (
          <div className={styles["text-version__part"]}>
            <h2 id="descricao" className={styles["text-version__heading"]}>Descrição</h2>
            <p className={styles["text-version__text"]}>{doc.description}</p>
          </div>
        ) : null}

        {doc.highlights.length > 0 ? (
          <div className={styles["text-version__part"]}>
            <h2 id="destaques" className={styles["text-version__heading"]}>Destaques</h2>
            <ul className={styles["text-version__list"]}>
              {doc.highlights.map((h, i) => (
                <li key={i}><strong>{h.title}</strong>{h.description ? `: ${h.description}` : ""}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {techRows.length > 0 ? (
          <div className={styles["text-version__part"]}>
            <h2 id="ficha-tecnica" className={styles["text-version__heading"]}>Ficha técnica</h2>
            <table className={styles["text-version__table"]}>
              <caption className={styles["text-version__caption"]}>Especificações de {doc.name}</caption>
              <tbody>
                {techRows.map(([k, v], i) => (
                  <tr key={i}>
                    <th scope="row" className={styles["text-version__cell"]}>{k}</th>
                    <td className={styles["text-version__cell"]}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {doc.assembly ? (
          <div className={styles["text-version__part"]}>
            <h2 id="montagem" className={styles["text-version__heading"]}>Montagem passo a passo</h2>
            {doc.assembly.description ? <p className={styles["text-version__text"]}>{doc.assembly.description}</p> : null}
            <ol className={styles["text-version__list"]}>
              {doc.assembly.steps.map((s) => (
                <li key={s.number}><strong>{s.title}</strong>{s.description ? `: ${s.description}` : ""}</li>
              ))}
            </ol>
          </div>
        ) : null}

        {doc.videos.length > 0 ? (
          <div className={styles["text-version__part"]}>
            <h2 id="videos" className={styles["text-version__heading"]}>Vídeos</h2>
            <ul className={styles["text-version__list"]}>
              {doc.videos.map((v, i) => (
                <li key={i}><a className={styles["text-version__link"]} href={v.url} rel="noopener noreferrer">{v.title}</a></li>
              ))}
            </ul>
          </div>
        ) : null}

        {doc.manuals.length > 0 ? (
          <div className={styles["text-version__part"]}>
            <h2 id="documentos" className={styles["text-version__heading"]}>Documentos em PDF</h2>
            <ul className={styles["text-version__list"]}>
              {doc.manuals.map((m, i) => (
                <li key={i}>
                  <a className={styles["text-version__link"]} href={m.url} rel="noopener noreferrer">{m.title}</a>
                  {` (${m.type}, ${m.language}${m.version ? `, versão ${m.version}` : ""}, PDF)`}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {manualSections.length > 0 ? (
          <div className={styles["text-version__part"]}>
            <h2 id="manual" className={styles["text-version__heading"]}>Manual{manual?.title ? `: ${manual.title}` : ""}</h2>
            {manualSections.map((section) => (
              <div key={section.id} className={styles["text-version__manual-section"]}>
                <h3 className={styles["text-version__subheading"]}>{section.title}</h3>
                {section.blocks.map((block, i) => <ManualBlockView key={i} block={block} />)}
              </div>
            ))}
          </div>
        ) : null}

        <div className={styles["text-version__part"]}>
          <h2 id="outros-formatos" className={styles["text-version__heading"]}>Outros formatos</h2>
          <ul className={styles["text-version__list"]}>
            <li><a className={styles["text-version__link"]} href={`/produtos/${doc.id}`}>Página interativa do produto</a></li>
            <li><a className={styles["text-version__link"]} href={`/api/public/products/${doc.id}?format=md`}>Texto em Markdown</a></li>
            <li><a className={styles["text-version__link"]} href={`/api/public/products/${doc.id}`}>Dados em JSON</a></li>
          </ul>
        </div>
      </div>
    </section>
  );
}
