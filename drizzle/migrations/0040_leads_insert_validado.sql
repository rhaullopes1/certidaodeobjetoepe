DROP POLICY IF EXISTS "Qualquer visitante pode registrar um contato" ON public.leads;

CREATE POLICY "Visitante registra contato valido" ON public.leads
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    atendido = false
    AND char_length(btrim(nome)) BETWEEN 3 AND 100
    AND char_length(btrim(whatsapp)) BETWEEN 8 AND 20
    AND (email IS NULL OR char_length(email) <= 255)
    AND (numero_processo IS NULL OR char_length(numero_processo) <= 60)
    AND (uf IS NULL OR char_length(uf) <= 2)
    AND (observacoes IS NULL OR char_length(observacoes) <= 1000)
    AND char_length(origem) BETWEEN 1 AND 40
  );