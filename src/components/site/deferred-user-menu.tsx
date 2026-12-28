import { Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { LogIn } from "lucide-react";

const UserMenu = lazy(() =>
  import("@/components/user-menu").then((module) => ({ default: module.UserMenu })),
);

function EntrarLink() {
  return (
    <Link
      to="/auth"
      className="inline-flex items-center gap-2 rounded-full border border-input px-3.5 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
    >
      <LogIn className="h-4 w-4" />
      <span className="hidden sm:inline">Entrar</span>
    </Link>
  );
}

/**
 * Mantém a navegação e a hidratação da página pública leves.
 * O menu autenticado só é baixado quando o navegador estiver ocioso.
 */
export function DeferredUserMenu() {
  const [carregar, setCarregar] = useState(false);

  useEffect(() => {
    let ativo = true;
    let idleId: number | null = null;
    let timeoutId: number | null = null;

    const ativar = () => {
      if (ativo) setCarregar(true);
    };

    const agendar = () => {
      if (!ativo) return;
      const requestIdle = window.requestIdleCallback as
        | ((callback: () => void) => number)
        | undefined;
      if (requestIdle) {
        idleId = requestIdle(ativar);
      } else {
        timeoutId = window.setTimeout(ativar, 200);
      }
    };

    if (document.readyState === "complete") agendar();
    else window.addEventListener("load", agendar, { once: true });

    return () => {
      ativo = false;
      window.removeEventListener("load", agendar);
      const cancelIdle = window.cancelIdleCallback as ((handle: number) => void) | undefined;
      if (idleId !== null) cancelIdle?.(idleId);
      if (timeoutId !== null) window.clearTimeout(timeoutId);
    };
  }, []);

  if (!carregar) return <EntrarLink />;

  return (
    <Suspense fallback={<EntrarLink />}>
      <UserMenu />
    </Suspense>
  );
}
