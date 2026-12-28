import { PIX, formatarBRL, DIAS_PARA_RECUPERACAO, emailLink } from "./site";
import { etapaDevida, pedidoEncerrado, STATUS_ANTERIOR, STATUS_EM_ANDAMENTO, ESPERA_MS } from "./recuperacao-regras";
import { gerarPixCopiaECola } from "./pix";

export const ETAPAS = [1, 2, 3, 4, 5] as const;
export type Etapa = (typeof ETAPAS)[number];

/** Espera de cada etapa (etapa 1 após a criação; demais após a etapa anterior). */
export const ATRASO_MINUTOS: Record<Etapa, number> = {
  1: ESPERA_MS[1] / 60000,
  2: ESPERA_MS[2] / 60000,
  3: ESPERA_MS[3] / 60000,
  4: ESPERA_MS[4] / 60000,
  5: ESPERA_MS[5] / 60000,
};

/** Coluna que registra o envio de cada etapa. */
export const COLUNA_ETAPA: Record<Etapa, "etapa_1_em" | "etapa_2_em" | "etapa_3_em" | "etapa_4_em" | "etapa_5_em"> = {
  1: "etapa_1_em",
  2: "etapa_2_em",
  3: "etapa_3_em",
  4: "etapa_4_em",
  5: "etapa_5_em",
};

const LOTE = 20;
const LOCK_NOME = "recuperacao-pedidos";
const LOCK_MINUTOS = 5;

const SITE_URL = "https://certidaodeobjetoepe.org";

export type AbandonedOrderRow = {
  id: string;
  pedido_id: string;
  protocolo: string;
  cliente_nome: string | null;
  cliente_email: string;
  valor_total_centavos: number;
  link_pagamento: string | null;
  codigo_pix: string | null;
  data_criacao: string;
  status_automacao: string;
  etapa_1_em: string | null;
  etapa_2_em: string | null;
  etapa_3_em: string | null;
  /** Preenchidas only after the 5-e-mail migration runs. */
  etapa_4_em?: string | null;
  etapa_5_em?: string | null;
  recuperado_em: string | null;
  valor_recuperado_centavos: number;
  ultimo_erro: string | null;
};

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

function pixDoPedido(row: { pix_codigo: string | null; valor_centavos: number; protocolo: string }) {
  return (
    row.pix_codigo ??
    gerarPixCopiaECola({
      chave: PIX.chave,
      nome: PIX.nome,
      cidade: PIX.cidade,
      valorCentavos: row.valor_centavos,
      txid: row.protocolo,
    })
  );
}

export function etapaAtual(
  row: Pick<AbandonedOrderRow, "etapa_1_em" | "etapa_2_em" | "etapa_3_em" | "etapa_4_em" | "etapa_5_em">,
) {
  if (row.etapa_5_em) return 5;
  if (row.etapa_4_em) return 4;
  if (row.etapa_3_em) return 3;
  if (row.etapa_2_em) return 2;
  if (row.etapa_1_em) return 1;
  return 0;
}

export function aplicarVariaveis(
  texto: string,
  vars: {
    nome_cliente: string;
    numero_pedido: string;
    link_pagamento: string;
    codigo_pix: string;
    valor_pedido: string;
    link_whatsapp?: string;
    bloco_oferta?: string;
  },
) {
  return texto
    .replace(/\{\{\s*nome_cliente\s*\}\}/g, vars.nome_cliente)
    .replace(/\{\{\s*numero_pedido\s*\}\}/g, vars.numero_pedido)
    .replace(/\{\{\s*link_pagamento\s*\}\}/g, vars.link_pagamento)
    .replace(/\{\{\s*codigo_pix\s*\}\}/g, vars.codigo_pix)
    .replace(/\{\{\s*valor_pedido\s*\}\}/g, vars.valor_pedido)
    .replace(/\{\{\s*link_whatsapp\s*\}\}/g, vars.link_whatsapp ?? "")
    .replace(/\{\{\s*bloco_oferta\s*\}\}/g, vars.bloco_oferta ?? "")
    .replace(/\n{3,}/g, "\n\n");
}

/** Trava de execução: evita duas rodadas simultâneas da rotina. */
async function adquirirLock() {
  const db = await admin();
  const agora = new Date();
  const expira = new Date(agora.getTime() + LOCK_MINUTOS * 60 * 1000).toISOString();

  const { data: atual } = await db
    .from("job_locks")
    .select("nome, expira_em")
    .eq("nome", LOCK_NOME)
    .maybeSingle();

  if (atual && new Date(atual.expira_em).getTime() > agora.getTime()) return false;

  if (atual) {
    const { data } = await db
      .from("job_locks")
      .update({ expira_em: expira })
      .eq("nome", LOCK_NOME)
      .lt("expira_em", agora.toISOString())
      .select("nome")
      .maybeSingle();
    return Boolean(data);
  }

  const { error } = await db.from("job_locks").insert({ nome: LOCK_NOME, expira_em: expira });
  return !error;
}

async function liberarLock() {
  const db = await admin();
  await db.from("job_locks").update({ expira_em: new Date().toISOString() }).eq("nome", LOCK_NOME);
}

/** Insere na fila de recuperação os pedidos pendentes que ainda não estão lá. */
export async function sincronizarFila() {
  const db = await admin();
  const { data: pendentes } = await db
    .from("pedidos")
    .select("id, protocolo, nome_parte, email, valor_centavos, pix_codigo, created_at")
    .eq("status", "aguardando_pagamento")
    .order("created_at", { ascending: false })
    .limit(200);

  if (!pendentes?.length) return 0;

  const { data: existentes } = await db
    .from("abandoned_orders")
    .select("pedido_id")
    .in(
      "pedido_id",
      pendentes.map((p) => p.id),
    );

  const jaNaFila = new Set((existentes ?? []).map((e) => e.pedido_id));
  const novos = pendentes
    .filter((p) => !jaNaFila.has(p.id))
    .map((p) => ({
      pedido_id: p.id,
      protocolo: p.protocolo,
      cliente_nome: p.nome_parte,
      cliente_email: p.email,
      valor_total_centavos: p.valor_centavos,
      link_pagamento: `${SITE_URL}/pedido/${p.protocolo}`,
      codigo_pix: pixDoPedido(p),
      data_criacao: p.created_at,
      status_automacao: "pendente",
    }));

  if (!novos.length) return 0;
  const { error } = await db.from("abandoned_orders").insert(novos);
  if (error) {
    console.error("Falha ao enfileirar pedidos abandonados", error);
    return 0;
  }
  return novos.length;
}

/** Reflete no registro de recuperação o status atual do pedido (pago/cancelado/expirado). */
async function sincronizarStatus() {
  const db = await admin();
  const { data: emAndamento } = await db
    .from("abandoned_orders")
    .select("id, pedido_id, valor_total_centavos, status_automacao")
    .in("status_automacao", [...STATUS_EM_ANDAMENTO])
    .limit(200);

  if (!emAndamento?.length) return;

  const { data: pedidos } = await db
    .from("pedidos")
    .select("id, status, pago_em, valor_centavos")
    .in(
      "id",
      emAndamento.map((r) => r.pedido_id),
    );

  const porId = new Map((pedidos ?? []).map((p) => [p.id, p]));

  for (const r of emAndamento) {
    const p = porId.get(r.pedido_id);
    if (!p) continue;
    if (p.status === "pago") {
      await db
        .from("abandoned_orders")
        .update({
          status_automacao: "recuperado",
          recuperado_em: p.pago_em ?? new Date().toISOString(),
          valor_recuperado_centavos: p.valor_centavos,
        })
        .eq("id", r.id);
    } else if (p.status === "cancelado" || p.status === "expirado") {
      await db.from("abandoned_orders").update({ status_automacao: "cancelado" }).eq("id", r.id);
    }
  }
}

async function configEtapa(etapa: Etapa) {
  const db = await admin();
  const { data } = await db
    .from("email_sequencia_config")
    .select("etapa, assunto, corpo, ativo")
    .eq("etapa", etapa)
    .maybeSingle();
  return data;
}

/** Link INBOUND: abre um e-mail do cliente para nossa central, já com o protocolo (o WhatsApp da empresa está desativado). */
export function linkWhatsappSuporte(protocolo: string) {
  return emailLink(`Pedido ${protocolo} — ajuda com o pagamento`, `Olá! Preciso de ajuda para concluir o pagamento do meu pedido ${protocolo}.`);
}

function blocoOferta(p: { oferta_expira_em: string | null; valor_original_centavos: number | null; valor_centavos: number } | null) {
  if (!p?.oferta_expira_em || new Date(p.oferta_expira_em).getTime() <= Date.now()) return "";
  if (!p.valor_original_centavos || p.valor_original_centavos <= p.valor_centavos) return "";
  const ate = new Date(p.oferta_expira_em).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
  });
  return `CONDIÇÃO ESPECIAL ATIVA NO SEU PEDIDO: de ${formatarBRL(p.valor_original_centavos)} por ${formatarBRL(p.valor_centavos)}, válida até ${ate} (horário de Brasília). O desconto já está aplicado no link abaixo.`;
}

/**
 * Envia o e-mail de uma etapa e marca o registro.
 * Com `marcar`, confere o pedido na hora (pago/cancelado/expirado não recebe) e
 * só avança o status se ele ainda estiver na etapa anterior (sem duplicidade).
 */
export async function enviarEtapa(row: AbandonedOrderRow, etapa: Etapa, marcar = true) {
  const db = await admin();
  const config = await configEtapa(etapa);
  if (!config || !config.ativo) return { enviado: false, motivo: "etapa_inativa" as const };

  let pedido: { status: string; pago_em: string | null; valor_centavos: number; oferta_expira_em: string | null; valor_original_centavos: number | null } | null = null;
  if (row.pedido_id !== "teste") {
    const { data } = await db
      .from("pedidos")
      .select("status, pago_em, valor_centavos, oferta_expira_em, valor_original_centavos")
      .eq("id", row.pedido_id)
      .maybeSingle();
    pedido = data;
    if (!pedido || pedidoEncerrado(pedido)) {
      if (marcar) {
        await db
          .from("abandoned_orders")
          .update({ status_automacao: pedido?.pago_em || pedido?.status === "pago" ? "recuperado" : "cancelado" })
          .eq("id", row.id);
      }
      return { enviado: false, motivo: "pedido_encerrado" as const };
    }
  }

  const linkPedido = `${SITE_URL}/pedido/${row.protocolo}`;
  const vars = {
    nome_cliente: row.cliente_nome?.split(" ")[0] || "cliente",
    numero_pedido: row.protocolo,
    link_pagamento: linkPedido,
    // Pix guardado na fila tem o valor original; se o valor mudou (ex.: oferta), manda gerar pelo link.
    codigo_pix:
      pedido && pedido.valor_centavos !== row.valor_total_centavos
        ? "Gere o Pix com o valor atualizado pelo link do pedido acima."
        : (row.codigo_pix ?? ""),
    valor_pedido: formatarBRL(pedido?.valor_centavos ?? row.valor_total_centavos),
    link_whatsapp: linkWhatsappSuporte(row.protocolo),
    bloco_oferta: etapa === 3 ? blocoOferta(pedido) : "",
  };

  const assunto = aplicarVariaveis(config.assunto, vars);
  const corpo = aplicarVariaveis(config.corpo, vars);

  const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
  const resultado = await sendTemplateEmail("recuperacao-etapa", row.cliente_email, {
    idempotencyKey: marcar ? `recuperacao-${row.protocolo}-etapa-${etapa}` : undefined,
    templateData: {
      assunto,
      corpo,
      titulo: assunto,
      ctaUrl: linkPedido,
      ctaLabel: etapa === 1 ? "Concluir pagamento" : etapa === 2 ? "Concluir agora" : "Garantir meu pedido agora",
      whatsappUrl: etapa >= 2 ? vars.link_whatsapp : undefined,
    },
  });

  if (marcar) {
    const agora = new Date().toISOString();
    const payload: Record<string, string | null> = {
      status_automacao: `etapa_${etapa}_enviada`,
      ultimo_erro: null,
      [COLUNA_ETAPA[etapa]]: agora,
    };
    // etapa_4_em/etapa_5_em so existem no banco depois da migracao da regua de 5 e-mails;
    // o guard em processarRecuperacao impede chegar aqui sem elas.
    await db
      .from("abandoned_orders")
      .update(payload as never)
      .eq("id", row.id)
      .eq("status_automacao", STATUS_ANTERIOR[etapa]);
  }

  return { enviado: resultado.sent, motivo: resultado.sent ? null : resultado.reason };
}

/**
 * Rodada da automação: sincroniza fila e status e dispara a etapa devida.
 * Protegida por trava e limitada a um lote por execução.
 */
export async function processarRecuperacao() {
  const ok = await adquirirLock();
  if (!ok) return { executou: false, enviados: 0, enfileirados: 0 };

  try {
    const enfileirados = await sincronizarFila();
    await sincronizarStatus();

    const db = await admin();
    const { data: fila } = await db
      .from("abandoned_orders")
      .select("*")
      .in("status_automacao", [...STATUS_EM_ANDAMENTO])
      .order("data_criacao", { ascending: true })
      .limit(LOTE);

    let enviados = 0;
    for (const row of (fila ?? []) as AbandonedOrderRow[]) {
      const idade = Date.now() - new Date(row.data_criacao).getTime();
      const dias = idade / (24 * 60 * 60 * 1000);
      if (dias >= DIAS_PARA_RECUPERACAO) {
        await db.from("abandoned_orders").update({ status_automacao: "cancelado" }).eq("id", row.id);
        continue;
      }

      const proxima = etapaDevida(row);
      if (!proxima) continue;
      // Sem a migracao das colunas novas, a regua para na etapa 3.
      if (proxima >= 4 && row.etapa_4_em === undefined) continue;

      try {
        const r = await enviarEtapa(row, proxima);
        if (r.enviado) enviados += 1;
      } catch (e) {
        const mensagem = e instanceof Error ? e.message : String(e);
        console.error("Falha ao enviar etapa de recuperação", row.protocolo, proxima, mensagem);
        await db.from("abandoned_orders").update({ ultimo_erro: mensagem }).eq("id", row.id);
        const status = (e as { status?: number } | null)?.status;
        if (status === 402 || status === 403 || status === 429) break;
      }
    }

    return { executou: true, enviados, enfileirados };
  } finally {
    await liberarLock();
  }
}

export type MetricasRecuperacao = {
  pendentes: number;
  emRecuperacao: number;
  recuperados: number;
  taxaRecuperacao: number;
  valorRecuperado: number;
  valorRecuperadoFormatado: string;
  valorParaRecuperar: number;
  valorParaRecuperarFormatado: string;
  porEtapa: {
    aguardando: number;
    etapa1: number;
    etapa2: number;
    etapa3: number;
    etapa4: number;
    etapa5: number;
  };
};

export async function listarRecuperacao() {
  const db = await admin();
  await sincronizarFila();
  await sincronizarStatus();

  const { data } = await db
    .from("abandoned_orders")
    .select("*")
    .order("data_criacao", { ascending: false })
    .limit(300);

  const linhasBase = ((data ?? []) as AbandonedOrderRow[]).map((r) => ({
    id: r.id,
    pedidoId: r.pedido_id,
    protocolo: r.protocolo,
    clienteNome: r.cliente_nome,
    clienteEmail: r.cliente_email,
    valorCentavos: r.valor_total_centavos,
    valorFormatado: formatarBRL(r.valor_total_centavos),
    linkPagamento: r.link_pagamento,
    dataCriacao: r.data_criacao,
    status: r.status_automacao,
    etapa: etapaAtual(r),
    ultimoEnvio: r.etapa_5_em ?? r.etapa_4_em ?? r.etapa_3_em ?? r.etapa_2_em ?? r.etapa_1_em,
    recuperadoEm: r.recuperado_em,
    ultimoErro: r.ultimo_erro,
  }));

  // Enriquece as linhas com o WhatsApp do pedido,
  // apenas o necessário para o botão de recuperação manual.
  const { data: pedidos } = await db
    .from("pedidos")
    .select("id, whatsapp")
    .in("id", linhasBase.map((l) => l.pedidoId));
  const pedidoPorId = new Map((pedidos ?? []).map((p) => [p.id, p]));

  const linhas = linhasBase.map((l) => {
    const p = pedidoPorId.get(l.pedidoId);
    return {
      ...l,
      whatsapp: p?.whatsapp ?? null,
    };
  });

  const emAndamento = linhas.filter((l) => (STATUS_EM_ANDAMENTO as readonly string[]).includes(l.status));
  const recuperados = linhas.filter((l) => l.status === "recuperado");
  const base = emAndamento.length + recuperados.length;

  const valorRecuperado = recuperados.reduce((t, l) => t + l.valorCentavos, 0);
  const valorParaRecuperar = emAndamento.reduce((t, l) => t + l.valorCentavos, 0);

  const metricas: MetricasRecuperacao = {
    pendentes: emAndamento.length,
    emRecuperacao: emAndamento.filter((l) => l.etapa > 0).length,
    recuperados: recuperados.length,
    taxaRecuperacao: base ? Math.round((recuperados.length / base) * 1000) / 10 : 0,
    valorRecuperado,
    valorRecuperadoFormatado: formatarBRL(valorRecuperado),
    valorParaRecuperar,
    valorParaRecuperarFormatado: formatarBRL(valorParaRecuperar),
    porEtapa: {
      aguardando: emAndamento.filter((l) => l.etapa === 0).length,
      etapa1: emAndamento.filter((l) => l.etapa === 1).length,
      etapa2: emAndamento.filter((l) => l.etapa === 2).length,
      etapa3: emAndamento.filter((l) => l.etapa === 3).length,
      etapa4: emAndamento.filter((l) => l.etapa === 4).length,
      etapa5: emAndamento.filter((l) => l.etapa === 5).length,
    },
  };

  return { linhas, metricas };
}

export type LinhaRecuperacao = Awaited<ReturnType<typeof listarRecuperacao>>["linhas"][number];

export async function buscarRegistro(id: string) {
  const db = await admin();
  const { data } = await db.from("abandoned_orders").select("*").eq("id", id).maybeSingle();
  return (data as AbandonedOrderRow) ?? null;
}

export async function reenviarEtapaManual(id: string) {
  const row = await buscarRegistro(id);
  if (!row) throw new Error("Registro não encontrado.");
  const etapa = Math.min(Math.max(etapaAtual(row), 1), 5) as Etapa;
  const marcarNova = etapaAtual(row) === 0;
  await enviarEtapa(row, marcarNova ? 1 : etapa, marcarNova);
  return { ok: true };
}

export async function marcarComoPago(id: string, autorId: string) {
  const db = await admin();
  const row = await buscarRegistro(id);
  if (!row) throw new Error("Registro não encontrado.");

  // Ninguém confirma o pagamento de um pedido próprio (por conta ou e-mail).
  const [{ data: pedido }, { data: autor }] = await Promise.all([
    db.from("pedidos").select("user_id, email, status").eq("id", row.pedido_id).maybeSingle(),
    db.auth.admin.getUserById(autorId),
  ]);
  if (!pedido) throw new Error("Pedido não encontrado.");
  const emailAutor = autor?.user?.email?.toLowerCase() ?? "";
  if (pedido.user_id === autorId || (emailAutor && pedido.email?.toLowerCase() === emailAutor)) {
    throw new Error("Você não pode confirmar o pagamento de um pedido seu.");
  }
  if (pedido.status !== "aguardando_pagamento") {
    throw new Error("Este pedido não está aguardando pagamento.");
  }

  await db
    .from("pedidos")
    .update({ status: "pago", pago_em: new Date().toISOString() })
    .eq("id", row.pedido_id);

  await db
    .from("abandoned_orders")
    .update({
      status_automacao: "recuperado",
      recuperado_em: new Date().toISOString(),
      valor_recuperado_centavos: row.valor_total_centavos,
    })
    .eq("id", id);

  return { ok: true };
}

export async function cancelarRecuperacao(id: string) {
  const db = await admin();
  await db.from("abandoned_orders").update({ status_automacao: "cancelado" }).eq("id", id);
  return { ok: true };
}

export async function lerConfig() {
  const db = await admin();
  const { data } = await db
    .from("email_sequencia_config")
    .select("etapa, assunto, corpo, ativo")
    .order("etapa");
  return data ?? [];
}

export async function salvarConfig(input: {
  etapa: Etapa;
  assunto: string;
  corpo: string;
  ativo: boolean;
}) {
  const db = await admin();
  const { error } = await db
    .from("email_sequencia_config")
    .update({ assunto: input.assunto, corpo: input.corpo, ativo: input.ativo })
    .eq("etapa", input.etapa);
  if (error) throw new Error("Não foi possível salvar o texto do e-mail.");
  return { ok: true };
}

export async function enviarTeste(etapa: Etapa, email: string) {
  const fake: AbandonedOrderRow = {
    id: "teste",
    pedido_id: "teste",
    protocolo: "COP2026TESTE01",
    cliente_nome: "Cliente Exemplo",
    cliente_email: email,
    valor_total_centavos: 24700,
    link_pagamento: `${SITE_URL}/pedido/COP2026TESTE01`,
    codigo_pix: "00020126...EXEMPLO",
    data_criacao: new Date().toISOString(),
    status_automacao: "pendente",
    etapa_1_em: null,
    etapa_2_em: null,
    etapa_3_em: null,
    etapa_4_em: null,
    etapa_5_em: null,
    recuperado_em: null,
    valor_recuperado_centavos: 0,
    ultimo_erro: null,
  };
  await enviarEtapa(fake, etapa, false);
  return { ok: true };
}
