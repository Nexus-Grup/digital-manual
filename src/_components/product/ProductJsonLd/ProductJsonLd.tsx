import { getProductDocument } from "@/_data/publicCatalog";
import { absoluteUrl } from "@/lib/siteUrl";

/** schema.org Product, HowTo (assembly steps) and BreadcrumbList for search engines and agents. Renders no visible UI. */
export default async function ProductJsonLd({ productId }: { productId: string }) {
  const doc = await getProductDocument(productId);
  if (!doc) return null;

  const graph: Record<string, unknown>[] = [
    {
      "@type": "Product",
      "@id": `${doc.links.page}#product`,
      name: doc.name,
      description: doc.description ?? undefined,
      sku: doc.code,
      mpn: doc.model ?? undefined,
      category: doc.subcategory ? `${doc.category} > ${doc.subcategory}` : doc.category,
      brand: { "@type": "Brand", name: doc.brand },
      image: doc.images.length ? doc.images : undefined,
      url: doc.links.page,
      additionalProperty: doc.technical?.specs.map((s) => ({ "@type": "PropertyValue", name: s.name, value: s.value })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Início", item: absoluteUrl("/inicio") },
        { "@type": "ListItem", position: 2, name: "Manuais", item: absoluteUrl("/produtos") },
        { "@type": "ListItem", position: 3, name: doc.name, item: doc.links.page },
      ],
    },
  ];

  if (doc.assembly) {
    graph.push({
      "@type": "HowTo",
      name: `${doc.assembly.title} - ${doc.name}`,
      description: doc.assembly.description || undefined,
      url: doc.links.assembly ?? undefined,
      about: { "@id": `${doc.links.page}#product` },
      step: doc.assembly.steps.map((s) => ({
        "@type": "HowToStep",
        position: s.number,
        name: s.title,
        text: s.description || s.title,
        image: s.imageUrl ?? undefined,
      })),
    });
  }

  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
