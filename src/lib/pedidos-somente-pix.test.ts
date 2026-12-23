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

import { gerarCobranca } from "./pedidos.server";

const pedido = {
  id: "00000000-0000-0000-0000-000000000001",
  protocolo: "COP2026TESTEPIX",
  numero_processo: "0001234-56.2024.8.26.0100",
  nome_parte: "Cliente Ficticio",
  cpf: "52998224725",
  email: "simulacao@example.com",
  whatsapp: "11999999999",
  quantidade: 1,
  valor_centavos: 19700,
  status: "aguardando_pagamento",
  created_at: new Date().toISOString(),
} as unknown as Parameters<typeof gerarCobranca>[0];

describe("recebimento somente por Pix", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubEnv("MERCADOPAGO_PIX_ENABLED", "true");
    vi.stubEnv("MERCADOPAGO_ACCESS_TOKEN", "token-de-teste");
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_ficticia");
    fetchMock.mockReset().mockResolvedValue(
      new Response(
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

    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.mercadopago.com/v1/payments");
    expect(JSON.parse(String(init.body))).toMatchObject({
      payment_method_id: "pix",
      transaction_amount: valorCentavos / 100,
    });

    const gravado = atualizar.mock.calls.map((c) => c[0] as Record<string, unknown>);
    expect(gravado).toHaveLength(1);
    expect(gravado[0]).toMatchObject({ pix_codigo: "000201PIX", mercadopago_payment_id: "123" });
    expect(gravado[0]).not.toHaveProperty("checkout_url");
    expect(gravado[0]).not.toHaveProperty("stripe_session_id");
  });
});
