import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function exigirEquipe(context: { supabase: any; userId: string }) {
  const { data, error } = await context.supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", context.userId)
    .in("role", ["admin", "equipe"]);
  if (error || !data?.length) throw new Error("Acesso restrito à equipe.");
}

const idSchema = z.object({ id: z.string().uuid() });

export const painelRecuperacao = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await exigirEquipe(context);
    const { listarRecuperacao, lerConfig } = await import("./recuperacao.server");
    const [painel, config] = await Promise.all([listarRecuperacao(), lerConfig()]);
    return { ...painel, config };
  });

export const reenviarRecuperacao = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => idSchema.parse(data))
  .handler(async ({ data, context }) => {
    await exigirEquipe(context);
    const { reenviarEtapaManual } = await import("./recuperacao.server");
    return reenviarEtapaManual(data.id);
  });

export const marcarPagoRecuperacao = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => idSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { data: papeis, error } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin");
    if (error || !papeis?.length) throw new Error("Somente administradores podem confirmar pagamento.");
    const { marcarComoPago } = await import("./recuperacao.server");
    return marcarComoPago(data.id, context.userId);
  });

export const cancelarRecuperacaoFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => idSchema.parse(data))
  .handler(async ({ data, context }) => {
    await exigirEquipe(context);
    const { cancelarRecuperacao } = await import("./recuperacao.server");
    return cancelarRecuperacao(data.id);
  });

export const salvarEmailSequencia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) =>
    z
      .object({
        etapa: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
        assunto: z.string().trim().min(3).max(200),
        corpo: z.string().trim().min(10).max(8000),
        ativo: z.boolean(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    await exigirEquipe(context);
    const { salvarConfig } = await import("./recuperacao.server");
    return salvarConfig(data);
  });

/**
 * Envio de teste: só pode ir para o e-mail da própria pessoa logada,
 * evitando que a conta seja usada para mandar mensagens a terceiros.
 */
export const enviarEmailTeste = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) =>
    z
      .object({
        etapa: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
        email: z.string().trim().email().max(255),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    await exigirEquipe(context);
    const { emailDeTesteDaConta } = await import("./email-comprovado.server");
    const emailDaConta = await emailDeTesteDaConta(context.userId);
    if (data.email.trim().toLowerCase() !== emailDaConta) {
      throw new Error("O teste só pode ser enviado para o e-mail da sua própria conta.");
    }
    const { enviarTeste } = await import("./recuperacao.server");
    return enviarTeste(data.etapa, emailDaConta);
  });

export const enviarSmsRecuperacao = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        etapa: z.union([z.literal(1), z.literal(2), z.literal(3)]),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    await exigirEquipe(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: ab } = await supabaseAdmin
      .from("abandoned_orders")
      .select("pedido_id, protocolo, cliente_nome, status_automacao")
      .eq("id", data.id)
      .maybeSingle();
    if (!ab) throw new Error("Pedido não encontrado na recuperação.");
    if (["recuperado", "cancelado"].includes(ab.status_automacao)) {
      throw new Error("Este pedido não está mais pendente.");
    }
    const { data: pedido } = await supabaseAdmin
      .from("pedidos")
      .select("whatsapp")
      .eq("id", ab.pedido_id)
      .maybeSingle();
    const { montarSms, telefoneE164 } = await import("./sms");
    const para = telefoneE164(pedido?.whatsapp);
    if (!para) throw new Error("Pedido sem celular válido para SMS.");
    const texto = montarSms(data.etapa, { nome: ab.cliente_nome, protocolo: ab.protocolo });
    const { enviarSms } = await import("./sms.server");
    await enviarSms(para, texto);
    return { ok: true, para, texto };
  });
