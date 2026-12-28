/**
 * Regras puras da régua de recuperação (sem acesso a banco), para teste.
 * Cada etapa conta a partir da etapa ANTERIOR, garantindo espaçamento real.
 * Cadência aprovada: 30 min, +12h, +24h, +3 dias e +7 dias (5 e-mails em até 14 dias).
 */
export type EtapaRegua = 1 | 2 | 3 | 4 | 5;

export const ETAPAS_REGUA = [1, 2, 3, 4, 5] as const;

const MIN = 60 * 1000;
const HORA = 60 * MIN;
const DIA = 24 * HORA;

export const ESPERA_MS: Record<EtapaRegua, number> = {
  1: 30 * MIN, // após a criação do pedido
  2: 12 * HORA, // após o envio da etapa 1
  3: 24 * HORA, // após o envio da etapa 2
  4: 3 * DIA, // após o envio da etapa 3
  5: 7 * DIA, // após o envio da etapa 4
};

export const STATUS_ANTERIOR: Record<EtapaRegua, string> = {
  1: "pendente",
  2: "etapa_1_enviada",
  3: "etapa_2_enviada",
  4: "etapa_3_enviada",
  5: "etapa_4_enviada",
};

/** Status de automação que ainda podem receber um próximo e-mail. */
export const STATUS_EM_ANDAMENTO = [
  "pendente",
  "etapa_1_enviada",
  "etapa_2_enviada",
  "etapa_3_enviada",
  "etapa_4_enviada",
] as const;

type Linha = {
  data_criacao: string;
  status_automacao: string;
  etapa_1_em: string | null;
  etapa_2_em: string | null;
  etapa_3_em: string | null;
  /** Presentes only after the 5-e-mail migration; absent means the queue stops at stage 3. */
  etapa_4_em?: string | null;
  etapa_5_em?: string | null;
};

/** Retorna a etapa a enviar agora, ou null se nada é devido. */
export function etapaDevida(row: Linha, agora = Date.now()): EtapaRegua | null {
  const passou = (iso: string | null | undefined, espera: number) =>
    Boolean(iso) && agora - new Date(iso as string).getTime() >= espera;

  if (row.etapa_5_em) return null;
  if (row.status_automacao === "pendente" && !row.etapa_1_em) {
    return passou(row.data_criacao, ESPERA_MS[1]) ? 1 : null;
  }
  if (row.status_automacao === "etapa_1_enviada" && !row.etapa_2_em) {
    return passou(row.etapa_1_em, ESPERA_MS[2]) ? 2 : null;
  }
  if (row.status_automacao === "etapa_2_enviada" && !row.etapa_3_em) {
    return passou(row.etapa_2_em, ESPERA_MS[3]) ? 3 : null;
  }
  if (row.status_automacao === "etapa_3_enviada" && !row.etapa_4_em) {
    return passou(row.etapa_3_em, ESPERA_MS[4]) ? 4 : null;
  }
  if (row.status_automacao === "etapa_4_enviada" && !row.etapa_5_em) {
    return passou(row.etapa_4_em, ESPERA_MS[5]) ? 5 : null;
  }
  return null;
}

/** Status de pedido que encerram a régua. */
export function pedidoEncerrado(p: { status: string; pago_em: string | null }) {
  return Boolean(p.pago_em) || ["pago", "cancelado", "expirado", "em_analise", "protocolado", "emitida", "emitido"].includes(p.status);
}
