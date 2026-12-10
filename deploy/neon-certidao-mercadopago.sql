-- Somente Certidao. Nao concede acesso de leitura ou update geral ao reserva_app.
BEGIN;
CREATE OR REPLACE FUNCTION public.certidao_confirmar_mp(p_protocolo text, p_payment_id text, p_valor_centavos bigint, p_pago_em timestamptz)
RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog
AS $$
DECLARE
  r public.reserva_pedidos%ROWTYPE;
  anterior text;
BEGIN
  IF p_protocolo IS NULL OR length(p_protocolo) NOT BETWEEN 1 AND 100 OR
     p_payment_id IS NULL OR p_payment_id !~ '^[0-9]{1,40}$' OR
     p_valor_centavos IS NULL OR p_valor_centavos <= 0 OR p_pago_em IS NULL THEN
    RETURN 'dados_invalidos';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('certidao:mp:' || p_payment_id, 0));
  SELECT * INTO r FROM public.reserva_pedidos
    WHERE site='certidao' AND tipo='pedido' AND dados->>'protocolo'=p_protocolo
    ORDER BY id LIMIT 1 FOR UPDATE;
  IF NOT FOUND THEN RETURN 'pedido_nao_encontrado'; END IF;
  IF (r.dados->>'valor_centavos') IS DISTINCT FROM p_valor_centavos::text THEN
    RETURN 'valor_divergente';
  END IF;
  SELECT dados->>'protocolo' INTO anterior FROM public.reserva_pedidos
    WHERE site='certidao' AND tipo='pagamento' AND dados->>'mercadopago_payment_id'=p_payment_id LIMIT 1;
  IF FOUND THEN
    IF anterior = p_protocolo THEN RETURN 'ja_confirmado'; END IF;
    RETURN 'pagamento_distinto';
  END IF;
  IF r.dados->>'status' = 'pago' THEN RETURN 'pagamento_distinto'; END IF;
  UPDATE public.reserva_pedidos SET dados=dados || jsonb_build_object(
    'status','pago','mercadopago_payment_id',p_payment_id,'mercadopago_status','approved',
    'mercadopago_external_reference',p_protocolo,'pago_em',p_pago_em)
    WHERE id=r.id;
  INSERT INTO public.reserva_pedidos(site,tipo,dados) VALUES ('certidao','pagamento',
    jsonb_build_object('protocolo',p_protocolo,'mercadopago_payment_id',p_payment_id,
    'mercadopago_status','approved','valor_centavos',p_valor_centavos,'moeda','BRL','pago_em',p_pago_em));
  RETURN 'confirmado';
END;
$$;
REVOKE ALL ON FUNCTION public.certidao_confirmar_mp(text,text,bigint,timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.certidao_confirmar_mp(text,text,bigint,timestamptz) TO reserva_app;
COMMIT;
