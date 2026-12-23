import { describe, expect, it } from "vitest";
import { precoCentavos } from "./site";
import { pedidoSchema } from "./pedidos.schema";

const certidao = {
  numeroProcesso: "0001234-56.2024.8.26.0100",
  nomeParte: "Cliente Ficticio",
  cpf: "52998224725",
};

describe("totais dos novos pedidos de certidão", () => {
  it.each([
    [1, 24780, 14780],
    [2, 34780, 24780],
    [3, 44780, 32780],
  ])("%i certidão(ões) custa(m) %i centavos no total", (quantidade, total, anterior) => {
    expect(precoCentavos(quantidade)).toBe(total);

    const pedido = {
      ...certidao,
      certidoes: Array.from({ length: quantidade }, () => ({ ...certidao })),
      quantidade,
      valorTotalCentavos: total,
      email: "simulacao@example.com",
      whatsapp: "11999999999",
      finalidade: "outro",
    };
    expect(pedidoSchema.safeParse(pedido).success).toBe(true);
    expect(pedidoSchema.safeParse({ ...pedido, valorTotalCentavos: anterior }).success).toBe(false);
  });
});