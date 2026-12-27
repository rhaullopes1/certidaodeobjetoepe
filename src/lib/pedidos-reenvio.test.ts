import { describe, expect, it } from "vitest";
import { chaveReenvioEmail } from "./pedidos-reenvio";

describe("chaveReenvioEmail", () => {
  const base = Date.UTC(2026, 11, 27, 10, 0, 0);
  it("repete a chave dentro da mesma hora, evitando envios seguidos", () => {
    expect(chaveReenvioEmail("COP1", base + 59 * 60_000)).toBe(chaveReenvioEmail("COP1", base));
  });
  it("libera novo envio na hora seguinte e separa pedidos", () => {
    expect(chaveReenvioEmail("COP1", base + 60 * 60_000)).not.toBe(chaveReenvioEmail("COP1", base));
    expect(chaveReenvioEmail("COP2", base)).not.toBe(chaveReenvioEmail("COP1", base));
  });
});
