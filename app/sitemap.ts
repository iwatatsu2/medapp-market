import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
import { SEED_APPS } from "@/lib/seed-apps";
import { SEED_TOOLS } from "@/lib/seed-tools";
import { ROLES } from "@/lib/types";
import { SITE_URL } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();
  const [apps, products] = await Promise.all([
    supabase.from("apps").select("slug").eq("is_published", true),
    supabase.from("products").select("slug").eq("is_published", true),
  ]);
  const appSlugs = new Set([
    ...(apps.data ?? []).map((a) => a.slug as string),
    ...SEED_APPS.map((a) => a.slug),
  ]);
  const paths = [
    "/", "/tools", "/shop", "/about/developer", "/contact", "/terms", "/privacy", "/tokushoho",
    ...Object.keys(ROLES).map((r) => `/for/${r}`),
    ...[...appSlugs].map((s) => `/apps/${encodeURIComponent(s)}`),
    ...SEED_TOOLS.map((t) => `/tools/${t.slug}`),
    ...(products.data ?? []).map((p) => `/shop/${encodeURIComponent(p.slug as string)}`),
  ];
  return paths.map((p) => ({ url: `${SITE_URL}${p}` }));
}
