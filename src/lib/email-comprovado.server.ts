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
