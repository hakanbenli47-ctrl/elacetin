import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { listProducts } from "@/lib/db";
import { categoryList,categorySlug } from "@/lib/categories";
export const dynamic="force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const products = await listProducts(false).catch(() => []);
  const categories = categoryList.filter(c => !products.length || products.some(p => p.category === c));
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    ...categories.map(c => ({ url: `${SITE_URL}/kategori/${categorySlug(c)}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.filter(p => p.active && p.slug).map(p => ({ url: `${SITE_URL}/urun/${p.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: `${SITE_URL}/iletisim`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/iade-ve-cayma`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/on-bilgilendirme-formu`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/mesafeli-satis-sozlesmesi`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/kvkk-aydinlatma-metni`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/cerez-politikasi`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];
}
