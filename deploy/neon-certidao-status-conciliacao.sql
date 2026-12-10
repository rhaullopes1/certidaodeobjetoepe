BEGIN;
CREATE OR REPLACE FUNCTION public.certidao_status_reserva(p_protocolo text,p_email text)
RETURNS TABLE(status text,pago_em text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
  SELECT coalesce(dados->>'status','aguardando_pagamento'),dados->>'pago_em'
  FROM public.reserva_pedidos WHERE site='certidao' AND tipo='pedido'
  AND dados->>'protocolo'=p_protocolo AND lower(dados->>'email')=lower(p_email)
  ORDER BY id DESC LIMIT 1
$$;
REVOKE ALL ON FUNCTION public.certidao_status_reserva(text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.certidao_status_reserva(text,text) TO reserva_app;
CREATE OR REPLACE FUNCTION public.certidao_pendentes_mp(p_limite integer)
RETURNS TABLE(protocolo text,valor_centavos bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
 SELECT dados->>'protocolo',(dados->>'valor_centavos')::bigint
 FROM public.reserva_pedidos WHERE site='certidao' AND tipo='pedido'
 AND coalesce(dados->>'status','aguardando_pagamento')='aguardando_pagamento'
 AND dados->>'protocolo' IS NOT NULL AND dados->>'valor_centavos' ~ '^[0-9]{1,12}$'
 AND criado_em >= now()-interval '30 days'
 ORDER BY criado_em DESC LIMIT least(greatest(coalesce(p_limite,0),0),50)
$$;
REVOKE ALL ON FUNCTION public.certidao_pendentes_mp(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.certidao_pendentes_mp(integer) TO reserva_app;
COMMIT;
