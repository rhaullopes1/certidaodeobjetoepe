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

/** Baixa no Neon somente apos consulta autenticada ao Mercado Pago.
 * A funcao SQL confere protocolo e valor, e grava pedido + evento atomicamente.
 * Nenhum SELECT/UPDATE geral e concedido ao usuario da aplicacao.
 */
export async function confirmarPagamentoNaReserva(
  protocolo: string, paymentId: string, valorCentavos: number, pagoEm: string,
): Promise<string> {
  const url = process.env["RESERVA_DATABASE_URL"];
  if (!url) throw new Error("Reserva nao configurada");
  const host = new URL(url).hostname.replace(/^[^.]+\./, "api.");
  const resposta = await fetch(`https://${host}/sql`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Neon-Connection-String": url },
    body: JSON.stringify({
      query: "select public.certidao_confirmar_mp($1::text,$2::text,$3::bigint,$4::timestamptz) as resultado",
      params: [protocolo, paymentId, String(valorCentavos), pagoEm],
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!resposta.ok) throw new Error(`Reserva: baixa recusada (${resposta.status})`);
  const body = await resposta.json() as { rows?: Array<{ resultado?: string }> };
  const resultado = body.rows?.[0]?.resultado;
  if (!resultado) throw new Error("Reserva: baixa sem resultado");
  return resultado;
}

export async function consultaRestritaReserva(query: string, params: string[]): Promise<Record<string, unknown>[]> {
  const url = process.env["RESERVA_DATABASE_URL"];
  if (!url) throw new Error("Reserva nao configurada");
  const host = new URL(url).hostname.replace(/^[^.]+\./, "api.");
  const resposta = await fetch(`https://${host}/sql`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Neon-Connection-String": url },
    body: JSON.stringify({ query, params }),
    signal: AbortSignal.timeout(8000),
  });
  if (!resposta.ok) throw new Error("Reserva: consulta indisponivel");
  const body = await resposta.json() as { rows?: Record<string, unknown>[] };
  if (!Array.isArray(body.rows)) throw new Error("Reserva: resposta invalida");
  return body.rows;
}

export async function consultarStatusNaReserva(protocolo: string, email: string) {
  const rows = await consultaRestritaReserva("select * from public.certidao_status_reserva($1::text,$2::text)", [protocolo, email]);
  const r = rows[0];
  if (!r || typeof r.status !== "string") return null;
  return { status: r.status, pagoEm: typeof r.pago_em === "string" ? r.pago_em : null };
}

export async function listarPendentesReserva() {
  const rows = await consultaRestritaReserva("select * from public.certidao_pendentes_mp($1::integer)", ["50"]);
  return rows.flatMap(r => typeof r.protocolo === "string" && Number.isSafeInteger(Number(r.valor_centavos)) && Number(r.valor_centavos) > 0
    ? [{ protocolo: r.protocolo, valorCentavos: Number(r.valor_centavos) }] : []);
}
