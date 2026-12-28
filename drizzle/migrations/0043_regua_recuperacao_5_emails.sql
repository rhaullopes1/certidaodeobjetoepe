-- Regua de recuperacao passa de 3 para 5 e-mails (30 min, +12h, +24h, +3 dias, +7 dias).
ALTER TABLE public.abandoned_orders
  ADD COLUMN IF NOT EXISTS etapa_4_em timestamptz,
  ADD COLUMN IF NOT EXISTS etapa_5_em timestamptz;

-- A etapa 3 deixa de ser o "ultimo aviso"; so reescreve se o texto ainda for o original.
UPDATE public.email_sequencia_config
SET assunto = 'Seu pedido {{numero_pedido}} continua aguardando pagamento',
    corpo = 'Olá {{nome_cliente}},

Faltam poucos passos para a sua Certidão de Objeto e Pé começar a ser solicitada: o pagamento do pedido {{numero_pedido}} ainda não foi identificado.

Finalize pelo link: {{link_pagamento}}

Pix copia e cola:
{{codigo_pix}}

Se já pagou, ignore este e-mail — a confirmação é automática.'
WHERE etapa = 3 AND assunto = 'Último aviso: pedido {{numero_pedido}} expira em breve';

INSERT INTO public.email_sequencia_config (etapa, assunto, corpo)
SELECT 4, 'Seu pedido {{numero_pedido}} ainda pode ser concluído', 'Olá {{nome_cliente}},

Seu pedido {{numero_pedido}} continua salvo com todos os dados que você enviou. Basta concluir o pagamento para começarmos a solicitação junto ao tribunal.

Link de pagamento: {{link_pagamento}}

Pix copia e cola:
{{codigo_pix}}

Se já pagou, ignore este e-mail — nosso sistema confirma automaticamente.'
WHERE NOT EXISTS (SELECT 1 FROM public.email_sequencia_config WHERE etapa = 4);

INSERT INTO public.email_sequencia_config (etapa, assunto, corpo)
SELECT 5, 'Último lembrete: pedido {{numero_pedido}}', 'Olá {{nome_cliente}},

Este é o último lembrete sobre o pedido {{numero_pedido}}. Depois de hoje não enviaremos mais mensagens sobre ele.

Para concluir, use o link abaixo — o pedido é reativado automaticamente com os seus dados:

{{link_pagamento}}

Pix copia e cola:
{{codigo_pix}}

Se precisar de ajuda, é só responder este e-mail.'
WHERE NOT EXISTS (SELECT 1 FROM public.email_sequencia_config WHERE etapa = 5);
