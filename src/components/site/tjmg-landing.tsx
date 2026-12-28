import { Link } from "@tanstack/react-router";
import { LinksRelacionados } from "@/components/site/links-relacionados";
import { Scale, MapPin, Landmark, FileText, Info } from "lucide-react";
import { AlternativasContato } from "@/components/site/alternativas-contato";
import { UserMenu } from "@/components/user-menu";

const SITE = "https://certidaodeobjetoepe.org";
export const TJMG_URL = `${SITE}/certidao-de-objeto-e-pe/mg`;
const TITLE = "Certidão de Objeto e Pé TJMG (Minas Gerais): Pedido Online";
const DESC =
  "Solicite sua Certidão de Objeto e Pé do TJMG online para Belo Horizonte e mais de 290 comarcas de Minas Gerais. Acompanhamento completo até a expedição.";

const COMARCAS = [
  "Belo Horizonte",
  "Uberlândia",
  "Contagem",
  "Juiz de Fora",
  "Betim",
  "Montes Claros",
  "Uberaba",
  "Governador Valadares",
];

const FAQ_TJMG: { q: string; a: string }[] = [
  {
    q: "O que é a Certidão de Objeto e Pé no TJMG?",
    a: "É a certidão judicial emitida pelo Tribunal de Justiça de Minas Gerais que resume o objeto da ação, as partes envolvidas e a fase atual do processo, em andamento ou arquivado. Ela descreve o andamento, sem alterar nem encerrar o feito.",
  },
  {
    q: "Quem emite a certidão em Minas Gerais?",
    a: "A secretaria da vara ou unidade do TJMG onde o processo tramita ou tramitou. O certidaodeobjetoepe.org não é órgão público: protocolamos o pedido em seu nome e acompanhamos até a entrega digital.",
  },
  {
    q: "Atendem comarcas pequenas do interior de Minas?",
    a: "Sim. Atendemos todas as mais de 290 comarcas mineiras, incluindo as de vara única. Nas comarcas menores, o pedido segue diretamente para a secretaria da vara e o prazo informado é de 1 a 5 dias úteis, conforme a comarca e o tribunal emissor.",
  },
  {
    q: "Meu processo federal em MG é do TRF1 ou do TRF6?",
    a: "Desde 2022, os processos da Justiça Federal em Minas Gerais são atendidos pelo TRF da 6ª Região (TRF6), e não mais pelo TRF1. Conferimos pelo número CNJ qual tribunal deve emitir a certidão.",
  },
  {
    q: "Quais sistemas o TJMG utiliza?",
    a: "Os processos eletrônicos tramitam no PJe, enquanto feitos mais antigos podem constar no sistema Themis ou em arquivo físico. Verificamos o sistema e a unidade correta antes de protocolar o requerimento.",
  },
  {
    q: "Preciso de advogado para solicitar a certidão do TJMG?",
    a: "Não, para processos públicos. Em ações sob segredo de justiça, o acesso é restrito às partes e advogados habilitados, sujeito à análise da unidade judicial.",
  },
  {
    q: "Quanto tempo demora a emissão no TJMG?",
    a: "O prazo de emissão é de 1 a 5 dias úteis, conforme a comarca e o tribunal emissor. Processos físicos ou arquivados podem exigir desarquivamento e levar mais tempo.",
  },
];

export function tjmgHead() {
  return {
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: TJMG_URL },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "pt_BR" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "canonical", href: TJMG_URL },
      { rel: "alternate", hrefLang: "pt-BR", href: TJMG_URL },
      { rel: "alternate", hrefLang: "x-default", href: TJMG_URL },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": `${TJMG_URL}#webpage`,
          url: TJMG_URL,
          name: TITLE,
          description: DESC,
          inLanguage: "pt-BR",
          about: { "@type": "GovernmentOrganization", name: "Tribunal de Justiça do Estado de Minas Gerais" },
          publisher: { "@id": `${SITE}/#organization` },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": `${TJMG_URL}#faq`,
          inLanguage: "pt-BR",
          mainEntity: FAQ_TJMG.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a },
          })),
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Início", item: SITE },
            { "@type": "ListItem", position: 2, name: "Estados atendidos", item: `${SITE}/certidao-de-objeto-e-pe` },
            { "@type": "ListItem", position: 3, name: "Minas Gerais (TJMG)", item: TJMG_URL },
          ],
        }),
      },
    ],
  };
}

export function TjmgLanding() {
  const btn =
    "inline-block rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-secondary";

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 sm:px-8">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl surface-navy">
              <Scale className="h-5 w-5" strokeWidth={1.8} />
            </span>
            <span className="truncate font-display text-base font-bold">Certidão Objeto e Pé</span>
          </Link>
          <UserMenu />
        </div>
      </header>

      <main>
        <section className="px-5 py-16 sm:px-8 lg:py-24">
          <div className="mx-auto w-full max-w-6xl">
            <nav aria-label="Trilha" className="text-xs text-muted-foreground">
              <Link to="/" className="hover:underline">Certidão de Objeto e Pé</Link>
              <span className="px-2">/</span>
              <Link to="/certidao-de-objeto-e-pe" className="hover:underline">Estados</Link>
              <span className="px-2">/</span>
              <span className="font-semibold text-foreground">Minas Gerais (TJMG)</span>
            </nav>
            <div className="mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              <MapPin className="h-4 w-4 text-gold" />
              Minas Gerais · TJMG
            </div>
            <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold leading-tight sm:text-5xl">
              Certidão de Objeto e Pé no TJMG (Minas Gerais)
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">
              A Certidão de Objeto e Pé de processos da Justiça Estadual mineira é emitida pelo
              Tribunal de Justiça de Minas Gerais (TJMG). Não somos órgão público: identificamos a
              comarca e o sistema (PJe ou Themis), protocolamos o requerimento em qualquer uma das
              mais de 290 comarcas de MG e acompanhamos até a entrega digital em PDF.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/solicitar" className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90">
                <FileText className="h-5 w-5" />
                Solicitar Certidão do TJMG
              </Link>
            </div>
            <AlternativasContato className="mt-4" />
          </div>
        </section>

        <section className="bg-secondary/60 px-5 py-16 sm:px-8">
          <div className="mx-auto grid w-full max-w-6xl gap-10 lg:grid-cols-2">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">O que é a Certidão de Objeto e Pé no TJMG?</h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                É o documento oficial expedido pela secretaria da vara do TJMG que apresenta o
                assunto da ação (objeto), as partes e a fase atual do processo (pé), esteja ele em
                andamento ou arquivado. É amplamente exigida por gerenciadoras de risco, bancos,
                cartórios de imóveis e bancas de concurso público.
              </p>
            </div>
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">Sistemas PJe, Themis e comarcas do interior</h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Minas Gerais reúne mais de 290 comarcas, incluindo dezenas de vara única. Processos
                eletrônicos tramitam no PJe, enquanto feitos mais antigos podem estar no sistema
                Themis ou em arquivo físico. Conferimos a unidade exata antes de protocolar para
                evitar devoluções.
              </p>
            </div>
          </div>
        </section>

        <section className="px-5 py-16 sm:px-8">
          <div className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">Como solicitar a certidão do TJMG online</h2>
              <ol className="mt-6 space-y-5">
                {[
                  "Informe o número CNJ do processo, o nome completo e o CPF da parte no formulário.",
                  "Verificamos a comarca, a vara e o sistema (PJe ou Themis) e geramos seu protocolo.",
                  "Após o pagamento via Pix, protocolamos o pedido na unidade do TJMG e acompanhamos o andamento.",
                  "Receba a certidão digital em PDF assinada pelo tribunal, com código de autenticidade.",
                ].map((passo, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full surface-navy text-sm font-bold">
                      {i + 1}
                    </span>
                    <p className="text-sm leading-relaxed text-muted-foreground">{passo}</p>
                  </li>
                ))}
              </ol>
              <p className="mt-8 flex gap-2 rounded-xl border border-border bg-card p-4 text-xs leading-relaxed text-muted-foreground">
                <Info className="h-4 w-4 shrink-0 text-gold" />
                Processos da Justiça Federal em Minas Gerais pertencem ao TRF da 6ª Região (TRF6),
                criado em 2022, e os trabalhistas ao TRT da 3ª Região. Também fazemos o pedido nesses
                tribunais.
              </p>
            </div>
            <aside className="h-fit rounded-2xl border border-border bg-card p-6">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Landmark className="h-5 w-5 text-gold" />
                Comarcas do TJMG atendidas
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Atendemos Belo Horizonte, Região Metropolitana e todas as comarcas do interior, incluindo:
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {COMARCAS.map((cidade) => (
                  <li key={cidade} className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground">
                    {cidade}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-muted-foreground">
                Prazo de emissão: 1 a 5 dias úteis, conforme a comarca e o tribunal emissor.
              </p>
              <Link to="/solicitar" className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-5 py-3 text-sm font-bold text-accent-foreground">
                <FileText className="h-4 w-4" />
                Solicitar Certidão de Objeto e Pé
              </Link>
            </aside>
          </div>
        </section>

        <section className="bg-secondary/60 px-5 py-16 sm:px-8">
          <div className="mx-auto w-full max-w-3xl">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Perguntas frequentes sobre a Certidão de Objeto e Pé no TJMG
            </h2>
            <div className="mt-8 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
              {FAQ_TJMG.map((item) => (
                <details key={item.q} className="group px-6 py-5">
                  <summary className="cursor-pointer list-none text-base font-semibold">{item.q}</summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 py-16 sm:px-8">
          <div className="mx-auto w-full max-w-6xl">
            <h2 className="text-xl font-bold">Outras páginas úteis</h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              <li><Link to="/certidao-de-objeto-e-pe" className={btn}>Certidão de Objeto e Pé: guia principal</Link></li>
              <li><Link to="/certidao-objeto-e-pe-trf6" className={btn}>Justiça Federal em MG (TRF6)</Link></li>
              <li><Link to="/blog/$slug" params={{ slug: "como-emitir-certidao-de-objeto-e-pe" }} className={btn}>Como emitir passo a passo</Link></li>
              <li><Link to="/blog/$slug" params={{ slug: "certidao-de-objeto-e-pe-pje" }} className={btn}>Certidão no PJe</Link></li>
              <li><Link to="/tribunais" className={btn}>Todos os tribunais atendidos</Link></li>
            </ul>
          </div>
        </section>
        <section className="px-5 py-14 sm:px-8">
          <LinksRelacionados className="mx-auto w-full max-w-6xl" />
        </section>
      </main>

      <footer className="surface-navy px-5 py-12 sm:px-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 text-sm text-primary-foreground/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Certidão Objeto e Pé — atendimento em todo o Brasil.</p>
          <div className="flex gap-4">
            <Link to="/politica-de-privacidade" className="hover:text-primary-foreground">Privacidade</Link>
            <Link to="/termos-de-uso" className="hover:text-primary-foreground">Termos</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}