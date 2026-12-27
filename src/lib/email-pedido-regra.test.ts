import { describe, expect, it } from "vitest";
import { podeEnviarEmailDoPedido } from "./email-pedido-regra";

describe("podeEnviarEmailDoPedido", () => {
  it("recusa visitante sem conta em pedido não pago", () => {
    expect(podeEnviarEmailDoPedido({ emailPedido: "alvo@exemplo.com", emailComprovado: null })).toBe(false);
  });
  it("recusa conta cujo e-mail comprovado é outro", () => {
    expect(podeEnviarEmailDoPedido({ emailPedido: "alvo@exemplo.com", emailComprovado: "eu@exemplo.com" })).toBe(false);
  });
  it("envia quando o e-mail comprovado é o do pedido", () => {
    expect(podeEnviarEmailDoPedido({ emailPedido: " Eu@Exemplo.com", emailComprovado: "eu@exemplo.com" })).toBe(true);
  });
  it("envia quando o pagamento já foi confirmado", () => {
    expect(podeEnviarEmailDoPedido({ emailPedido: "alvo@exemplo.com", emailComprovado: null, pagoEm: "2026-12-27T00:00:00Z" })).toBe(true);
  });
});
