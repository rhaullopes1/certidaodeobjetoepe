CREATE OR REPLACE FUNCTION public.proteger_pedido_staff()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
BEGIN
  IF v_uid IS NULL OR coalesce(auth.role(), '') <> 'authenticated' THEN
    RETURN NEW;
  END IF;
  IF NEW.valor_centavos IS DISTINCT FROM OLD.valor_centavos
     OR NEW.valor_original_centavos IS DISTINCT FROM OLD.valor_original_centavos
     OR NEW.quantidade IS DISTINCT FROM OLD.quantidade THEN
    RAISE EXCEPTION 'Valores do pedido não podem ser alterados pelo painel';
  END IF;
  IF NEW.user_id IS DISTINCT FROM OLD.user_id
     OR lower(coalesce(NEW.email,'')) IS DISTINCT FROM lower(coalesce(OLD.email,'')) THEN
    RAISE EXCEPTION 'Dono e e-mail do pedido não podem ser alterados pelo painel';
  END IF;
  IF NEW.status IS DISTINCT FROM OLD.status
     AND NEW.status IN ('pago','gratuito','emitido','emitida')
     AND (OLD.user_id = v_uid OR NEW.user_id = v_uid
          OR (v_email <> '' AND (lower(OLD.email) = v_email OR lower(NEW.email) = v_email))) THEN
    RAISE EXCEPTION 'Você não pode confirmar o pagamento ou a entrega de um pedido seu';
  END IF;
  RETURN NEW;
END $function$;