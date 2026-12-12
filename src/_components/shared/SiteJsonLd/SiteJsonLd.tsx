import { absoluteUrl } from "@/lib/siteUrl";

/** schema.org Organization + WebSite (with the product search as SearchAction) for the landing page. Renders no visible UI. */
export default function SiteJsonLd() {
  const graph = [
    {
      "@type": "Organization",
      "@id": absoluteUrl("/#organization"),
      name: "Manual digital",
      url: absoluteUrl("/inicio"),
      logo: absoluteUrl("/opengraph-image"),
      description:
        "Manuais digitais interativos, acessíveis e sustentáveis: montagem em 3D, Libras, leitura em voz alta e acesso pelo QR Code da embalagem.",
    },
    {
      "@type": "WebSite",
      "@id": absoluteUrl("/#website"),
      name: "Manual digital",
      url: absoluteUrl("/inicio"),
      inLanguage: "pt-BR",
      publisher: { "@id": absoluteUrl("/#organization") },
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${absoluteUrl("/produtos")}?busca={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
  ];
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
