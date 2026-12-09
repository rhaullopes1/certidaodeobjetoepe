import { useRouterState } from "@tanstack/react-router";
import { whatsappLink } from "@/lib/site";
import { PUBLICO_POR_SLUG } from "@/lib/publicos-seo";

/** Rotas internas/de checkout onde o botão atrapalharia. */
const OCULTAR = [/^\/admin/, /^\/operacao/, /^\/auth/, /^\/minha-conta/, /^\/solicitar/, /^\/pedido\//];

function mensagemPara(pathname: string) {
  const nicho = pathname.match(/^\/certidao-de-objeto-e-pe\/para\/([^/]+)/)?.[1];
  const publico = nicho ? PUBLICO_POR_SLUG.get(nicho) : undefined;
  if (publico) {
    return `Olá! Preciso de ajuda com a Certidão de Objeto e Pé (${publico.rotulo}).`;
  }
  return "Olá! Preciso de ajuda com a Certidão de Objeto e Pé.";
}

/** Botão flutuante de atendimento por e-mail (o WhatsApp da empresa está desativado) — exibido só no site comercial. */
export function WhatsAppFlutuante() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (OCULTAR.some((r) => r.test(pathname))) return null;

  return (
    <a
      href={whatsappLink(mensagemPara(pathname))}
      aria-label="Falar por e-mail com a equipe"
      className="fixed bottom-5 right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl ring-4 ring-primary/20 transition-transform hover:scale-105 sm:h-auto sm:w-auto sm:gap-2 sm:px-5 sm:py-3.5"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true" className="h-7 w-7 sm:h-6 sm:w-6">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </svg>
      <span className="hidden text-sm font-bold sm:inline">Falar por e-mail</span>
    </a>
  );
}
