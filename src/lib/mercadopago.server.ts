// Integração Mercado Pago — cobrança Pix dinâmica com QR Code, link de cartão e webhook.

const API_BASE = "https://api.mercadopago.com";

// Domínio oficial: o endereço *.lovable.app redireciona (307) para cá, e o
// Mercado Pago NÃO segue redirecionamentos — as notificações se perdiam.
export const BASE_URL =
  process.env["PUBLIC_SITE_URL"] ?? "https://certidaodeobjetoepe.org";

export function temMercadoPago() {
  return Boolean(process.env["MERCADOPAGO_ACCESS_TOKEN"]);
}

function token() {
  const t = process.env["MERCADOPAGO_ACCESS_TOKEN"];
  if (!t) throw new Error("MERCADOPAGO_ACCESS_TOKEN não configurado");
  return t;
}

type MPPayment = {
  id?: number | string;
  status?: string;
  status_detail?: string;
  date_approved?: string | null;
  transaction_amount?: number;
  currency_id?: string;
  external_reference?: string | null;
  date_of_expiration?: string | null;
  point_of_interaction?: {
    transaction_data?: { qr_code?: string; qr_code_base64?: string; ticket_url?: string };
  };
};

async function mp(path: string, init?: RequestInit): Promise<MPPayment> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token()}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const texto = await res.text();
  if (!res.ok) {
    console.error(`Mercado Pago ${path} falhou [${res.status}]: ${texto}`);
    throw new Error(`Mercado Pago respondeu ${res.status}`);
  }
  return texto ? (JSON.parse(texto) as MPPayment) : {};
}

export type CobrancaPix = {
  orderId: string;
  codigo: string;
  qrCodeUrl: string | null;
  expiraEm: string | null;
};

export async function criarCobrancaPix(pedido: {
  protocolo: string;
  nomeCliente?: string;
  email: string;
  cpf: string;
  whatsapp: string;
  valorCentavos: number;
  /** Muda a cada nova cobrança do mesmo pedido (Pix vencido / reativação). */
  sufixoIdempotencia?: string;
}): Promise<CobrancaPix> {
  const expiracao = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  const pagamento = await mp("/v1/payments", {
    method: "POST",
    headers: { "X-Idempotency-Key": pedido.protocolo + (pedido.sufixoIdempotencia ? `-${pedido.sufixoIdempotencia}` : "") },
    body: JSON.stringify({
      transaction_amount: Number((pedido.valorCentavos / 100).toFixed(2)),
      description: `Certidão de Objeto e Pé - ${pedido.protocolo}`,
      payment_method_id: "pix",
      external_reference: pedido.protocolo,
      notification_url: `${BASE_URL}/api/public/webhooks/mercadopago`,
      date_of_expiration: expiracao,
      payer: {
        email: pedido.email,
        first_name: pedido.nomeCliente || `Cliente ${pedido.protocolo}`,
        identification: { type: "CPF", number: pedido.cpf.replace(/\D/g, "") },
      },
    }),
  });

  const dados = pagamento.point_of_interaction?.transaction_data;
  if (!pagamento.id || !dados?.qr_code) {
    throw new Error("Mercado Pago não retornou o QR Code Pix");
  }

  return {
    orderId: String(pagamento.id),
    codigo: dados.qr_code,
    qrCodeUrl: dados.qr_code_base64 ? `data:image/png;base64,${dados.qr_code_base64}` : null,
    expiraEm: pagamento.date_of_expiration ?? expiracao,
  };
}

/** Consulta o pagamento no Mercado Pago — fonte da verdade sobre o pagamento. */
export async function consultarCobranca(paymentId: string) {
  const pagamento = await mp(`/v1/payments/${encodeURIComponent(paymentId)}`);
  const status = pagamento.status ?? "";
  return {
    status,
    pago: status === "approved",
    cancelado: status === "cancelled" || status === "rejected" || status === "refunded",
    pagoEm: pagamento.date_approved ?? null,
    referenceId: pagamento.external_reference ?? null,
    valorCentavos: typeof pagamento.transaction_amount === "number" && Number.isFinite(pagamento.transaction_amount) ? Math.round(pagamento.transaction_amount * 100) : null,
    moeda: pagamento.currency_id ?? null,
    paymentId: pagamento.id ? String(pagamento.id) : paymentId,
  };
}

/** Limite de parcelas oferecido no cartão. */
export const PARCELAS_MAXIMAS_CARTAO = 3;

export type CheckoutCartao = {
  preferenceId: string;
  checkoutUrl: string;
  expiraEm: string | null;
};

/**
 * Cria o checkout de cartão (Checkout Pro) no Mercado Pago.
 * O Pix continua sendo gerado à parte (Opção 1), por isso o meio "pix"
 * é excluído aqui para o link ser exclusivamente de cartão, em até 3x.
 */
export async function criarCheckoutCartao(pedido: {
  protocolo: string;
  email: string;
  nome?: string;
  cpf?: string;
  quantidade: number;
  valorCentavos: number;
  sufixoIdempotencia?: string;
}): Promise<CheckoutCartao> {
  const expiraEm = new Date(Date.now() + 23 * 60 * 60 * 1000).toISOString();

  // Dados do pagador reduzem a pontuação de risco do antifraude do MP.
  const partes = (pedido.nome ?? "").trim().split(/\s+/).filter(Boolean);
  const cpfLimpo = (pedido.cpf ?? "").replace(/\D/g, "");
  const payer: Record<string, unknown> = {};
  if (partes.length) {
    payer.name = partes[0];
    if (partes.length > 1) payer.surname = partes.slice(1).join(" ");
  }
  if (pedido.email) payer.email = pedido.email;
  if (cpfLimpo.length === 11) payer.identification = { type: "CPF", number: cpfLimpo };

  const res = await fetch(`${API_BASE}/checkout/preferences`, {
    method: "POST",
    signal: AbortSignal.timeout(8000),
    headers: {
      Authorization: `Bearer ${token()}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      "X-Idempotency-Key": `pref-v3-${pedido.protocolo}${pedido.sufixoIdempotencia ? `-${pedido.sufixoIdempotencia}` : ""}`,
    },
    body: JSON.stringify({
      external_reference: pedido.protocolo,
      payer,
      notification_url: `${BASE_URL}/api/public/webhooks/mercadopago`,
      statement_descriptor: "BRASIL DOCUMENTOS",
      expires: true,
      expiration_date_to: expiraEm,
      payment_methods: {
        excluded_payment_types: [{ id: "ticket" }, { id: "bank_transfer" }],
        installments: PARCELAS_MAXIMAS_CARTAO,
      },
      back_urls: {
        success: `${BASE_URL}/pedido/${pedido.protocolo}?pagamento=ok`,
        pending: `${BASE_URL}/pedido/${pedido.protocolo}`,
        failure: `${BASE_URL}/pedido/${pedido.protocolo}`,
      },
      auto_return: "approved",
      items: [
        {
          id: pedido.protocolo,
          title:
            pedido.quantidade > 1
              ? `${pedido.quantidade} Certidões de Objeto e Pé`
              : "Certidão de Objeto e Pé",
          description: `Protocolo ${pedido.protocolo}`,
          quantity: 1,
          currency_id: "BRL",
          unit_price: Number((pedido.valorCentavos / 100).toFixed(2)),
        },
      ],
    }),
  });

  const texto = await res.text();
  if (!res.ok) {
    console.error(`Mercado Pago /checkout/preferences falhou [${res.status}]: ${texto}`);
    throw new Error(`Mercado Pago respondeu ${res.status}`);
  }
  const pref = JSON.parse(texto) as { id?: string; init_point?: string };
  if (!pref.id || !pref.init_point) {
    throw new Error("Mercado Pago não retornou o link de checkout");
  }
  return { preferenceId: pref.id, checkoutUrl: pref.init_point, expiraEm };
}

/** Pesquisa por protocolo sem criar ou alterar pagamentos. */
export async function buscarPagamentosAprovados(protocolo: string): Promise<string[]> {
  const params = new URLSearchParams({ external_reference: protocolo, status: "approved", sort: "date_created", criteria: "desc", limit: "10" });
  const res = await fetch(`${API_BASE}/v1/payments/search?${params}`, {
    headers: { Authorization: `Bearer ${token()}`, Accept: "application/json" },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error("Mercado Pago: busca indisponivel");
  const body = await res.json() as { results?: MPPayment[] };
  if (!Array.isArray(body.results)) throw new Error("Mercado Pago: busca invalida");
  return [...new Set(body.results.filter(p => p.status === "approved" && p.external_reference === protocolo && /^\d+$/.test(String(p.id))).map(p => String(p.id)))];
}

export type CobrancaRecuperacao = { id:string; status:string; referenceId:string|null; valorCentavos:number|null; moeda:string|null; metodo:string|null; expiraEm:string|null; ticketUrl:string|null; pagoEm:string|null };
export async function buscarCobrancasRecuperacao(protocolo:string):Promise<CobrancaRecuperacao[]> {
 const params=new URLSearchParams({external_reference:protocolo,limit:"50"});
 const res=await fetch(`${API_BASE}/v1/payments/search?${params}`,{headers:{Authorization:`Bearer ${token()}`,Accept:"application/json"},signal:AbortSignal.timeout(8000)});
 if(!res.ok) throw new Error("MP consulta indisponivel");
 const body=await res.json() as {results?:Array<MPPayment & {payment_method_id?:string}>;paging?:{total?:number}};
 if(!Array.isArray(body.results)|| (body.paging?.total??0)>50) throw new Error("MP resposta incompleta");
 return body.results.map(p=>({id:String(p.id??""),status:p.status??"",referenceId:p.external_reference??null,valorCentavos:typeof p.transaction_amount==="number"?Math.round(p.transaction_amount*100):null,moeda:p.currency_id??null,metodo:p.payment_method_id??null,expiraEm:p.date_of_expiration??null,ticketUrl:p.point_of_interaction?.transaction_data?.ticket_url??null,pagoEm:p.date_approved??null}));
}
