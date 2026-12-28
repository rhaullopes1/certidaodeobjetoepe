import { ESTADOS_SEO } from "./estados-seo";
import { TRIBUNAIS } from "./tribunais";
import { CATEGORIAS, POSTS, destinoRedirecionamento } from "./blog";
import { GUIAS_SEO } from "./guias-seo";
import { TRFS_SEO } from "./trf-seo";
import { PUBLICOS_SEO } from "./publicos-seo";
import { estadoCanonicoDoTribunal, LEGACY_STATE_ALIASES } from "./seo-redirects";

const BASE_URL = "https://certidaodeobjetoepe.org";
export interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const validLastmod = (value?: string) => (value && ISO_DATE.test(value) ? value : undefined);

export function buildSitemapEntries(
  publicados: readonly { slug: string; atualizado?: string }[] = [],
): SitemapEntry[] {
  const entries: SitemapEntry[] = [
    { path: "/", changefreq: "weekly", priority: "1.0" },
    { path: "/solicitar", changefreq: "weekly", priority: "0.9" },
    { path: "/acompanhar", changefreq: "monthly", priority: "0.6" },
    { path: "/sobre", changefreq: "monthly", priority: "0.5" },
    { path: "/garantia", changefreq: "monthly", priority: "0.6" },
    { path: "/guias", changefreq: "weekly", priority: "0.8" },
    ...GUIAS_SEO.map((g) => ({
      path: `/guias/${g.slug}`,
      changefreq: "monthly" as const,
      priority: "0.8",
    })),
    { path: "/certidao-de-antecedentes-criminais", changefreq: "weekly", priority: "0.9" },
    { path: "/certidao-de-objeto-e-pe", changefreq: "weekly", priority: "0.8" },
    { path: "/certidao-de-objeto-e-pe/para", changefreq: "weekly", priority: "0.8" },
    ...PUBLICOS_SEO.map((p) => ({
      path: `/certidao-de-objeto-e-pe/para/${p.slug}`,
      changefreq: "monthly" as const,
      priority: "0.8",
    })),
    ...TRFS_SEO.map((t) => ({
      path: t.path,
      changefreq: "monthly" as const,
      priority: "0.8",
    })),
    ...ESTADOS_SEO.map((e) => ({
      path: `/certidao-de-objeto-e-pe/${e.slug}`,
      changefreq: "monthly" as const,
      priority: "0.7",
    })),
    { path: "/tribunais", changefreq: "weekly", priority: "0.8" },
    ...TRIBUNAIS.filter((t) => !estadoCanonicoDoTribunal(t.slug)).map((t) => ({
      path: `/tribunais/${t.slug}`,
      changefreq: "monthly" as const,
      priority: "0.7",
    })),
    { path: "/blog", changefreq: "weekly", priority: "0.8" },
    ...CATEGORIAS.map((c) => ({
      path: `/blog/categoria/${c.slug}`,
      changefreq: "weekly" as const,
      priority: "0.6",
    })),
    ...POSTS.filter((p) => !destinoRedirecionamento(p.slug)).map((p) => ({
      path: `/blog/${p.slug}`,
      ...(validLastmod(p.atualizado) ? { lastmod: p.atualizado } : {}),
      changefreq: "monthly" as const,
      priority: "0.7",
    })),
    { path: "/politica-de-privacidade", changefreq: "yearly", priority: "0.3" },
    { path: "/termos-de-uso", changefreq: "yearly", priority: "0.3" },
  ];
  for (const p of publicados) {
    if (destinoRedirecionamento(p.slug)) continue;
    const lastmod = validLastmod(p.atualizado);
    entries.push({
      path: `/blog/${p.slug}`,
      ...(lastmod ? { lastmod } : {}),
      changefreq: "monthly",
      priority: "0.7",
    });
  }
  return uniqueCanonicalEntries(entries);
}

export function isSeoAlias(path: string): boolean {
  if (Object.prototype.hasOwnProperty.call(LEGACY_STATE_ALIASES, path)) return true;
  const tribunal = path.match(/^\/tribunais\/([^/]+)$/);
  if (tribunal && estadoCanonicoDoTribunal(tribunal[1])) return true;
  const blog = path.match(/^\/blog\/([^/]+)$/);
  return Boolean(blog && destinoRedirecionamento(blog[1]));
}

export function uniqueCanonicalEntries(entries: readonly SitemapEntry[]): SitemapEntry[] {
  const unique = new Map<string, SitemapEntry>();
  for (const entry of entries) {
    if (!isSeoAlias(entry.path) && !unique.has(entry.path)) unique.set(entry.path, entry);
  }
  return [...unique.values()];
}

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

export function renderSitemap(entries: readonly SitemapEntry[]): string {
  const urls = uniqueCanonicalEntries(entries).map((e) =>
    [
      `  <url>`,
      `    <loc>${escapeXml(BASE_URL + e.path)}</loc>`,
      e.lastmod ? `    <lastmod>${escapeXml(e.lastmod)}</lastmod>` : null,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${escapeXml(e.priority)}</priority>` : null,
      `  </url>`,
    ].filter(Boolean).join("\n"),
  );
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
  ].join("\n");
}
