-- 1) Operador só remove arquivo enquanto a operação está ativa
CREATE OR REPLACE FUNCTION private.operador_pode_remover_protocolo(_uid uuid, _protocolo text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  select exists (select 1 from public.pedidos p
    where p.protocolo = _protocolo and private.operador_pode_remover_anexo(_uid, p.id))
$$;
REVOKE ALL ON FUNCTION private.operador_pode_remover_protocolo(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.operador_pode_remover_protocolo(uuid, text) TO authenticated, service_role;

DROP POLICY IF EXISTS "Operador remove proprios arquivos" ON storage.objects;
CREATE POLICY "Operador remove proprios arquivos" ON storage.objects
FOR DELETE TO authenticated
USING (
  bucket_id = 'pedido-anexos'
  AND owner_id = (auth.uid())::text
  AND private.operador_pode_remover_protocolo(auth.uid(), (storage.foldername(name))[1])
);

-- 2) Anexo do operador precisa estar na pasta do próprio pedido
CREATE OR REPLACE FUNCTION public.validar_anexo_operador()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  o public.operador_pedidos;
  v_protocolo text;
BEGIN
  IF private.is_staff(auth.uid()) OR auth.uid() IS NULL THEN RETURN NEW; END IF;
  SELECT * INTO o FROM public.operador_pedidos
   WHERE pedido_id = NEW.pedido_id AND operador_id = auth.uid()
     AND validado_em IS NULL AND status_operacao <> 'devolvido'
   ORDER BY atribuido_em DESC LIMIT 1 FOR UPDATE;
  IF o.id IS NULL THEN RAISE EXCEPTION 'Atribuição não encontrada'; END IF;
  IF o.status_operacao = 'concluido' THEN RAISE EXCEPTION 'Operação concluída: anexos bloqueados'; END IF;
  IF NEW.tipo <> 'certidao' OR coalesce(NEW.content_type,'') <> 'application/pdf'
     OR lower(NEW.nome_arquivo) NOT LIKE '%.pdf' OR lower(NEW.caminho) NOT LIKE '%.pdf' THEN
    RAISE EXCEPTION 'Apenas arquivos PDF da certidão são aceitos';
  END IF;
  SELECT protocolo INTO v_protocolo FROM public.pedidos WHERE id = NEW.pedido_id;
  IF v_protocolo IS NULL
     OR left(NEW.caminho, length(v_protocolo) + 1) <> v_protocolo || '/'
     OR position('..' in NEW.caminho) > 0 THEN
    RAISE EXCEPTION 'O arquivo precisa estar na pasta do próprio pedido';
  END IF;
  IF private.operador_pdfs_count(auth.uid(), NEW.pedido_id, o.atribuido_em) >= 3 THEN
    RAISE EXCEPTION 'Limite de 3 PDFs por operação atingido';
  END IF;
  RETURN NEW;
END $function$;

-- 3) Autor do contato de comarca é fixado pelo servidor
CREATE OR REPLACE FUNCTION public.fixar_autor_comarca()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL OR coalesce(auth.role(), '') <> 'authenticated' THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.autor_id := auth.uid();
  ELSE
    NEW.autor_id := OLD.autor_id;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS comarcas_contatos_fixar_autor ON public.comarcas_contatos;
CREATE TRIGGER comarcas_contatos_fixar_autor BEFORE INSERT OR UPDATE ON public.comarcas_contatos
FOR EACH ROW EXECUTE FUNCTION public.fixar_autor_comarca();

-- 4) Auditoria da CPN: horário do servidor e ações de homologação só por admin
CREATE OR REPLACE FUNCTION public.proteger_auditoria_cpn()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL OR coalesce(auth.role(), '') <> 'authenticated' THEN RETURN NEW; END IF;
  NEW.created_at := now();
  NEW.operador_id := auth.uid();
  IF NEW.acao IN ('homologar_rota','manter_verificar_rota','verificar_rota','revisar_rota')
     AND NOT private.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Somente administradores podem registrar esta ação';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS cpn_audit_logs_proteger ON public.cpn_audit_logs;
CREATE TRIGGER cpn_audit_logs_proteger BEFORE INSERT ON public.cpn_audit_logs
FOR EACH ROW EXECUTE FUNCTION public.proteger_auditoria_cpn();

-- 5) Consultas da CPN: horário do servidor
CREATE OR REPLACE FUNCTION public.fixar_horario_consulta_cpn()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL OR coalesce(auth.role(), '') <> 'authenticated' THEN RETURN NEW; END IF;
  NEW.consultado_em := now();
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS cpn_process_queries_fixar_horario ON public.cpn_process_queries;
CREATE TRIGGER cpn_process_queries_fixar_horario BEFORE INSERT ON public.cpn_process_queries
FOR EACH ROW EXECUTE FUNCTION public.fixar_horario_consulta_cpn();

-- 6) Equipe não marca como entregue um pedido próprio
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
     AND NEW.status IN ('pago','gratuito','emitido','emitida','em_analise','protocolado')
     AND (OLD.user_id = v_uid OR NEW.user_id = v_uid
          OR (v_email <> '' AND (lower(OLD.email) = v_email OR lower(NEW.email) = v_email))) THEN
    RAISE EXCEPTION 'Você não pode confirmar o pagamento ou a entrega de um pedido seu';
  END IF;
  RETURN NEW;
END $function$;

-- 7) Perfis: cada pessoa lê só o próprio; equipe consulta apenas nomes de colegas
DROP POLICY IF EXISTS "Usuario ve o proprio perfil" ON public.profiles;
CREATE POLICY "Usuario ve o proprio perfil" ON public.profiles
FOR SELECT TO authenticated
USING (id = auth.uid());

CREATE OR REPLACE FUNCTION public.nomes_da_equipe(p_ids uuid[])
RETURNS TABLE(id uuid, nome text)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  select p.id, p.nome from public.profiles p
  where private.is_staff(auth.uid())
    and p.id = any(p_ids)
    and exists (select 1 from public.user_roles r where r.user_id = p.id)
$$;
REVOKE ALL ON FUNCTION public.nomes_da_equipe(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.nomes_da_equipe(uuid[]) TO authenticated, service_role;