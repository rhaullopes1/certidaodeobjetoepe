CREATE OR REPLACE FUNCTION public.proteger_pedido_staff()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
  IF NEW.status IS DISTINCT FROM OLD.status
     AND NEW.status IN ('pago','gratuito','emitido')
     AND (OLD.user_id = v_uid OR (v_email <> '' AND lower(OLD.email) = v_email)) THEN
    RAISE EXCEPTION 'Você não pode confirmar o pagamento de um pedido seu';
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_proteger_pedido_staff ON public.pedidos;
CREATE TRIGGER trg_proteger_pedido_staff BEFORE UPDATE ON public.pedidos
FOR EACH ROW EXECUTE FUNCTION public.proteger_pedido_staff();

CREATE OR REPLACE FUNCTION public.operador_meu_historico()
 RETURNS TABLE(atribuicao_id uuid, protocolo text, numero_processo text, nome_parte text, tribunal_sigla text, comarca_processo text, situacao text, atribuido_em timestamp with time zone, iniciado_em timestamp with time zone, concluido_em timestamp with time zone, validado_em timestamp with time zone, devolvido_em timestamp with time zone)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  select o.id,
    case when o.validado_em is not null then p.protocolo end,
    case when o.validado_em is not null then p.numero_processo end,
    case when o.validado_em is not null then p.nome_parte end,
    case when o.validado_em is not null then p.tribunal_sigla end,
    case when o.validado_em is not null then p.comarca_processo end,
    case when o.validado_em is not null then 'validada' else 'devolvida' end,
    o.atribuido_em, o.iniciado_em, o.concluido_em, o.validado_em, o.devolvido_em
  from public.operador_pedidos o join public.pedidos p on p.id = o.pedido_id
  where o.operador_id = auth.uid()
    and private.has_role(auth.uid(), 'operador_certidao'::public.app_role)
    and (o.validado_em is not null or o.status_operacao = 'devolvido')
  order by coalesce(o.validado_em, o.devolvido_em) desc
$function$;