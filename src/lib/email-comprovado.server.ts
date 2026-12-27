import { emailComprovadoPorGoogle } from "./email-comprovado";

/** Destino permitido para e-mails de teste: só o endereço comprovado da própria conta. */
export async function emailDeTesteDaConta(userId: string): Promise<string> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.auth.admin.getUserById(userId);
  const email = error || !data?.user ? null : emailComprovadoPorGoogle(data.user);
  if (!email) {
    throw new Error("Para enviar testes, entre com o Google usando o e-mail desta conta.");
  }
  return email;
}

/** E-mail comprovado pelo Google de uma conta; null quando não há comprovação. */
export async function emailComprovadoDaConta(userId: string | null): Promise<string | null> {
  if (!userId) return null;
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.auth.admin.getUserById(userId);
    return error || !data?.user ? null : emailComprovadoPorGoogle(data.user);
  } catch (e) {
    console.error("Falha ao conferir e-mail comprovado", e);
    return null;
  }
}
