import { describe, expect, it } from "vitest";
import { ESTADOS_RESUMO } from "./estados-resumo";
import { ESTADOS_SEO } from "./estados-seo";

describe("resumo dos estados", () => {
  it("mantém os 27 links da home alinhados às páginas estaduais", () => {
    const resumo = ESTADOS_RESUMO.map(({ slug, uf, nome }) => ({ slug, uf, nome }));
    const completo = ESTADOS_SEO.map(({ slug, uf, nome }) => ({ slug, uf, nome }));
    expect(resumo).toHaveLength(27);
    expect(resumo).toEqual(completo);
  });
});
