/** Aliases públicos já consolidados; não inclui rotas privadas. */
export const TRIBUNAL_ALIASES = { tjsp: "sp", tjmt: "mt", tjrj: "rj" } as const;
export const LEGACY_STATE_ALIASES = {
  "/certidao-objeto-e-pe-tjsp": TRIBUNAL_ALIASES.tjsp,
  "/certidao-objeto-e-pe-tjpe": "pe",
} as const;

export function estadoCanonicoDoTribunal(slug: string) {
  const key = slug.toLowerCase();
  return Object.prototype.hasOwnProperty.call(TRIBUNAL_ALIASES, key)
    ? TRIBUNAL_ALIASES[key as keyof typeof TRIBUNAL_ALIASES]
    : undefined;
}

export function linkCanonicoDoTribunal(slug: string) {
  const uf = estadoCanonicoDoTribunal(slug);
  return uf
    ? { to: "/certidao-de-objeto-e-pe/$uf" as const, params: { uf } }
    : { to: "/tribunais/$sigla" as const, params: { sigla: slug } };
}

export function caminhoCanonicoDoTribunal(slug: string) {
  const uf = estadoCanonicoDoTribunal(slug);
  return uf ? `/certidao-de-objeto-e-pe/${uf}` : `/tribunais/${slug}`;
}
