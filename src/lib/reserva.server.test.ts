import { afterEach, describe, expect, it, vi } from "vitest";
import { salvarNaReserva, consultarStatusNaReserva } from "./reserva.server";

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("salvarNaReserva", () => {
  it("não faz nada sem RESERVA_DATABASE_URL", async () => {
    vi.stubEnv("RESERVA_DATABASE_URL", "");
    const f = vi.fn(); vi.stubGlobal("fetch", f);
    expect(await salvarNaReserva("vidafactory", { a: 1 })).toBe(false);
    expect(f).not.toHaveBeenCalled();
  });
  it("grava pelo endpoint HTTP do Neon com o pedido em JSON", async () => {
    vi.stubEnv("RESERVA_DATABASE_URL", "postgresql://u:p@ep-x-pooler.c-2.sa-east-1.aws.neon.tech/neondb?sslmode=require");
    const f = vi.fn().mockResolvedValue(new Response("{}", { status: 200 })); vi.stubGlobal("fetch", f);
    expect(await salvarNaReserva("certidao", { protocolo: "X1" }, new Error("db down"))).toBe(true);
    const [url, init] = f.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.c-2.sa-east-1.aws.neon.tech/sql");
    const body = JSON.parse(String(init.body));
    expect(body.params).toEqual(["certidao", JSON.stringify({ protocolo: "X1" }), "db down", "pedido"]);
  });
  it("nunca lança erro quando a reserva também falha", async () => {
    vi.stubEnv("RESERVA_DATABASE_URL", "postgresql://u:p@ep-x.c-2.sa-east-1.aws.neon.tech/neondb");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await salvarNaReserva("vidafactory", {})).toBe(false);
  });
});

describe("consultarStatusNaReserva", () => {
  it("consulta apenas status com protocolo e email do pedido", async () => {
    vi.stubEnv("RESERVA_DATABASE_URL", "postgresql://u:p@ep-x.c-2.sa-east-1.aws.neon.tech/neondb");
    const f = vi.fn().mockResolvedValue(new Response(JSON.stringify({ rows: [{ status: "pago", pago_em: "2026-12-10T00:00:00Z", extra: "ignorar" }] })));
    vi.stubGlobal("fetch", f);
    expect(await consultarStatusNaReserva("COP-TESTE", "teste@example.invalid")).toEqual({ status: "pago", pagoEm: "2026-12-10T00:00:00Z" });
    expect(JSON.parse(String(f.mock.calls[0][1].body)).params).toEqual(["COP-TESTE", "teste@example.invalid"]);
  });
  it("nao inventa status quando nao existe pedido", async () => {
    vi.stubEnv("RESERVA_DATABASE_URL", "postgresql://u:p@ep-x.c-2.sa-east-1.aws.neon.tech/neondb");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ rows: [] }))));
    expect(await consultarStatusNaReserva("COP-TESTE", "teste@example.invalid")).toBeNull();
  });
});
