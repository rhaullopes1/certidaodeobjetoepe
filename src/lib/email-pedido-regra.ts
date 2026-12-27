/**
 * O e-mail do pedido só sai para um endereço comprovado: a pessoa entrou com o
 * Google nesse mesmo e-mail, ou o pagamento do pedido já foi confirmado.
 * Sem isso, qualquer visitante poderia disparar e-mails para terceiros.
 */
export function podeEnviarEmailDoPedido(p: {
  emailPedido: string | null | undefined;
  emailComprovado: string | null;
  pagoEm?: string | null | undefined;
}): boolean {
  const destino = p.emailPedido?.trim().toLowerCase();
  if (!destino) return false;
  if (p.pagoEm) return true;
  return Boolean(p.emailComprovado) && p.emailComprovado?.trim().toLowerCase() === destino;
}
