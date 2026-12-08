/**
 * Banco reserva (Neon, plano gratuito): guarda uma cópia do pedido quando o banco principal não responde.
 * A conexão vem de RESERVA_DATABASE_URL, com um usuário que só pode inserir em reserva_pedidos.
 * Sem a variável, ou com qualquer falha, não faz nada: o pedido nunca é bloqueado por causa da reserva.
 */
export async function salvarNaReserva(
  site: "vidafactory" | "certidao",
  dados: unknown,
  erro?: unknown,
  tipo: "pedido" | "pagamento" = "pedido",
): Promise<boolean> {
  const url = process.env["RESERVA_DATABASE_URL"];
  if (!url) return false;
  try {
    // Mesmo endereço HTTP que o driver oficial do Neon usa: o primeiro trecho do host vira "api.".
    const host = new URL(url).hostname.replace(/^[^.]+\./, "api.");
    const motivo = erro instanceof Error ? erro.message : erro == null ? null : typeof erro === "string" ? erro : JSON.stringify(erro);
    const r = await fetch(`https://${host}/sql`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Neon-Connection-String": url },
      body: JSON.stringify({
        query: "insert into reserva_pedidos (site, dados, erro, tipo) values ($1, $2::jsonb, $3, $4)",
        params: [site, JSON.stringify(dados ?? null), motivo ? motivo.slice(0, 500) : null, tipo],
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) console.error("Reserva: gravação recusada", r.status);
    return r.ok;
  } catch (e) {
    console.error("Reserva: falha ao gravar", e instanceof Error ? e.message : e);
    return false;
  }
}
