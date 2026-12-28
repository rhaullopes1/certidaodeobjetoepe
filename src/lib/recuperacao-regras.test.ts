import { describe, expect, it } from "vitest";
import { etapaDevida, pedidoEncerrado, ESPERA_MS, STATUS_ANTERIOR } from "./recuperacao-regras";

const H = 3600 * 1000;
const D = 24 * H;
const base = { etapa_1_em: null, etapa_2_em: null, etapa_3_em: null, etapa_4_em: null, etapa_5_em: null };
const t0 = Date.parse("2026-10-07T12:00:00Z");
const iso = (ms: number) => new Date(ms).toISOString();

describe("etapaDevida", () => {
  it("etapa 1 só após 30 min da criação", () => {
    const r = { ...base, data_criacao: iso(t0), status_automacao: "pendente" };
    expect(etapaDevida(r, t0 + 29 * 60 * 1000)).toBeNull();
    expect(etapaDevida(r, t0 + 30 * 60 * 1000)).toBe(1);
  });
  it("etapa 2 conta 12h a partir da etapa 1, não da criação", () => {
    const r = { ...base, data_criacao: iso(t0 - 100 * H), status_automacao: "etapa_1_enviada", etapa_1_em: iso(t0) };
    expect(etapaDevida(r, t0 + 1 * H)).toBeNull();
    expect(etapaDevida(r, t0 + 12 * H)).toBe(2);
  });
  it("etapa 3 conta 24h a partir da etapa 2", () => {
    const r = { ...base, data_criacao: iso(t0 - 100 * H), status_automacao: "etapa_2_enviada", etapa_1_em: iso(t0 - 50 * H), etapa_2_em: iso(t0) };
    expect(etapaDevida(r, t0 + 23 * H)).toBeNull();
    expect(etapaDevida(r, t0 + 24 * H)).toBe(3);
  });
  it("etapa 4 conta 3 dias a partir da etapa 3", () => {
    const r = { ...base, data_criacao: iso(t0 - 100 * H), status_automacao: "etapa_3_enviada", etapa_1_em: iso(t0 - 60 * H), etapa_2_em: iso(t0 - 36 * H), etapa_3_em: iso(t0) };
    expect(etapaDevida(r, t0 + 3 * D - 1000)).toBeNull();
    expect(etapaDevida(r, t0 + 3 * D)).toBe(4);
  });
  it("etapa 5 conta 7 dias a partir da etapa 4", () => {
    const r = { ...base, data_criacao: iso(t0 - 200 * H), status_automacao: "etapa_4_enviada", etapa_1_em: iso(t0 - 120 * H), etapa_2_em: iso(t0 - 96 * H), etapa_3_em: iso(t0 - 60 * H), etapa_4_em: iso(t0) };
    expect(etapaDevida(r, t0 + 7 * D - 1000)).toBeNull();
    expect(etapaDevida(r, t0 + 7 * D)).toBe(5);
  });
  it("nada após etapa 5 ou status final", () => {
    expect(etapaDevida({ ...base, data_criacao: iso(0), status_automacao: "etapa_5_enviada", etapa_5_em: iso(0) }, t0)).toBeNull();
    expect(etapaDevida({ ...base, data_criacao: iso(0), status_automacao: "recuperado" }, t0)).toBeNull();
  });
  it("cadência aprovada: 30 min, 12h, 24h, 3 dias e 7 dias", () => {
    expect(ESPERA_MS[1]).toBe(30 * 60 * 1000);
    expect(ESPERA_MS[2]).toBe(12 * H);
    expect(ESPERA_MS[3]).toBe(24 * H);
    expect(ESPERA_MS[4]).toBe(3 * D);
    expect(ESPERA_MS[5]).toBe(7 * D);
    expect(STATUS_ANTERIOR[5]).toBe("etapa_4_enviada");
  });
  it("pedido pago encerra", () => {
    expect(pedidoEncerrado({ status: "aguardando_pagamento", pago_em: iso(t0) })).toBe(true);
    expect(pedidoEncerrado({ status: "cancelado", pago_em: null })).toBe(true);
    expect(pedidoEncerrado({ status: "aguardando_pagamento", pago_em: null })).toBe(false);
  });
});
