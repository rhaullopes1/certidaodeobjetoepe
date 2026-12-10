-- Régua de recuperação no banco reserva (rodar uma vez no SQL Editor do Neon, como dono do banco).
-- Etapa 1: 30 min após o pedido; etapa 2: 12 h após a 1; etapa 3: 24 h após a 2; só pedidos com até 7 dias.
-- O reserva_app continua sem SELECT/UPDATE geral: só executa estas duas funções.
BEGIN;
CREATE OR REPLACE FUNCTION public.certidao_recuperacao_devidas(p_limite integer)
RETURNS TABLE(protocolo text, email text, nome text, valor_centavos bigint, etapa integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
  WITH p AS (
    SELECT DISTINCT ON (dados->>'protocolo') dados->>'protocolo' AS protocolo, dados->>'email' AS email,
      dados->>'nome_parte' AS nome, (dados->>'valor_centavos')::bigint AS valor_centavos, criado_em
    FROM public.reserva_pedidos
    WHERE site='certidao' AND tipo='pedido'
      AND coalesce(dados->>'status','aguardando_pagamento')='aguardando_pagamento'
      AND dados->>'protocolo' IS NOT NULL AND dados->>'email' LIKE '%@%'
      AND dados->>'valor_centavos' ~ '^[0-9]{1,12}$'
      AND criado_em >= now()-interval '7 days'
    ORDER BY dados->>'protocolo', id
  ), e AS (
    SELECT dados->>'protocolo' AS protocolo, max((dados->>'etapa')::int) AS etapa, max(criado_em) AS ultima
    FROM public.reserva_pedidos WHERE site='certidao' AND tipo='recuperacao' GROUP BY 1
  )
  SELECT p.protocolo, p.email, p.nome, p.valor_centavos, coalesce(e.etapa,0)+1
  FROM p LEFT JOIN e USING (protocolo)
  WHERE p.valor_centavos > 0 AND coalesce(e.etapa,0) < 3
    AND NOT EXISTS (SELECT 1 FROM public.reserva_pedidos x WHERE x.site='certidao' AND x.tipo='pagamento' AND x.dados->>'protocolo'=p.protocolo)
    AND CASE coalesce(e.etapa,0)
      WHEN 0 THEN p.criado_em <= now()-interval '30 minutes'
      WHEN 1 THEN e.ultima <= now()-interval '12 hours'
      ELSE e.ultima <= now()-interval '24 hours' END
  ORDER BY p.criado_em LIMIT least(greatest(coalesce(p_limite,0),0),20)
$$;
REVOKE ALL ON FUNCTION public.certidao_recuperacao_devidas(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.certidao_recuperacao_devidas(integer) TO reserva_app;

-- Reserva a etapa antes do envio: duas rodadas simultâneas nunca mandam o mesmo e-mail.
CREATE OR REPLACE FUNCTION public.certidao_recuperacao_marcar(p_protocolo text, p_etapa integer)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
BEGIN
  IF p_protocolo IS NULL OR length(p_protocolo) NOT BETWEEN 1 AND 100 OR p_etapa NOT BETWEEN 1 AND 3 THEN RETURN false; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('certidao:rec:' || p_protocolo, 0));
  IF EXISTS (SELECT 1 FROM public.reserva_pedidos WHERE site='certidao' AND tipo='recuperacao'
    AND dados->>'protocolo'=p_protocolo AND (dados->>'etapa')::int >= p_etapa) THEN RETURN false; END IF;
  INSERT INTO public.reserva_pedidos(site,tipo,dados)
    VALUES ('certidao','recuperacao',jsonb_build_object('protocolo',p_protocolo,'etapa',p_etapa));
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.certidao_recuperacao_marcar(text,integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.certidao_recuperacao_marcar(text,integer) TO reserva_app;
COMMIT;
