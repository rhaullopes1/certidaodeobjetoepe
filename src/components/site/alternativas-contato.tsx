import { EMAIL_CONTATO, PRAZO_RESPOSTA } from "@/lib/site";

/**
 * Canais públicos de atendimento: e-mail.
 */
export function AlternativasContato({
  tom = "claro",
  className = "",
}: {
  tom?: "claro" | "escuro";
  className?: string;
}) {
  const cor = tom === "escuro" ? "text-primary-foreground/70" : "text-muted-foreground";
  const link =
    tom === "escuro"
      ? "font-semibold text-primary-foreground underline decoration-primary-foreground/40 underline-offset-4 hover:decoration-primary-foreground"
      : "font-semibold text-foreground underline decoration-accent/50 underline-offset-4 hover:decoration-accent";
  return (
    <p className={`text-xs leading-relaxed ${cor} ${className}`}>
      Escreva para{" "}
      <a href={`mailto:${EMAIL_CONTATO}`} className={link}>
        {EMAIL_CONTATO}
      </a>
      . {PRAZO_RESPOSTA}
    </p>
  );
}
