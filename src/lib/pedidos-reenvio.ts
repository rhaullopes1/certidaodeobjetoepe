/**
 * Chave de reenvio do e-mail de confirmação: uma por pedido a cada hora.
 * Pedidos repetidos dentro da mesma hora não geram novo envio.
 */
export function chaveReenvioEmail(protocolo: string, agoraMs: number): string {
  return `pedido-reenvio-${protocolo}-${Math.floor(agoraMs / 3_600_000)}`;
}
