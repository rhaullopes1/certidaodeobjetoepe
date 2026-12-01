import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { antecedentesSchema, type AntecedentesPedidoInput } from "./antecedentes.schema";

export type AntecedentesPedidoResumo = {
  protocolo: string;
  nome: string;
  email: string;
  valorCentavos: number;
  status: string;
  criadoEm: string;
  pixCopiaECola: string | null;
  pixQrCodeUrl: string | null;
  checkoutUrl: string | null;
  confirmacaoAutomatica: boolean;
};

/**
 * Exige login com Google: o resultado só vai para o e-mail comprovado da conta,
 * nunca para um endereço digitado no formulário.
 */
export const criarPedidoAntecedentes = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: AntecedentesPedidoInput) => antecedentesSchema.parse(data))
  .handler(async ({ data, context }): Promise<AntecedentesPedidoResumo> => {
    const claims = context.claims as
      | { email?: string; app_metadata?: { provider?: string } }
      | undefined;
    const email = claims?.email?.trim().toLowerCase();
    if (!email || claims?.app_metadata?.provider !== "google") {
      throw new Error("Entre com sua conta Google para solicitar a consulta.");
    }
    const { criarPedidoAntecedentesNoBanco } = await import("./antecedentes.pedido.server");
    return criarPedidoAntecedentesNoBanco({ ...data, email }, context.userId);
  });
