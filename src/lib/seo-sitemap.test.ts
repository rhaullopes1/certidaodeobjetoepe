import { describe, expect, it } from "vitest";
import { POSTS, REDIRECIONAMENTOS_BLOG, destinoRedirecionamento } from "./blog";
import { TRFS_SEO } from "./trf-seo";
import { caminhoCanonicoDoTribunal, estadoCanonicoDoTribunal, LEGACY_STATE_ALIASES, linkCanonicoDoTribunal } from "./seo-redirects";
import { buildSitemapEntries, isSeoAlias, renderSitemap, uniqueCanonicalEntries } from "./seo-sitemap";

describe("URLs canônicas públicas", () => {
  const paths = buildSitemapEntries().map(e => e.path);
  it.each([["tjsp", "sp"], ["tjmt", "mt"], ["tjrj", "rj"]])("consolida %s em %s", (slug, uf) => {
    expect(estadoCanonicoDoTribunal(slug.toUpperCase())).toBe(uf);
    expect(linkCanonicoDoTribunal(slug)).toEqual({ to: "/certidao-de-objeto-e-pe/$uf", params: { uf } });
    expect(caminhoCanonicoDoTribunal(slug)).toBe(`/certidao-de-objeto-e-pe/${uf}`);
    expect(paths).not.toContain(`/tribunais/${slug}`);
    expect(paths).toContain(`/certidao-de-objeto-e-pe/${uf}`);
  });

  it("mantém TJPE e TRFs sem nova consolidação", () => {
    expect(estadoCanonicoDoTribunal("tjpe")).toBeUndefined();
    expect(linkCanonicoDoTribunal("tjpe")).toEqual({ to: "/tribunais/$sigla", params: { sigla: "tjpe" } });
    expect(paths).toContain("/tribunais/tjpe");
    for (const t of TRFS_SEO) {
      expect(paths).toContain(t.path);
      expect(paths).toContain(`/tribunais/${t.path.split("-").pop()}`);
    }
  });

  it("exclui aliases legados e mantém seus destinos", () => {
    for (const [path, uf] of Object.entries(LEGACY_STATE_ALIASES)) {
      expect(isSeoAlias(path)).toBe(true);
      expect(paths).not.toContain(path);
      expect(paths).toContain(`/certidao-de-objeto-e-pe/${uf}`);
    }
  });

  it("não anuncia rotas privadas", () => {
    expect(paths.some(path => /^\/(auth|minha-conta|admin|operacao|pedido)(\/|$)/.test(path))).toBe(false);
  });

  it("ignora chaves herdadas", () => {
    expect(estadoCanonicoDoTribunal("constructor")).toBeUndefined();
    expect(destinoRedirecionamento("constructor")).toBeUndefined();
  });
});

describe("sitemap XML", () => {
  it("filtra aliases de posts dinâmicos, mantém destinos e deduplica", () => {
    const aliases = Object.keys(REDIRECIONAMENTOS_BLOG);
    const paths = buildSitemapEntries([
      ...aliases.map(slug => ({ slug })),
      { slug: POSTS[0].slug },
      { slug: "artigo-dinamico-teste" },
      { slug: "artigo-dinamico-teste" },
    ]).map(e => e.path);
    for (const slug of aliases) expect(paths).not.toContain(`/blog/${slug}`);
    for (const slug of Object.values(REDIRECIONAMENTOS_BLOG)) expect(paths).toContain(`/blog/${slug}`);
    expect(paths).toContain("/blog/artigo-dinamico-teste");
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("descarta aliases mesmo na serialização direta", () => {
    const entries = [{ path: "/" }, { path: "/" }, { path: "/tribunais/tjsp" },
      { path: "/certidao-objeto-e-pe-tjpe" }, { path: "/blog/para-que-serve-certidao-de-objeto-e-pe" }];
    expect(uniqueCanonicalEntries(entries)).toEqual([{ path: "/" }]);
    expect(renderSitemap(entries).match(/<loc>/g)).toHaveLength(1);
  });

  it("escapa XML e preserva primeira ocorrência", () => {
    const path = "/blog/a&b<\"'>";
    const xml = renderSitemap([{ path, priority: "0.7" }, { path, priority: "0.9" }]);
    expect(xml).toContain("/blog/a&amp;b&lt;&quot;&apos;&gt;");
    expect(xml).toContain("<priority>0.7</priority>");
    expect(xml).not.toContain("<priority>0.9</priority>");
  });

  it("inclui lastmod apenas quando há data real da página", () => {
    const entries = buildSitemapEntries([{ slug: "artigo-com-data", atualizado: "2026-12-28" }]);
    const home = entries.find(e => e.path === "/");
    const post = entries.find(e => e.path === "/blog/como-emitir-certidao-de-objeto-e-pe");
    const dinamico = entries.find(e => e.path === "/blog/artigo-com-data");
    expect(home?.lastmod).toBeUndefined();
    expect(post?.lastmod).toBe("2026-12-28");
    expect(dinamico?.lastmod).toBe("2026-12-28");
    const xml = renderSitemap([home!, dinamico!]);
    expect(xml).toContain("<lastmod>2026-12-28</lastmod>");
    expect(xml.match(/<lastmod>/g)).toHaveLength(1);
  });
});
