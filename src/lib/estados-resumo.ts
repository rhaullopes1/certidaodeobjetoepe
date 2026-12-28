/** Dados mínimos para navegação; mantém os textos completos fora da carga inicial da home. */
export interface EstadoResumo {
  slug: string;
  uf: string;
  nome: string;
}

export const ESTADOS_RESUMO: EstadoResumo[] = [
  { slug: "sp", uf: "SP", nome: "São Paulo" },
  { slug: "mg", uf: "MG", nome: "Minas Gerais" },
  { slug: "ba", uf: "BA", nome: "Bahia" },
  { slug: "df", uf: "DF", nome: "Distrito Federal" },
  { slug: "pe", uf: "PE", nome: "Pernambuco" },
  { slug: "go", uf: "GO", nome: "Goiás" },
  { slug: "pr", uf: "PR", nome: "Paraná" },
  { slug: "rs", uf: "RS", nome: "Rio Grande do Sul" },
  { slug: "rj", uf: "RJ", nome: "Rio de Janeiro" },
  { slug: "sc", uf: "SC", nome: "Santa Catarina" },
  { slug: "mt", uf: "MT", nome: "Mato Grosso" },
  { slug: "ce", uf: "CE", nome: "Ceará" },
  { slug: "ac", uf: "AC", nome: "Acre" },
  { slug: "al", uf: "AL", nome: "Alagoas" },
  { slug: "am", uf: "AM", nome: "Amazonas" },
  { slug: "ap", uf: "AP", nome: "Amapá" },
  { slug: "es", uf: "ES", nome: "Espírito Santo" },
  { slug: "ma", uf: "MA", nome: "Maranhão" },
  { slug: "ms", uf: "MS", nome: "Mato Grosso do Sul" },
  { slug: "pa", uf: "PA", nome: "Pará" },
  { slug: "pb", uf: "PB", nome: "Paraíba" },
  { slug: "pi", uf: "PI", nome: "Piauí" },
  { slug: "rn", uf: "RN", nome: "Rio Grande do Norte" },
  { slug: "ro", uf: "RO", nome: "Rondônia" },
  { slug: "rr", uf: "RR", nome: "Roraima" },
  { slug: "se", uf: "SE", nome: "Sergipe" },
  { slug: "to", uf: "TO", nome: "Tocantins" },
];
