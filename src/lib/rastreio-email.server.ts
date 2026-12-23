/**
 * Assinatura dos links de rastreio das campanhas (abertura e clique).
 * Só links gerados pelo próprio envio carregam a assinatura; sem ela, o
 * acesso não altera nenhuma estatística.
 */
export async function assinaturaRastreio(destinatarioId: string): Promise<string | null> {
  const segredo = process.env["EMAIL_TRACKING_SECRET"];
  if (!segredo) return null;
  const { createHmac } = await import("crypto");
  return createHmac("sha256", segredo)
    .update(`rastreio-email:${destinatarioId}`)
    .digest("hex")
    .slice(0, 32);
}

export async function rastreioValido(destinatarioId: string, assinatura: string | null) {
  const esperada = await assinaturaRastreio(destinatarioId);
  if (!esperada || !assinatura || assinatura.length !== esperada.length) return false;
  const { timingSafeEqual } = await import("crypto");
  return timingSafeEqual(Buffer.from(esperada), Buffer.from(assinatura));
}
