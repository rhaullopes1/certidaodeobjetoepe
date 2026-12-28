/** WhatsApp da empresa desativado: atendimento só por e-mail (EMAIL_CONTATO). */
export const YOUTUBE_CHANNEL = "https://youtube.com/@certidaodeobjetoepe";
export const INSTAGRAM_PROFILE = "https://www.instagram.com/certidaodeobjetoe";
export const FACEBOOK_PAGE = "https://www.facebook.com/certidaoobjetoepe";
export const GOOGLE_PROFILE = "https://share.google/Nw44tGEnb6HR84jZN";
export const TIKTOK_PROFILE = "https://www.tiktok.com/@certidodeobjetoepe";

/** Tabela de preços por quantidade de certidões (em centavos). */
export const TABELA_PRECOS: Record<number, number> = {
  1: 24780,
  2: 34780,
  3: 44780,
};

export const QUANTIDADE_MAXIMA = 3;

/** Certidão de Antecedentes Criminais Federal (Polícia Federal), por certidão. */
/** Consulta de Antecedentes Criminais Federal é gratuita: sem cobrança nem checkout. */
export const PRECO_ANTECEDENTES_CENTAVOS = 0;

export const precoCentavos = (quantidade: number) =>
  TABELA_PRECOS[Math.min(Math.max(Math.trunc(quantidade) || 1, 1), QUANTIDADE_MAXIMA)]!;

export const formatarBRL = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const PIX = {
  // CNPJ da conta Mercado Pago (61.234.511/0001-62) — o Pix fixo cai na mesma conta.
  chave: "61234511000162",
  nome: "61234511 NEUZA FERNANDES",
  cidade: "BALNEARIO CAMBORIU",
};

/** Recebedor exibido pelo banco no Pix dinâmico (Mercado Pago — conta CNPJ MEI). */
export const PIX_DINAMICO = {
  nome: "61.234.511 NEUZA FERNANDES",
  cidade: "BALNEARIO CAMBORIU",
};

export const EMAIL_CONTATO = "contato@certidaodeobjetoepe.org";

/** Dados cadastrais da empresa responsável (Decreto 7.962/2013). */
export const EMPRESA = {
  nomeFantasia: "Certidão de Objeto e Pé",
  razaoSocial: "61.234.511 NEUZA FERNANDES",
  cnpj: "61.234.511/0001-62",
  cnae: "82.19-9-99 — Preparação de documentos e serviços especializados de apoio administrativo",
  endereco: "Rua 1401, nº 200, Centro — Balneário Camboriú/SC — CEP 88330-798",
};

/** Atendimento por e-mail (o WhatsApp da empresa está desativado). Prazo exibido ao cliente. */
export const PRAZO_RESPOSTA = "Respondemos em até 2 horas úteis.";
export const emailLink = (assunto: string, mensagem = "") =>
  `mailto:${EMAIL_CONTATO}?subject=${encodeURIComponent(assunto)}${mensagem ? `&body=${encodeURIComponent(mensagem)}` : ""}`;
/** Mantido por compatibilidade: agora abre um e-mail para a equipe, não o WhatsApp. */
export const whatsappLink = (message: string) => emailLink("Atendimento — Certidão de Objeto e Pé", message);

export const STATUS_PEDIDO: Record<
  string,
  { label: string; descricao: string; tom: "pendente" | "pago" | "cancelado" }
> = {
  aguardando_pagamento: {
    label: "Pagamento pendente",
    descricao: "Assim que o pagamento cair, começamos o pedido no tribunal.",
    tom: "pendente",
  },
  pago: {
    label: "Pagamento confirmado",
    descricao: "Pagamento confirmado. Seu pedido foi enviado ao tribunal.",
    tom: "pago",
  },
  em_analise: {
    label: "Em análise",
    descricao: "Estamos conferindo os dados do processo que você informou.",
    tom: "pendente",
  },
  protocolado: {
    label: "Protocolado no tribunal",
    descricao: "O pedido da certidão foi protocolado junto ao tribunal responsável.",
    tom: "pendente",
  },
  emitida: {
    label: "Certidão emitida",
    descricao: "Pronto! A certidão foi emitida e enviada para o seu e-mail.",
    tom: "pago",
  },
  gratuito: {
    label: "Consulta gratuita",
    descricao: "Consulta gratuita registrada. O resultado é enviado por e-mail automaticamente assim que estiver disponível.",
    tom: "pago",
  },
  cancelado: {
    label: "Pedido cancelado",
    descricao: "Este pedido foi cancelado. Fale conosco pelo e-mail contato@certidaodeobjetoepe.org se precisar retomar.",
    tom: "cancelado",
  },
  expirado: {
    label: "Pedido expirado",
    descricao:
      "Este pedido ficou sem pagamento por mais de 7 dias e expirou. Faça uma nova solicitação ou fale conosco.",
    tom: "cancelado",
  },
};

/** Dias sem pagamento até o pedido expirar automaticamente. */
export const DIAS_PARA_EXPIRAR = 7;

/** Janela que a régua de recuperação continua tentando (maior que a expiração do pedido). */
export const DIAS_PARA_RECUPERACAO = 14;

/** Etapas que a equipe pode aplicar no painel administrativo, na ordem do fluxo. */
export const FLUXO_STATUS = [
  "aguardando_pagamento",
  "pago",
  "em_analise",
  "protocolado",
  "emitida",
  "cancelado",
] as const;

export const statusPedido = (status: string) =>
  STATUS_PEDIDO[status] ?? {
    label: status,
    descricao: "Status do pedido em atualização.",
    tom: "pendente" as const,
  };

export const ESTADOS = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO",
];

export const FAQ = [
  {
    q: "O que é Certidão de Objeto e Pé?",
    a: "É um documento oficial emitido pelo Poder Judiciário que apresenta um resumo do processo: o assunto discutido (objeto) e a fase atual em que ele se encontra (pé).",
  },
  {
    q: "Quanto tempo demora?",
    a: "Prazo de emissão: de 1 a 5 dias úteis, conforme a comarca e o tribunal emissor. Você acompanha cada etapa pelo número de protocolo.",
  },
  {
    q: "Preciso de advogado para solicitar?",
    a: "Não. Qualquer pessoa pode solicitar a certidão. Nossa equipe cuida do pedido junto ao tribunal e do acompanhamento até a emissão.",
  },
  {
    q: "Posso solicitar online?",
    a: "Sim. Todo o atendimento é digital: você envia os dados pelo formulário e recebe o documento em formato digital.",
  },
  {
    q: "Quais informações aparecem na certidão?",
    a: "Número do processo, vara e comarca, partes envolvidas, assunto discutido e a situação atual do andamento processual.",
  },
  {
    q: "Posso solicitar de qualquer estado?",
    a: "Sim. Atendemos todos os estados do Brasil, em tribunais estaduais, federais e trabalhistas.",
  },
  {
    q: "Qual o valor do serviço?",
    a: "O valor é por certidão, com desconto progressivo conforme a quantidade solicitada no mesmo pedido, e inclui protocolo, acompanhamento e envio do PDF. Ele é apresentado na tela de resumo logo após você preencher a solicitação, antes de qualquer pagamento. Eventuais custas do tribunal são informadas antes de qualquer cobrança adicional.",
  },
  {
    q: "A certidão remove o processo do meu nome?",
    a: "Não. A certidão não exclui nem altera o processo: ela apenas documenta oficialmente do que se trata e em que fase está, o que costuma esclarecer dúvidas de empresas e seguradoras.",
  },
];

export const PRAZO_EMISSAO = "Prazo de emissão: de 1 a 5 dias úteis, conforme a comarca e o tribunal emissor.";
