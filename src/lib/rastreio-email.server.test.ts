import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { assinaturaRastreio, rastreioValido } from "./rastreio-email.server";

const ID = "11111111-1111-4111-8111-111111111111";
const OUTRO = "22222222-2222-4222-8222-222222222222";

describe("rastreio de e-mails de campanha", () => {
  beforeEach(() => vi.stubEnv("EMAIL_TRACKING_SECRET", "segredo-de-teste"));
  afterEach(() => vi.unstubAllEnvs());

  it("aceita somente a assinatura gerada para o próprio destinatário", async () => {
    const s = await assinaturaRastreio(ID);
    expect(await rastreioValido(ID, s)).toBe(true);
    expect(await rastreioValido(OUTRO, s)).toBe(false);
  });

  it("recusa acesso sem assinatura ou com assinatura inventada", async () => {
    expect(await rastreioValido(ID, null)).toBe(false);
    expect(await rastreioValido(ID, "0".repeat(32))).toBe(false);
  });

  it("sem segredo configurado nada é registrado", async () => {
    const s = await assinaturaRastreio(ID);
    vi.stubEnv("EMAIL_TRACKING_SECRET", "");
    expect(await rastreioValido(ID, s)).toBe(false);
  });
});
