import { cacheLife } from "next/cache";
import type { ProductCategory } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { normalizeText } from "@/lib/text";
import { productVisibility } from "@/_data/publicProduct";
import type { ShowcaseCategory, ShowcaseSubcategory } from "@/_data/showcase";

export * from "@/_data/showcase";

export type ProductSummary = {
    id: string;
    name: string;
    model: string | null;
    code: string;
    brand: string;
    category: ShowcaseCategory;
    subcategory: ShowcaseSubcategory | null;
    imgUrl: string | null;
};

const CATEGORY_FROM_DB: Partial<Record<ProductCategory, ShowcaseCategory>> = {
    ELECTRONICS: "electronics",
    FURNITURE: "furniture",
    APPLIANCES: "appliances",
    TOOLS: "tools",
};

/**
 * next/image throws for hosts that are not in next.config.ts images.remotePatterns, which would break the
 * whole page. Only local files and public Supabase Storage URLs are used; anything else falls back to the icon.
 */
function isRenderableImage(url: string | null | undefined): url is string {
    if (!url) return false;
    if (url.startsWith("/") && !url.startsWith("//")) return true;
    try {
        const { protocol, hostname, pathname } = new URL(url);
        return (
            protocol === "https:" &&
            hostname.endsWith(".supabase.co") &&
            pathname.startsWith("/storage/v1/object/public/")
        );
    } catch {
        return false;
    }
}

export type ProductCatalog = {
    products: ProductSummary[];
    available: boolean;
};

/**
 * Published products from the database only (never demo data). When the database is unreachable it returns
 * { products: [], available: false } cached for seconds, so a short outage neither breaks the build nor sticks.
 */
export async function getProducts(): Promise<ProductCatalog> {
    "use cache";

    let rows;
    try {
        rows = await prisma.product.findMany({
            where: productVisibility,
            orderBy: { name: "asc" },
            select: {
                id: true,
                name: true,
                model: true,
                code: true,
                imgUrl: true,
                category: true,
                brand: { select: { name: true } },
                galleries: {
                    where: { isActive: true, mediaType: "IMAGE" },
                    orderBy: { id: "asc" },
                    take: 3,
                    select: {
                        mediaUrl: true,
                        images: { orderBy: { displayOrder: "asc" }, take: 1, select: { imageUrl: true } },
                    },
                },
            },
        });
    } catch (error) {
        console.error("getProducts failed:", error);
        cacheLife("seconds");
        return { products: [], available: false };
    }
    cacheLife("minutes");

    const products = rows.map((row): ProductSummary => {
        const candidates = [
            ...row.galleries.flatMap((gallery) => [gallery.images[0]?.imageUrl, gallery.mediaUrl]),
            row.imgUrl,
        ];
        return {
            id: String(row.id),
            name: row.name,
            model: row.model,
            code: row.code,
            brand: row.brand.name,
            category: CATEGORY_FROM_DB[row.category] ?? "other",
            subcategory: null,
            imgUrl: candidates.find(isRenderableImage) ?? null,
        };
    });
    return { products, available: true };
}

type Filter = {
    query: string;
    category: ShowcaseCategory | null;
    subcategory: ShowcaseSubcategory | null;
    categoryLabels: Record<ShowcaseCategory, string>;
    subcategoryLabels: Record<ShowcaseSubcategory, string>;
};

/** Accent/case-insensitive search: every typed word must appear in name, model, code, brand, category or type. */
export function filterProducts(
    products: ProductSummary[],
    { query, category, subcategory, categoryLabels, subcategoryLabels }: Filter,
) {
    const words = normalizeText(query).split(/\s+/).filter(Boolean);
    return products.filter((product) => {
        if (category && product.category !== category) return false;
        if (subcategory && product.subcategory !== subcategory) return false;
        if (!words.length) return true;
        const haystack = normalizeText(
            [
                product.name,
                product.model,
                product.code,
                product.brand,
                categoryLabels[product.category],
                product.subcategory ? subcategoryLabels[product.subcategory] : "",
            ].join(" "),
        );
        return words.every((word) => haystack.includes(word));
    });
}
