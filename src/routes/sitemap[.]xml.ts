import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { buildSitemapEntries, renderSitemap } from "@/lib/seo-sitemap";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        let publicados: { slug: string; atualizado?: string }[] = [];
        try {
          const { listarPostsPublicados } = await import("@/lib/blog/publicados");
          publicados = await listarPostsPublicados(500);
        } catch (e) {
          console.error("Sitemap: falha ao listar artigos publicados", e);
        }
        return new Response(renderSitemap(buildSitemapEntries(publicados)), {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
