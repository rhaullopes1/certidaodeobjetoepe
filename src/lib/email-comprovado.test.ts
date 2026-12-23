import { describe, expect, it } from "vitest";
import { emailComprovadoPorGoogle } from "./email-comprovado";

const google = (email: string, verificado = true) => ({
  provider: "google",
  identity_data: { email, email_verified: verificado },
});

describe("destino dos e-mails de teste", () => {
  it("libera o e-mail da conta comprovado pelo Google", () => {
    expect(
      emailComprovadoPorGoogle({ email: "Dono@Exemplo.com", identities: [google("dono@exemplo.com")] }),
    ).toBe("dono@exemplo.com");
  });

  it("recusa e-mail trocado para um endereço que o Google não comprovou", () => {
    expect(
      emailComprovadoPorGoogle({ email: "terceiro@exemplo.com", identities: [google("dono@exemplo.com")] }),
    ).toBeNull();
  });

  it("recusa conta só com senha ou com e-mail não verificado", () => {
    expect(
      emailComprovadoPorGoogle({ email: "a@exemplo.com", identities: [{ provider: "email", identity_data: { email: "a@exemplo.com", email_verified: true } }] }),
    ).toBeNull();
    expect(emailComprovadoPorGoogle({ email: "a@exemplo.com", identities: [google("a@exemplo.com", false)] })).toBeNull();
  });
});
