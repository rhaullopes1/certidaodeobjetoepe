import { listarPendentesReserva, confirmarPagamentoNaReserva } from "./reserva.server";
import { buscarPagamentosAprovados, consultarCobranca } from "./mercadopago.server";

export async function conciliarReservaMercadoPago() {
  const pedidos = await listarPendentesReserva();
  const resultado = { consultados: 0, confirmados: 0, revisao: 0, erros: 0 };
  // Lotes pequenos para preservar a disponibilidade do gateway.
  for (let i = 0; i < pedidos.length; i += 5) {
    await Promise.all(pedidos.slice(i,i+5).map(async p => {
      resultado.consultados++;
      try {
        const ids = await buscarPagamentosAprovados(p.protocolo);
        if (!ids.length) return;
        if (ids.length !== 1) { resultado.revisao++; return; }
        const id = ids[0];
        const s = await consultarCobranca(id);
        if (!s.pago || s.status !== "approved" || s.referenceId !== p.protocolo || s.paymentId !== id ||
          s.moeda !== "BRL" || s.valorCentavos !== p.valorCentavos || !s.pagoEm) {
          resultado.revisao++;
          return;
        }
        const r = await confirmarPagamentoNaReserva(p.protocolo,id,p.valorCentavos,s.pagoEm);
        if (r === "confirmado" || r === "ja_confirmado") resultado.confirmados++;
        else resultado.revisao++;
      } catch {
        resultado.erros++;
      }
    }));
  }
  console.info("Conciliacao MP reserva", resultado);
  return resultado;
}
