import { Link } from "@tanstack/react-router";
import { Scale, MapPin, Landmark, FileText, Info } from "lucide-react";
import { LinksRelacionados } from "@/components/site/links-relacionados";
import { AlternativasContato } from "@/components/site/alternativas-contato";
import { UserMenu } from "@/components/user-menu";
import type { EstadoDedicadoConfig } from "@/lib/estados-dedicados-dados";

const SITE = "https://certidaodeobjetoepe.org";

export function estadoDedicadoHead(cfg: EstadoDedicadoConfig) {
  const url = `${SITE}/certidao-de-objeto-e-pe/${cfg.slug}`;
  return {
    meta: [
      { title: cfg.title },
      { name: "description", content: cfg.description },
      { property: "og:title", content: cfg.title },
      { property: "og:description", content: cfg.description },
      { property: "og:url", content: url },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "pt_BR" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "canonical", href: url },
      { rel: "alternate", hrefLang: "pt-BR", href: url },
      { rel: "alternate", hrefLang: "x-default", href: url },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": `${url}#webpage`,
          url,
          name: cfg.title,
          description: cfg.description,
          inLanguage: "pt-BR",
          about: { "@type": "GovernmentOrganization", name: cfg.tribunalNome },
          publisher: { "@id": `${SITE}/#organization` },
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
            { "@type": "ListItem", position: 3, name: `${cfg.nome} (${cfg.tribunal})`, item: url },
          ],
        }),
      },
    ],
  };
}

export function EstadoDedicadoLanding({ cfg }: { cfg: EstadoDedicadoConfig }) {
  const btn = "inline-block rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-secondary";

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
              <span className="font-semibold text-foreground">{cfg.nome} ({cfg.tribunal})</span>
            </nav>
            <div className="mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              <MapPin className="h-4 w-4 text-gold" />
              {cfg.nome} · {cfg.tribunal}
            </div>
            <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold leading-tight sm:text-5xl">
              {cfg.h1}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">
              {cfg.heroTexto}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/solicitar" className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90">
                <FileText className="h-5 w-5" />
                Solicitar Certidão do {cfg.tribunal}
              </Link>
            </div>
            <AlternativasContato className="mt-4" />
          </div>
        </section>

        <section className="bg-secondary/60 px-5 py-16 sm:px-8">
          <div className="mx-auto grid w-full max-w-6xl gap-10 lg:grid-cols-2">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">{cfg.bloco1Titulo}</h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{cfg.bloco1Texto}</p>
            </div>
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">{cfg.bloco2Titulo}</h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{cfg.bloco2Texto}</p>
            </div>
          </div>
        </section>

        <section className="px-5 py-16 sm:px-8">
          <div className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">Como solicitar a certidão do {cfg.tribunal} online</h2>
              <ol className="mt-6 space-y-5">
                {[
                  "Informe o número CNJ do processo, o nome completo e o CPF da parte no formulário.",
                  cfg.passoSistema,
                  `Após o pagamento via Pix, protocolamos o pedido na unidade do ${cfg.tribunal} e acompanhamos o andamento.`,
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
                {cfg.avisoFederal}
              </p>
            </div>
            <aside className="h-fit rounded-2xl border border-border bg-card p-6">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Landmark className="h-5 w-5 text-gold" />
                Comarcas do {cfg.tribunal} atendidas
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{cfg.comarcasIntro}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {cfg.comarcas.map((cidade) => (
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
              Perguntas frequentes sobre a Certidão de Objeto e Pé no {cfg.tribunal}
            </h2>
            <div className="mt-8 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
              {cfg.faq.map((item) => (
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
              <li><Link to={cfg.trfRota} className={btn}>{cfg.trfLabel}</Link></li>
              <li><Link to="/blog/$slug" params={{ slug: "como-emitir-certidao-de-objeto-e-pe" }} className={btn}>Como tirar pela internet</Link></li>
              <li><Link to="/blog/$slug" params={{ slug: cfg.blogSistemaSlug }} className={btn}>{cfg.blogSistemaLabel}</Link></li>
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