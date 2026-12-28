BEGIN;
CREATE TABLE IF NOT EXISTS public.certidao_recuperacao_reserva(
 protocolo text PRIMARY KEY, etapa integer NOT NULL DEFAULT 0 CHECK(etapa BETWEEN 0 AND 5),
 ultimo_envio timestamptz, estado text NOT NULL DEFAULT 'pendente' CHECK(estado IN ('pendente','concluido','pago','revisao','suprimido')),
 lease_id uuid, lease_ate timestamptz, tentativas integer NOT NULL DEFAULT 0,
 atualizado_em timestamptz NOT NULL DEFAULT now()
);
-- Bancos criados antes da regua de 5 etapas: substitui o limite antigo (0..3) pelo novo (0..5).
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT con.conname
    FROM pg_constraint con
    JOIN pg_class cls ON cls.oid = con.conrelid
    JOIN pg_namespace nsp ON nsp.oid = cls.relnamespace
    WHERE nsp.nspname = 'public' AND cls.relname = 'certidao_recuperacao_reserva'
      AND con.contype = 'c' AND pg_get_constraintdef(con.oid) LIKE '%etapa%'
  LOOP
    EXECUTE format('ALTER TABLE public.certidao_recuperacao_reserva DROP CONSTRAINT %I', r.conname);
  END LOOP;
END $$;
ALTER TABLE public.certidao_recuperacao_reserva
  ADD CONSTRAINT certidao_recuperacao_reserva_etapa_check CHECK (etapa BETWEEN 0 AND 5);
REVOKE ALL ON public.certidao_recuperacao_reserva FROM PUBLIC,reserva_app;
CREATE TABLE IF NOT EXISTS public.certidao_recuperacao_execucoes(
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, executado_em timestamptz NOT NULL DEFAULT now(),
 consultados integer NOT NULL, enviados integer NOT NULL, pagos integer NOT NULL, revisao integer NOT NULL, erros integer NOT NULL
);
REVOKE ALL ON public.certidao_recuperacao_execucoes FROM PUBLIC,reserva_app;
CREATE OR REPLACE FUNCTION public.certidao_recuperacao_reivindicar(p_lease uuid,p_limite integer)
RETURNS TABLE(protocolo text,email text,valor_centavos bigint,etapa integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended('certidao-recuperacao',0));
 INSERT INTO public.certidao_recuperacao_reserva AS q(protocolo)
 SELECT DISTINCT r.dados->>'protocolo' FROM public.reserva_pedidos r
 WHERE r.site='certidao' AND r.tipo='pedido' AND coalesce(r.dados->>'status','aguardando_pagamento')='aguardando_pagamento'
 AND r.dados->>'pago_em' IS NULL AND r.criado_em BETWEEN now()-interval '14 days' AND now()-interval '30 minutes'
 AND r.dados->>'protocolo' IS NOT NULL AND r.dados->>'email' LIKE '%@%'
 ON CONFLICT DO NOTHING;
 UPDATE public.certidao_recuperacao_reserva q SET estado='pago',lease_id=NULL,lease_ate=NULL,atualizado_em=now()
 WHERE q.estado='pendente' AND EXISTS(SELECT 1 FROM public.reserva_pedidos r WHERE r.site='certidao' AND r.tipo='pedido' AND r.dados->>'protocolo'=q.protocolo AND (r.dados->>'status'='pago' OR r.dados->>'pago_em' IS NOT NULL));
 RETURN QUERY WITH elegiveis AS (
 SELECT q.protocolo FROM public.certidao_recuperacao_reserva q
 JOIN LATERAL (SELECT r.dados,r.criado_em FROM public.reserva_pedidos r WHERE r.site='certidao' AND r.tipo='pedido' AND r.dados->>'protocolo'=q.protocolo ORDER BY r.id DESC LIMIT 1) p ON true
 WHERE q.estado='pendente' AND (q.lease_ate IS NULL OR q.lease_ate < now())
 AND coalesce(p.dados->>'status','aguardando_pagamento')='aguardando_pagamento' AND p.dados->>'pago_em' IS NULL
 AND p.criado_em BETWEEN now()-interval '14 days' AND now()-interval '30 minutes'
 AND p.dados->>'valor_centavos' ~ '^[0-9]{1,12}$'
 AND (q.etapa=0
      OR (q.etapa=1 AND q.ultimo_envio<=now()-interval '12 hours')
      OR (q.etapa=2 AND q.ultimo_envio<=now()-interval '24 hours')
      OR (q.etapa=3 AND q.ultimo_envio<=now()-interval '3 days')
      OR (q.etapa=4 AND q.ultimo_envio<=now()-interval '7 days'))
 ORDER BY p.criado_em ASC LIMIT least(greatest(coalesce(p_limite,0),0),10)
 ), claimed AS (
 UPDATE public.certidao_recuperacao_reserva q SET lease_id=p_lease,lease_ate=now()+interval '15 minutes',tentativas=q.tentativas+1,atualizado_em=now()
 FROM elegiveis e WHERE q.protocolo=e.protocolo RETURNING q.protocolo,q.etapa
 )
 SELECT c.protocolo,p.dados->>'email',(p.dados->>'valor_centavos')::bigint,c.etapa+1
 FROM claimed c JOIN LATERAL (SELECT r.dados FROM public.reserva_pedidos r WHERE r.site='certidao' AND r.tipo='pedido' AND r.dados->>'protocolo'=c.protocolo ORDER BY r.id DESC LIMIT 1) p ON true;
END $$;
REVOKE ALL ON FUNCTION public.certidao_recuperacao_reivindicar(uuid,integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.certidao_recuperacao_reivindicar(uuid,integer) TO reserva_app;
CREATE OR REPLACE FUNCTION public.certidao_recuperacao_finalizar(p_protocolo text,p_lease uuid,p_etapa integer,p_resultado text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
BEGIN
 IF p_resultado NOT IN ('enviado','pago','revisao','suprimido') OR p_etapa NOT BETWEEN 1 AND 5 THEN RETURN false; END IF;
 UPDATE public.certidao_recuperacao_reserva q SET
 etapa=CASE WHEN p_resultado='enviado' THEN p_etapa ELSE q.etapa END,
 ultimo_envio=CASE WHEN p_resultado='enviado' THEN now() ELSE q.ultimo_envio END,
 estado=CASE WHEN p_resultado='enviado' THEN CASE WHEN p_etapa=5 THEN 'concluido' ELSE 'pendente' END ELSE p_resultado END,
 lease_id=NULL,lease_ate=NULL,atualizado_em=now()
 WHERE q.protocolo=p_protocolo AND q.lease_id=p_lease AND q.etapa=p_etapa-1 AND q.estado='pendente';
 RETURN FOUND;
END $$;
REVOKE ALL ON FUNCTION public.certidao_recuperacao_finalizar(text,uuid,integer,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.certidao_recuperacao_finalizar(text,uuid,integer,text) TO reserva_app;
CREATE OR REPLACE FUNCTION public.certidao_recuperacao_registrar(p_consultados integer,p_enviados integer,p_pagos integer,p_revisao integer,p_erros integer)
RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog AS $$
 INSERT INTO public.certidao_recuperacao_execucoes(consultados,enviados,pagos,revisao,erros)
 VALUES(p_consultados,p_enviados,p_pagos,p_revisao,p_erros) RETURNING true
$$;
REVOKE ALL ON FUNCTION public.certidao_recuperacao_registrar(integer,integer,integer,integer,integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.certidao_recuperacao_registrar(integer,integer,integer,integer,integer) TO reserva_app;
COMMIT;
