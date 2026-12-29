import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { atualizar } = vi.hoisted(() => ({ atualizar: vi.fn() }));

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: () => {
      const query = {
        update: (patch: Record<string, unknown>) => {
          atualizar(patch);
          return query;
        },
        eq: () => query,
        is: () => query,
        select: () => query,
        maybeSingle: async () => ({ data: null, error: null }),
      };
      return query;
    },
  },
}));

import { gerarCobranca, linkCartaoVigente } from "./pedidos.server";

const pedido = {
  id: "00000000-0000-0000-0000-000000000001",
  protocolo: "COP2026TESTEPIX",
  numero_processo: "0001234-56.2024.8.26.0100",
  nome_parte: "Cliente Ficticio",
  cpf: "52998224725",
  email: "simulacao@example.com",
  whatsapp: "11999999999",
  quantidade: 1,
  valor_centavos: 24780,
  status: "aguardando_pagamento",
  created_at: new Date().toISOString(),
} as unknown as Parameters<typeof gerarCobranca>[0];

type Chamada = { url: string; corpo: Record<string, unknown> };

describe("cobrança do pedido: Pix e cartão em até 3x", () => {
  const fetchMock = vi.fn();

  const chamadas = (): Chamada[] =>
    (fetchMock.mock.calls as [string, RequestInit][]).map(([url, init]) => ({
      url,
      corpo: JSON.parse(String(init.body)) as Record<string, unknown>,
    }));

  beforeEach(() => {
    vi.stubEnv("MERCADOPAGO_PIX_ENABLED", "true");
    vi.stubEnv("MERCADOPAGO_ACCESS_TOKEN", "token-de-teste");
    fetchMock.mockReset().mockImplementation(async (url: string) =>
      String(url).endsWith("/checkout/preferences")
        ? new Response(
            JSON.stringify({ id: "pref-1", init_point: "https://www.mercadopago.com.br/checkout/pref-1" }),
            { status: 201 },
          )
        : new Response(
            JSON.stringify({
              id: 123,
              point_of_interaction: { transaction_data: { qr_code: "000201PIX" } },
            }),
            { status: 201 },
          ),
    );
    vi.stubGlobal("fetch", fetchMock);
    atualizar.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it.each([
    [1, 24780],
    [2, 34780],
    [3, 44780],
  ])("cobra %i certidão(ões) por Pix pelo total de %i centavos", async (quantidade, valorCentavos) => {
    await gerarCobranca({ ...pedido, quantidade, valor_centavos: valorCentavos });

    const pix = chamadas().find((c) => c.url === "https://api.mercadopago.com/v1/payments");
    expect(pix?.corpo).toMatchObject({
      payment_method_id: "pix",
      transaction_amount: valorCentavos / 100,
    });
    const gravado = atualizar.mock.calls.map((c) => c[0] as Record<string, unknown>);
    expect(gravado[0]).toMatchObject({ pix_codigo: "000201PIX", mercadopago_payment_id: "123" });
  });

  it("gera o link de cartão pelo mesmo total, em até 3 parcelas e sem Pix nem boleto", async () => {
    await gerarCobranca({ ...pedido, quantidade: 2, valor_centavos: 34780 });

    const cartao = chamadas().find((c) => c.url === "https://api.mercadopago.com/checkout/preferences");
    expect(cartao?.corpo).toMatchObject({
      external_reference: "COP2026TESTEPIX",
      payment_methods: {
        installments: 3,
        excluded_payment_types: [{ id: "ticket" }, { id: "bank_transfer" }],
      },
      items: [{ quantity: 1, currency_id: "BRL", unit_price: 347.8 }],
    });
    const gravado = atualizar.mock.calls.map((c) => c[0] as Record<string, unknown>);
    expect(gravado).toContainEqual(
      expect.objectContaining({ checkout_url: "https://www.mercadopago.com.br/checkout/pref-1" }),
    );
  });

  it("não gera link de cartão para pedido que não aguarda pagamento", async () => {
    await gerarCobranca({ ...pedido, status: "pago" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reaproveita o link de cartão ainda válido e troca o vencido", async () => {
    const valido = new Date(Date.now() + 3600_000).toISOString();
    await gerarCobranca({
      ...pedido,
      mercadopago_payment_id: "123",
      checkout_url: "https://www.mercadopago.com.br/checkout/antigo",
      pix_expira_em: valido,
    });
    expect(fetchMock).not.toHaveBeenCalled();

    await gerarCobranca({
      ...pedido,
      mercadopago_payment_id: "123",
      checkout_url: "https://www.mercadopago.com.br/checkout/antigo",
      pix_expira_em: new Date(Date.now() - 1000).toISOString(),
    });
    expect(chamadas().map((c) => c.url)).toEqual(["https://api.mercadopago.com/checkout/preferences"]);
  });

  it("só considera vigente o link de cartão com validade futura", () => {
    const agora = Date.parse("2026-12-29T12:00:00Z");
    expect(linkCartaoVigente("https://x", "2026-12-29T12:00:01Z", agora)).toBe(true);
    expect(linkCartaoVigente("https://x", "2026-12-29T11:59:59Z", agora)).toBe(false);
    expect(linkCartaoVigente("https://x", null, agora)).toBe(false);
    expect(linkCartaoVigente(null, "2026-12-30T12:00:00Z", agora)).toBe(false);
  });
});
