type Identidade = { provider?: string; identity_data?: Record<string, unknown> | null };

/**
 * E-mail da conta cuja posse foi comprovada pelo Google. O e-mail da sessão
 * sozinho não serve: ele pode ser trocado por um endereço não confirmado.
 */
export function emailComprovadoPorGoogle(usuario: {
  email?: string | null;
  identities?: Identidade[] | null;
}): string | null {
  const email = usuario.email?.trim().toLowerCase();
  if (!email) return null;
  const comprovado = (usuario.identities ?? []).some((i) => {
    const dados = i.identity_data ?? {};
    return (
      i.provider === "google" &&
      String(dados["email"] ?? "").trim().toLowerCase() === email &&
      dados["email_verified"] === true
    );
  });
  return comprovado ? email : null;
}
