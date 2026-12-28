export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      abandoned_orders: {
        Row: {
          cliente_email: string
          cliente_nome: string | null
          codigo_pix: string | null
          created_at: string
          data_criacao: string
          etapa_1_em: string | null
          etapa_2_em: string | null
          etapa_3_em: string | null
          etapa_4_em: string | null
          etapa_5_em: string | null
          id: string
          link_pagamento: string | null
          pedido_id: string
          protocolo: string
          recuperado_em: string | null
          status_automacao: string
          ultimo_erro: string | null
          updated_at: string
          valor_recuperado_centavos: number
          valor_total_centavos: number
        }
        ComputedFields: never
        Insert: {
          cliente_email: string
          cliente_nome?: string | null
          codigo_pix?: string | null
          created_at?: string
          data_criacao?: string
          etapa_1_em?: string | null
          etapa_2_em?: string | null
          etapa_3_em?: string | null
          etapa_4_em?: string | null
          etapa_5_em?: string | null
          id?: string
          link_pagamento?: string | null
          pedido_id: string
          protocolo: string
          recuperado_em?: string | null
          status_automacao?: string
          ultimo_erro?: string | null
          updated_at?: string
          valor_recuperado_centavos?: number
          valor_total_centavos?: number
        }
        Update: {
          cliente_email?: string
          cliente_nome?: string | null
          codigo_pix?: string | null
          created_at?: string
          data_criacao?: string
          etapa_1_em?: string | null
          etapa_2_em?: string | null
          etapa_3_em?: string | null
          etapa_4_em?: string | null
          etapa_5_em?: string | null
          id?: string
          link_pagamento?: string | null
          pedido_id?: string
          protocolo?: string
          recuperado_em?: string | null
          status_automacao?: string
          ultimo_erro?: string | null
          updated_at?: string
          valor_recuperado_centavos?: number
          valor_total_centavos?: number
        }
        Relationships: [
          {
            foreignKeyName: "abandoned_orders_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: true
            referencedRelation: "pedidos"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_recipients: {
        Row: {
          aberto_em: string | null
          campaign_id: string
          clicado_em: string | null
          created_at: string
          email: string
          enviado_em: string | null
          erro: string | null
          id: string
          nome: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          aberto_em?: string | null
          campaign_id: string
          clicado_em?: string | null
          created_at?: string
          email: string
          enviado_em?: string | null
          erro?: string | null
          id?: string
          nome?: string | null
          status?: string
        }
        Update: {
          aberto_em?: string | null
          campaign_id?: string
          clicado_em?: string | null
          created_at?: string
          email?: string
          enviado_em?: string | null
          erro?: string | null
          id?: string
          nome?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_recipients_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "weekly_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      cnj_comarcas: {
        Row: {
          cidade: string | null
          codigo_origem: string
          created_at: string
          fonte_atualizada_em: string | null
          fonte_url: string | null
          foro: string | null
          id: string
          nome: string
          tribunal_id: string
          uf: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cidade?: string | null
          codigo_origem: string
          created_at?: string
          fonte_atualizada_em?: string | null
          fonte_url?: string | null
          foro?: string | null
          id?: string
          nome: string
          tribunal_id: string
          uf?: string | null
          updated_at?: string
        }
        Update: {
          cidade?: string | null
          codigo_origem?: string
          created_at?: string
          fonte_atualizada_em?: string | null
          fonte_url?: string | null
          foro?: string | null
          id?: string
          nome?: string
          tribunal_id?: string
          uf?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cnj_comarcas_tribunal_id_fkey"
            columns: ["tribunal_id"]
            isOneToOne: false
            referencedRelation: "cnj_tribunais"
            referencedColumns: ["id"]
          },
        ]
      }
      cnj_segmentos: {
        Row: {
          codigo: number
          descricao: string | null
          nome: string
        }
        ComputedFields: never
        Insert: {
          codigo: number
          descricao?: string | null
          nome: string
        }
        Update: {
          codigo?: number
          descricao?: string | null
          nome?: string
        }
        Relationships: []
      }
      cnj_tribunais: {
        Row: {
          balcao_virtual_fonte: string | null
          balcao_virtual_url: string | null
          balcao_virtual_verificada_em: string | null
          certidoes_email: string | null
          certidoes_fonte: string | null
          certidoes_fonte_normativa_url: string | null
          certidoes_instrucoes: string | null
          certidoes_telefone: string | null
          certidoes_tipo: string | null
          certidoes_url: string | null
          certidoes_verificada_em: string | null
          codigo_tr: string
          consulta_processual_fonte: string | null
          consulta_processual_url: string | null
          consulta_processual_verificada_em: string | null
          created_at: string
          id: string
          nome: string
          sede: string | null
          segmento: number
          sigla: string
          sistema: string | null
          tipo: string
          uf: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          balcao_virtual_fonte?: string | null
          balcao_virtual_url?: string | null
          balcao_virtual_verificada_em?: string | null
          certidoes_email?: string | null
          certidoes_fonte?: string | null
          certidoes_fonte_normativa_url?: string | null
          certidoes_instrucoes?: string | null
          certidoes_telefone?: string | null
          certidoes_tipo?: string | null
          certidoes_url?: string | null
          certidoes_verificada_em?: string | null
          codigo_tr: string
          consulta_processual_fonte?: string | null
          consulta_processual_url?: string | null
          consulta_processual_verificada_em?: string | null
          created_at?: string
          id?: string
          nome: string
          sede?: string | null
          segmento: number
          sigla: string
          sistema?: string | null
          tipo: string
          uf?: string | null
          updated_at?: string
        }
        Update: {
          balcao_virtual_fonte?: string | null
          balcao_virtual_url?: string | null
          balcao_virtual_verificada_em?: string | null
          certidoes_email?: string | null
          certidoes_fonte?: string | null
          certidoes_fonte_normativa_url?: string | null
          certidoes_instrucoes?: string | null
          certidoes_telefone?: string | null
          certidoes_tipo?: string | null
          certidoes_url?: string | null
          certidoes_verificada_em?: string | null
          codigo_tr?: string
          consulta_processual_fonte?: string | null
          consulta_processual_url?: string | null
          consulta_processual_verificada_em?: string | null
          created_at?: string
          id?: string
          nome?: string
          sede?: string | null
          segmento?: number
          sigla?: string
          sistema?: string | null
          tipo?: string
          uf?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cnj_tribunais_segmento_fkey"
            columns: ["segmento"]
            isOneToOne: false
            referencedRelation: "cnj_segmentos"
            referencedColumns: ["codigo"]
          },
        ]
      }
      comarcas_contatos: {
        Row: {
          ativo: boolean
          autor_id: string | null
          balcao_virtual_url: string | null
          canal_solicitacao_email: string | null
          canal_solicitacao_telefone: string | null
          canal_solicitacao_tipo: string | null
          canal_solicitacao_url: string | null
          cep: string | null
          codigo_origem_cnj: string | null
          comarca: string
          created_at: string
          documentos_exigidos: string | null
          email: string | null
          endereco: string | null
          fonte_atualizada_em: string | null
          fonte_tipo: string | null
          fonte_url: string | null
          foro: string | null
          id: string
          instrucoes_solicitacao: string | null
          observacoes: string | null
          prazo_info: string | null
          responsavel_nome: string | null
          responsavel_setor: string | null
          taxa_info: string | null
          telefone: string | null
          tribunal: string | null
          uf: string | null
          unidade_judiciaria: string | null
          updated_at: string
          vara_cartorio: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          autor_id?: string | null
          balcao_virtual_url?: string | null
          canal_solicitacao_email?: string | null
          canal_solicitacao_telefone?: string | null
          canal_solicitacao_tipo?: string | null
          canal_solicitacao_url?: string | null
          cep?: string | null
          codigo_origem_cnj?: string | null
          comarca: string
          created_at?: string
          documentos_exigidos?: string | null
          email?: string | null
          endereco?: string | null
          fonte_atualizada_em?: string | null
          fonte_tipo?: string | null
          fonte_url?: string | null
          foro?: string | null
          id?: string
          instrucoes_solicitacao?: string | null
          observacoes?: string | null
          prazo_info?: string | null
          responsavel_nome?: string | null
          responsavel_setor?: string | null
          taxa_info?: string | null
          telefone?: string | null
          tribunal?: string | null
          uf?: string | null
          unidade_judiciaria?: string | null
          updated_at?: string
          vara_cartorio?: string | null
          whatsapp?: string | null
        }
        Update: {
          ativo?: boolean
          autor_id?: string | null
          balcao_virtual_url?: string | null
          canal_solicitacao_email?: string | null
          canal_solicitacao_telefone?: string | null
          canal_solicitacao_tipo?: string | null
          canal_solicitacao_url?: string | null
          cep?: string | null
          codigo_origem_cnj?: string | null
          comarca?: string
          created_at?: string
          documentos_exigidos?: string | null
          email?: string | null
          endereco?: string | null
          fonte_atualizada_em?: string | null
          fonte_tipo?: string | null
          fonte_url?: string | null
          foro?: string | null
          id?: string
          instrucoes_solicitacao?: string | null
          observacoes?: string | null
          prazo_info?: string | null
          responsavel_nome?: string | null
          responsavel_setor?: string | null
          taxa_info?: string | null
          telefone?: string | null
          tribunal?: string | null
          uf?: string | null
          unidade_judiciaria?: string | null
          updated_at?: string
          vara_cartorio?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      content_config: {
        Row: {
          atualizado_em: string
          chave: string
          valor: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          chave: string
          valor?: NonNullable<Json>
        }
        Update: {
          atualizado_em?: string
          chave?: string
          valor?: NonNullable<Json>
        }
        Relationships: []
      }
      content_items: {
        Row: {
          agendado_para: string | null
          blocos: NonNullable<Json>
          canais: NonNullable<Json>
          created_at: string
          criado_por: string | null
          faq: NonNullable<Json>
          id: string
          meta_description: string
          modelo: string | null
          nicho: string
          publicado_em: string | null
          resumo: string
          slug: string
          status: string
          titulo: string
          topic_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agendado_para?: string | null
          blocos?: NonNullable<Json>
          canais?: NonNullable<Json>
          created_at?: string
          criado_por?: string | null
          faq?: NonNullable<Json>
          id?: string
          meta_description?: string
          modelo?: string | null
          nicho: string
          publicado_em?: string | null
          resumo?: string
          slug: string
          status?: string
          titulo: string
          topic_id?: string | null
          updated_at?: string
        }
        Update: {
          agendado_para?: string | null
          blocos?: NonNullable<Json>
          canais?: NonNullable<Json>
          created_at?: string
          criado_por?: string | null
          faq?: NonNullable<Json>
          id?: string
          meta_description?: string
          modelo?: string | null
          nicho?: string
          publicado_em?: string | null
          resumo?: string
          slug?: string
          status?: string
          titulo?: string
          topic_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_items_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "content_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      content_metrics: {
        Row: {
          canal: string
          cliques: number
          coletado_em: string
          content_item_id: string | null
          id: string
          impressoes: number
        }
        ComputedFields: never
        Insert: {
          canal: string
          cliques?: number
          coletado_em?: string
          content_item_id?: string | null
          id?: string
          impressoes?: number
        }
        Update: {
          canal?: string
          cliques?: number
          coletado_em?: string
          content_item_id?: string | null
          id?: string
          impressoes?: number
        }
        Relationships: [
          {
            foreignKeyName: "content_metrics_content_item_id_fkey"
            columns: ["content_item_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
        ]
      }
      content_topics: {
        Row: {
          angulo: string
          ativo: boolean
          campanha: string | null
          created_at: string
          data_publicacao: string | null
          horario: string | null
          id: string
          meta_description: string | null
          meta_title: string | null
          nicho: string
          objetivo: string | null
          palavra_chave: string
          palavras_secundarias: string[] | null
          prioridade: number
          slug_sugerido: string | null
          titulo: string
          ultimo_uso_em: string | null
        }
        ComputedFields: never
        Insert: {
          angulo?: string
          ativo?: boolean
          campanha?: string | null
          created_at?: string
          data_publicacao?: string | null
          horario?: string | null
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          nicho: string
          objetivo?: string | null
          palavra_chave?: string
          palavras_secundarias?: string[] | null
          prioridade?: number
          slug_sugerido?: string | null
          titulo: string
          ultimo_uso_em?: string | null
        }
        Update: {
          angulo?: string
          ativo?: boolean
          campanha?: string | null
          created_at?: string
          data_publicacao?: string | null
          horario?: string | null
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          nicho?: string
          objetivo?: string | null
          palavra_chave?: string
          palavras_secundarias?: string[] | null
          prioridade?: number
          slug_sugerido?: string | null
          titulo?: string
          ultimo_uso_em?: string | null
        }
        Relationships: []
      }
      cpn_audit_logs: {
        Row: {
          acao: string
          created_at: string
          detalhes: NonNullable<Json>
          id: string
          numero_processo: string | null
          operacao_id: string | null
          operador_id: string
          resultado: string | null
          route_id: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          created_at?: string
          detalhes?: NonNullable<Json>
          id?: string
          numero_processo?: string | null
          operacao_id?: string | null
          operador_id?: string
          resultado?: string | null
          route_id?: string | null
        }
        Update: {
          acao?: string
          created_at?: string
          detalhes?: NonNullable<Json>
          id?: string
          numero_processo?: string | null
          operacao_id?: string | null
          operador_id?: string
          resultado?: string | null
          route_id?: string | null
        }
        Relationships: []
      }
      cpn_certificate_routes: {
        Row: {
          ativo: boolean
          autenticidade_url: string | null
          automacao_cpn: string
          canais: NonNullable<Json>
          created_at: string
          custo: string | null
          excecoes: string | null
          exige_advogado: boolean | null
          exige_finalidade: boolean | null
          exige_identificacao: boolean | null
          exige_login: boolean | null
          exige_pagamento: boolean | null
          exige_peticao: boolean | null
          exige_procuracao: boolean | null
          fonte_evidencia: string | null
          fonte_trecho: string | null
          forma_entrega: string | null
          grau: string | null
          id: string
          metodo: string
          modalidade: string
          observacao_verificacao: string | null
          observacoes: string | null
          passos: NonNullable<Json>
          perfil: string
          prazo: string | null
          prioridade: number
          quem_pode: string | null
          requisitos: string | null
          responsavel_id: string | null
          sistema: string | null
          status_verificacao: string
          texto_base_solicitacao: string | null
          tipo_certidao: string
          tipo_rota: string
          tribunal_id: string
          ultima_verificacao: string | null
          updated_at: string
          url_certidao: string | null
          url_fonte: string | null
          verificado_por: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          autenticidade_url?: string | null
          automacao_cpn?: string
          canais?: NonNullable<Json>
          created_at?: string
          custo?: string | null
          excecoes?: string | null
          exige_advogado?: boolean | null
          exige_finalidade?: boolean | null
          exige_identificacao?: boolean | null
          exige_login?: boolean | null
          exige_pagamento?: boolean | null
          exige_peticao?: boolean | null
          exige_procuracao?: boolean | null
          fonte_evidencia?: string | null
          fonte_trecho?: string | null
          forma_entrega?: string | null
          grau?: string | null
          id?: string
          metodo?: string
          modalidade?: string
          observacao_verificacao?: string | null
          observacoes?: string | null
          passos?: NonNullable<Json>
          perfil?: string
          prazo?: string | null
          prioridade?: number
          quem_pode?: string | null
          requisitos?: string | null
          responsavel_id?: string | null
          sistema?: string | null
          status_verificacao?: string
          texto_base_solicitacao?: string | null
          tipo_certidao?: string
          tipo_rota?: string
          tribunal_id: string
          ultima_verificacao?: string | null
          updated_at?: string
          url_certidao?: string | null
          url_fonte?: string | null
          verificado_por?: string | null
        }
        Update: {
          ativo?: boolean
          autenticidade_url?: string | null
          automacao_cpn?: string
          canais?: NonNullable<Json>
          created_at?: string
          custo?: string | null
          excecoes?: string | null
          exige_advogado?: boolean | null
          exige_finalidade?: boolean | null
          exige_identificacao?: boolean | null
          exige_login?: boolean | null
          exige_pagamento?: boolean | null
          exige_peticao?: boolean | null
          exige_procuracao?: boolean | null
          fonte_evidencia?: string | null
          fonte_trecho?: string | null
          forma_entrega?: string | null
          grau?: string | null
          id?: string
          metodo?: string
          modalidade?: string
          observacao_verificacao?: string | null
          observacoes?: string | null
          passos?: NonNullable<Json>
          perfil?: string
          prazo?: string | null
          prioridade?: number
          quem_pode?: string | null
          requisitos?: string | null
          responsavel_id?: string | null
          sistema?: string | null
          status_verificacao?: string
          texto_base_solicitacao?: string | null
          tipo_certidao?: string
          tipo_rota?: string
          tribunal_id?: string
          ultima_verificacao?: string | null
          updated_at?: string
          url_certidao?: string | null
          url_fonte?: string | null
          verificado_por?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cpn_certificate_routes_tribunal_id_fkey"
            columns: ["tribunal_id"]
            isOneToOne: false
            referencedRelation: "cnj_tribunais"
            referencedColumns: ["id"]
          },
        ]
      }
      cpn_operacoes: {
        Row: {
          canal: string | null
          created_at: string
          demo: boolean
          destinatario: string | null
          documento_autenticidade_conferida_em: string | null
          documento_autenticidade_conferida_por: string | null
          documento_autenticidade_status: string
          documento_caminho: string | null
          documento_codigo_seguranca: string | null
          documento_nome: string | null
          documento_numero_certidao: string | null
          documento_origem: string | null
          documento_processo_confere: boolean | null
          documento_processo_extraido: string | null
          documento_recebido_em: string | null
          documento_recebido_por: string | null
          documento_sha256: string | null
          documento_tamanho: number | null
          documento_texto_extraido: boolean | null
          documento_url: string | null
          id: string
          metodo: string | null
          numero_processo: string
          observacao: string | null
          operador_id: string
          query_id: string | null
          requisitos: string | null
          route_id: string | null
          status: string
          texto_solicitacao: string | null
          tipo_certidao: string
          tribunal_sigla: string | null
          unidade: string | null
          updated_at: string
          url_oficial: string | null
        }
        ComputedFields: never
        Insert: {
          canal?: string | null
          created_at?: string
          demo?: boolean
          destinatario?: string | null
          documento_autenticidade_conferida_em?: string | null
          documento_autenticidade_conferida_por?: string | null
          documento_autenticidade_status?: string
          documento_caminho?: string | null
          documento_codigo_seguranca?: string | null
          documento_nome?: string | null
          documento_numero_certidao?: string | null
          documento_origem?: string | null
          documento_processo_confere?: boolean | null
          documento_processo_extraido?: string | null
          documento_recebido_em?: string | null
          documento_recebido_por?: string | null
          documento_sha256?: string | null
          documento_tamanho?: number | null
          documento_texto_extraido?: boolean | null
          documento_url?: string | null
          id?: string
          metodo?: string | null
          numero_processo: string
          observacao?: string | null
          operador_id?: string
          query_id?: string | null
          requisitos?: string | null
          route_id?: string | null
          status?: string
          texto_solicitacao?: string | null
          tipo_certidao?: string
          tribunal_sigla?: string | null
          unidade?: string | null
          updated_at?: string
          url_oficial?: string | null
        }
        Update: {
          canal?: string | null
          created_at?: string
          demo?: boolean
          destinatario?: string | null
          documento_autenticidade_conferida_em?: string | null
          documento_autenticidade_conferida_por?: string | null
          documento_autenticidade_status?: string
          documento_caminho?: string | null
          documento_codigo_seguranca?: string | null
          documento_nome?: string | null
          documento_numero_certidao?: string | null
          documento_origem?: string | null
          documento_processo_confere?: boolean | null
          documento_processo_extraido?: string | null
          documento_recebido_em?: string | null
          documento_recebido_por?: string | null
          documento_sha256?: string | null
          documento_tamanho?: number | null
          documento_texto_extraido?: boolean | null
          documento_url?: string | null
          id?: string
          metodo?: string | null
          numero_processo?: string
          observacao?: string | null
          operador_id?: string
          query_id?: string | null
          requisitos?: string | null
          route_id?: string | null
          status?: string
          texto_solicitacao?: string | null
          tipo_certidao?: string
          tribunal_sigla?: string | null
          unidade?: string | null
          updated_at?: string
          url_oficial?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cpn_operacoes_query_id_fkey"
            columns: ["query_id"]
            isOneToOne: false
            referencedRelation: "cpn_process_queries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cpn_operacoes_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "cpn_certificate_routes"
            referencedColumns: ["id"]
          },
        ]
      }
      cpn_process_queries: {
        Row: {
          cnj_valido: boolean
          consultado_em: string
          dados_json: NonNullable<Json>
          demo: boolean
          fonte: string | null
          id: string
          modalidade: string | null
          numero_normalizado: string | null
          numero_raw: string
          operador_id: string
          route_id: string | null
          status: string
          tribunal_sigla: string | null
        }
        ComputedFields: never
        Insert: {
          cnj_valido?: boolean
          consultado_em?: string
          dados_json?: NonNullable<Json>
          demo?: boolean
          fonte?: string | null
          id?: string
          modalidade?: string | null
          numero_normalizado?: string | null
          numero_raw: string
          operador_id?: string
          route_id?: string | null
          status: string
          tribunal_sigla?: string | null
        }
        Update: {
          cnj_valido?: boolean
          consultado_em?: string
          dados_json?: NonNullable<Json>
          demo?: boolean
          fonte?: string | null
          id?: string
          modalidade?: string | null
          numero_normalizado?: string | null
          numero_raw?: string
          operador_id?: string
          route_id?: string | null
          status?: string
          tribunal_sigla?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cpn_process_queries_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "cpn_certificate_routes"
            referencedColumns: ["id"]
          },
        ]
      }
      cron_tokens: {
        Row: {
          created_at: string
          nome: string
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          nome: string
          token: string
        }
        Update: {
          created_at?: string
          nome?: string
          token?: string
        }
        Relationships: []
      }
      email_config: {
        Row: {
          assunto: string
          ativo: boolean
          chave: string
          corpo: string
          created_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assunto: string
          ativo?: boolean
          chave: string
          corpo: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          assunto?: string
          ativo?: boolean
          chave?: string
          corpo?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_optouts: {
        Row: {
          created_at: string
          email: string
          motivo: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          motivo?: string
        }
        Update: {
          created_at?: string
          email?: string
          motivo?: string
        }
        Relationships: []
      }
      email_sequencia_config: {
        Row: {
          assunto: string
          ativo: boolean
          corpo: string
          created_at: string
          etapa: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assunto: string
          ativo?: boolean
          corpo: string
          created_at?: string
          etapa: number
          updated_at?: string
        }
        Update: {
          assunto?: string
          ativo?: boolean
          corpo?: string
          created_at?: string
          etapa?: number
          updated_at?: string
        }
        Relationships: []
      }
      emissoes_antecedentes: {
        Row: {
          certidao_codigo: string | null
          certidao_numero: string | null
          created_at: string
          email_enviado_em: string | null
          emissao_datahora: string | null
          emitida_em: string | null
          erro: string | null
          id: string
          mensagem: string | null
          negativa: boolean | null
          payload: Json | null
          pedido_id: string
          proxima_tentativa_em: string | null
          site_receipt: string | null
          status: string
          tentativas: number
          updated_at: string
          validade_data: string | null
          whatsapp_enviado_em: string | null
        }
        ComputedFields: never
        Insert: {
          certidao_codigo?: string | null
          certidao_numero?: string | null
          created_at?: string
          email_enviado_em?: string | null
          emissao_datahora?: string | null
          emitida_em?: string | null
          erro?: string | null
          id?: string
          mensagem?: string | null
          negativa?: boolean | null
          payload?: Json | null
          pedido_id: string
          proxima_tentativa_em?: string | null
          site_receipt?: string | null
          status?: string
          tentativas?: number
          updated_at?: string
          validade_data?: string | null
          whatsapp_enviado_em?: string | null
        }
        Update: {
          certidao_codigo?: string | null
          certidao_numero?: string | null
          created_at?: string
          email_enviado_em?: string | null
          emissao_datahora?: string | null
          emitida_em?: string | null
          erro?: string | null
          id?: string
          mensagem?: string | null
          negativa?: boolean | null
          payload?: Json | null
          pedido_id?: string
          proxima_tentativa_em?: string | null
          site_receipt?: string | null
          status?: string
          tentativas?: number
          updated_at?: string
          validade_data?: string | null
          whatsapp_enviado_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "emissoes_antecedentes_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: true
            referencedRelation: "pedidos"
            referencedColumns: ["id"]
          },
        ]
      }
      fila_mensal_contador: {
        Row: {
          mes: string
          ultimo: number
        }
        ComputedFields: never
        Insert: {
          mes: string
          ultimo?: number
        }
        Update: {
          mes?: string
          ultimo?: number
        }
        Relationships: []
      }
      job_locks: {
        Row: {
          created_at: string
          expira_em: string
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expira_em: string
          nome: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          expira_em?: string
          nome?: string
          updated_at?: string
        }
        Relationships: []
      }
      keepalive_heartbeat: {
        Row: {
          batido_em: string
          id: number
        }
        ComputedFields: never
        Insert: {
          batido_em?: string
          id?: number
        }
        Update: {
          batido_em?: string
          id?: number
        }
        Relationships: []
      }
      leads: {
        Row: {
          atendido: boolean
          created_at: string
          email: string | null
          id: string
          nome: string
          numero_processo: string | null
          observacoes: string | null
          origem: string
          uf: string | null
          updated_at: string
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          atendido?: boolean
          created_at?: string
          email?: string | null
          id?: string
          nome: string
          numero_processo?: string | null
          observacoes?: string | null
          origem?: string
          uf?: string | null
          updated_at?: string
          whatsapp: string
        }
        Update: {
          atendido?: boolean
          created_at?: string
          email?: string | null
          id?: string
          nome?: string
          numero_processo?: string | null
          observacoes?: string | null
          origem?: string
          uf?: string | null
          updated_at?: string
          whatsapp?: string
        }
        Relationships: []
      }
      operador_pedidos: {
        Row: {
          atribuido_em: string
          atribuido_por: string | null
          checklist: NonNullable<Json>
          concluido_em: string | null
          created_at: string
          devolvido_em: string | null
          id: string
          iniciado_em: string | null
          nota_operador: string | null
          observacao_admin: string | null
          observacao_operador: string | null
          operador_id: string
          pedido_id: string
          pendencia_em: string | null
          pendencia_motivo: string | null
          pendencia_observacao: string | null
          status_operacao: string
          updated_at: string
          validado_em: string | null
          validado_por: string | null
        }
        ComputedFields: never
        Insert: {
          atribuido_em?: string
          atribuido_por?: string | null
          checklist?: NonNullable<Json>
          concluido_em?: string | null
          created_at?: string
          devolvido_em?: string | null
          id?: string
          iniciado_em?: string | null
          nota_operador?: string | null
          observacao_admin?: string | null
          observacao_operador?: string | null
          operador_id: string
          pedido_id: string
          pendencia_em?: string | null
          pendencia_motivo?: string | null
          pendencia_observacao?: string | null
          status_operacao?: string
          updated_at?: string
          validado_em?: string | null
          validado_por?: string | null
        }
        Update: {
          atribuido_em?: string
          atribuido_por?: string | null
          checklist?: NonNullable<Json>
          concluido_em?: string | null
          created_at?: string
          devolvido_em?: string | null
          id?: string
          iniciado_em?: string | null
          nota_operador?: string | null
          observacao_admin?: string | null
          observacao_operador?: string | null
          operador_id?: string
          pedido_id?: string
          pendencia_em?: string | null
          pendencia_motivo?: string | null
          pendencia_observacao?: string | null
          status_operacao?: string
          updated_at?: string
          validado_em?: string | null
          validado_por?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "operador_pedidos_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "pedidos"
            referencedColumns: ["id"]
          },
        ]
      }
      pedido_andamentos: {
        Row: {
          autor_id: string | null
          comarca_contato_id: string | null
          created_at: string
          id: string
          observacao: string | null
          observacao_interna: string | null
          pedido_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          autor_id?: string | null
          comarca_contato_id?: string | null
          created_at?: string
          id?: string
          observacao?: string | null
          observacao_interna?: string | null
          pedido_id: string
          status: string
        }
        Update: {
          autor_id?: string | null
          comarca_contato_id?: string | null
          created_at?: string
          id?: string
          observacao?: string | null
          observacao_interna?: string | null
          pedido_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "pedido_andamentos_comarca_contato_fk"
            columns: ["comarca_contato_id"]
            isOneToOne: false
            referencedRelation: "comarcas_contatos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pedido_andamentos_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "pedidos"
            referencedColumns: ["id"]
          },
        ]
      }
      pedido_anexos: {
        Row: {
          autor_id: string | null
          caminho: string
          content_type: string | null
          created_at: string
          id: string
          nome_arquivo: string
          pedido_id: string
          tamanho_bytes: number | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          autor_id?: string | null
          caminho: string
          content_type?: string | null
          created_at?: string
          id?: string
          nome_arquivo: string
          pedido_id: string
          tamanho_bytes?: number | null
          tipo?: string
        }
        Update: {
          autor_id?: string | null
          caminho?: string
          content_type?: string | null
          created_at?: string
          id?: string
          nome_arquivo?: string
          pedido_id?: string
          tamanho_bytes?: number | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "pedido_anexos_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "pedidos"
            referencedColumns: ["id"]
          },
        ]
      }
      pedidos: {
        Row: {
          acesso_token: string
          ant_nascimento: string | null
          ant_nome_mae: string | null
          ant_nome_pai: string | null
          ant_uf_nascimento: string | null
          certidoes: NonNullable<Json>
          checkout_url: string | null
          cidade: string | null
          cidade_processo: string | null
          codigo_origem_cnj: string | null
          comarca_processo: string | null
          cpf: string
          created_at: string
          email: string
          fila_mes: string | null
          fila_numero: number | null
          finalidade: string | null
          foro: string | null
          id: string
          lembrete_enviado_em: string | null
          mercadopago_external_reference: string | null
          mercadopago_payment_id: string | null
          mercadopago_pix_expira_em: string | null
          mercadopago_status: string | null
          nome_parte: string | null
          numero_processo: string
          observacoes: string | null
          oferta_expira_em: string | null
          pagbank_order_id: string | null
          pago_em: string | null
          pix_codigo: string | null
          pix_expira_em: string | null
          pix_qrcode_url: string | null
          processo_confianca: string | null
          processo_dados: Json | null
          processo_enriquecido: boolean
          processo_enriquecido_em: string | null
          processo_fonte: string | null
          protocolo: string
          quantidade: number
          reativacao_contato_em: string | null
          reativacao_email_em: string | null
          reativado_em: string | null
          segmento_judiciario: string | null
          sistema_processual: string | null
          status: string
          stripe_session_id: string | null
          tipo: string
          tribunal_nome: string | null
          tribunal_sigla: string | null
          uf: string | null
          uf_processo: string | null
          unidade_judiciaria: string | null
          updated_at: string
          user_id: string | null
          valor_centavos: number
          valor_original_centavos: number | null
          vara: string | null
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          acesso_token?: string
          ant_nascimento?: string | null
          ant_nome_mae?: string | null
          ant_nome_pai?: string | null
          ant_uf_nascimento?: string | null
          certidoes?: NonNullable<Json>
          checkout_url?: string | null
          cidade?: string | null
          cidade_processo?: string | null
          codigo_origem_cnj?: string | null
          comarca_processo?: string | null
          cpf: string
          created_at?: string
          email: string
          fila_mes?: string | null
          fila_numero?: number | null
          finalidade?: string | null
          foro?: string | null
          id?: string
          lembrete_enviado_em?: string | null
          mercadopago_external_reference?: string | null
          mercadopago_payment_id?: string | null
          mercadopago_pix_expira_em?: string | null
          mercadopago_status?: string | null
          nome_parte?: string | null
          numero_processo: string
          observacoes?: string | null
          oferta_expira_em?: string | null
          pagbank_order_id?: string | null
          pago_em?: string | null
          pix_codigo?: string | null
          pix_expira_em?: string | null
          pix_qrcode_url?: string | null
          processo_confianca?: string | null
          processo_dados?: Json | null
          processo_enriquecido?: boolean
          processo_enriquecido_em?: string | null
          processo_fonte?: string | null
          protocolo: string
          quantidade?: number
          reativacao_contato_em?: string | null
          reativacao_email_em?: string | null
          reativado_em?: string | null
          segmento_judiciario?: string | null
          sistema_processual?: string | null
          status?: string
          stripe_session_id?: string | null
          tipo?: string
          tribunal_nome?: string | null
          tribunal_sigla?: string | null
          uf?: string | null
          uf_processo?: string | null
          unidade_judiciaria?: string | null
          updated_at?: string
          user_id?: string | null
          valor_centavos?: number
          valor_original_centavos?: number | null
          vara?: string | null
          whatsapp: string
        }
        Update: {
          acesso_token?: string
          ant_nascimento?: string | null
          ant_nome_mae?: string | null
          ant_nome_pai?: string | null
          ant_uf_nascimento?: string | null
          certidoes?: NonNullable<Json>
          checkout_url?: string | null
          cidade?: string | null
          cidade_processo?: string | null
          codigo_origem_cnj?: string | null
          comarca_processo?: string | null
          cpf?: string
          created_at?: string
          email?: string
          fila_mes?: string | null
          fila_numero?: number | null
          finalidade?: string | null
          foro?: string | null
          id?: string
          lembrete_enviado_em?: string | null
          mercadopago_external_reference?: string | null
          mercadopago_payment_id?: string | null
          mercadopago_pix_expira_em?: string | null
          mercadopago_status?: string | null
          nome_parte?: string | null
          numero_processo?: string
          observacoes?: string | null
          oferta_expira_em?: string | null
          pagbank_order_id?: string | null
          pago_em?: string | null
          pix_codigo?: string | null
          pix_expira_em?: string | null
          pix_qrcode_url?: string | null
          processo_confianca?: string | null
          processo_dados?: Json | null
          processo_enriquecido?: boolean
          processo_enriquecido_em?: string | null
          processo_fonte?: string | null
          protocolo?: string
          quantidade?: number
          reativacao_contato_em?: string | null
          reativacao_email_em?: string | null
          reativado_em?: string | null
          segmento_judiciario?: string | null
          sistema_processual?: string | null
          status?: string
          stripe_session_id?: string | null
          tipo?: string
          tribunal_nome?: string | null
          tribunal_sigla?: string | null
          uf?: string | null
          uf_processo?: string | null
          unidade_judiciaria?: string | null
          updated_at?: string
          user_id?: string | null
          valor_centavos?: number
          valor_original_centavos?: number | null
          vara?: string | null
          whatsapp?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          boas_vindas_em: string | null
          created_at: string
          email: string | null
          id: string
          nome: string | null
          provider: string | null
          status_conta: string
          ultimo_email_enviado: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          boas_vindas_em?: string | null
          created_at?: string
          email?: string | null
          id: string
          nome?: string | null
          provider?: string | null
          status_conta?: string
          ultimo_email_enviado?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          boas_vindas_em?: string | null
          created_at?: string
          email?: string | null
          id?: string
          nome?: string | null
          provider?: string | null
          status_conta?: string
          ultimo_email_enviado?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      publication_jobs: {
        Row: {
          agendado_para: string
          canal: string
          content_item_id: string
          created_at: string
          id: string
          idempotency_key: string
          publicado_em: string | null
          status: string
          tentativas: number
          ultimo_erro: string | null
          updated_at: string
          url_publicada: string | null
        }
        ComputedFields: never
        Insert: {
          agendado_para?: string
          canal: string
          content_item_id: string
          created_at?: string
          id?: string
          idempotency_key: string
          publicado_em?: string | null
          status?: string
          tentativas?: number
          ultimo_erro?: string | null
          updated_at?: string
          url_publicada?: string | null
        }
        Update: {
          agendado_para?: string
          canal?: string
          content_item_id?: string
          created_at?: string
          id?: string
          idempotency_key?: string
          publicado_em?: string | null
          status?: string
          tentativas?: number
          ultimo_erro?: string | null
          updated_at?: string
          url_publicada?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "publication_jobs_content_item_id_fkey"
            columns: ["content_item_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
        ]
      }
      publication_logs: {
        Row: {
          canal: string | null
          content_item_id: string | null
          created_at: string
          id: string
          job_id: string | null
          mensagem: string
          nivel: string
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          canal?: string | null
          content_item_id?: string | null
          created_at?: string
          id?: string
          job_id?: string | null
          mensagem: string
          nivel?: string
          payload?: NonNullable<Json>
        }
        Update: {
          canal?: string | null
          content_item_id?: string | null
          created_at?: string
          id?: string
          job_id?: string | null
          mensagem?: string
          nivel?: string
          payload?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "publication_logs_content_item_id_fkey"
            columns: ["content_item_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "publication_logs_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "publication_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      social_accounts: {
        Row: {
          atualizado_em: string
          canal: string
          conectado: boolean
          config: NonNullable<Json>
          id: string
          nome: string
          secret_esperado: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          canal: string
          conectado?: boolean
          config?: NonNullable<Json>
          id?: string
          nome?: string
          secret_esperado?: string
        }
        Update: {
          atualizado_em?: string
          canal?: string
          conectado?: boolean
          config?: NonNullable<Json>
          id?: string
          nome?: string
          secret_esperado?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      webhook_eventos: {
        Row: {
          created_at: string
          evento_id: string | null
          id: string
          payload: Json | null
          payment_id: string | null
          provedor: string
          resultado: string | null
          tipo: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          evento_id?: string | null
          id?: string
          payload?: Json | null
          payment_id?: string | null
          provedor: string
          resultado?: string | null
          tipo?: string | null
        }
        Update: {
          created_at?: string
          evento_id?: string | null
          id?: string
          payload?: Json | null
          payment_id?: string | null
          provedor?: string
          resultado?: string | null
          tipo?: string | null
        }
        Relationships: []
      }
      weekly_campaigns: {
        Row: {
          agendamento_data: string | null
          assunto: string
          conteudo_html: string
          created_at: string
          enviado_em: string | null
          id: string
          status: string
          titulo: string
          total_destinatarios: number
          total_enviados: number
          total_falhas: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agendamento_data?: string | null
          assunto: string
          conteudo_html: string
          created_at?: string
          enviado_em?: string | null
          id?: string
          status?: string
          titulo: string
          total_destinatarios?: number
          total_enviados?: number
          total_falhas?: number
          updated_at?: string
        }
        Update: {
          agendamento_data?: string | null
          assunto?: string
          conteudo_html?: string
          created_at?: string
          enviado_em?: string | null
          id?: string
          status?: string
          titulo?: string
          total_destinatarios?: number
          total_enviados?: number
          total_falhas?: number
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      avisar_fila_operacao: { Args: { p_operador: string }; Returns: undefined }
      listar_operadores_certidao: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          id: string
          nome: string
        }[]
      }
      nomes_da_equipe: {
        Args: { p_ids: string[] }
        Returns: {
          id: string
          nome: string
        }[]
      }
      operador_anexos: {
        Args: { p_atribuicao: string }
        Returns: {
          caminho: string
          created_at: string
          id: string
          meu: boolean
          nome_arquivo: string
          tamanho_bytes: number
        }[]
      }
      operador_atualizar_etapa: {
        Args: { p_atribuicao: string; p_observacao?: string; p_status: string }
        Returns: undefined
      }
      operador_historico: {
        Args: { p_atribuicao: string }
        Returns: {
          created_at: string
          id: string
          observacao: string
          status: string
        }[]
      }
      operador_meu_historico: {
        Args: Record<PropertyKey, never>
        Returns: {
          atribuicao_id: string
          atribuido_em: string
          comarca_processo: string
          concluido_em: string
          devolvido_em: string
          iniciado_em: string
          nome_parte: string
          numero_processo: string
          protocolo: string
          situacao: string
          tribunal_sigla: string
          validado_em: string
        }[]
      }
      operador_minha_fila: {
        Args: Record<PropertyKey, never>
        Returns: {
          atribuicao_id: string
          atribuido_em: string
          cidade_processo: string
          comarca_processo: string
          concluido_em: string
          fila_numero: number
          finalidade: string
          foro: string
          iniciado_em: string
          nome_parte: string
          numero_processo: string
          pago_em: string
          pdfs: number
          pedido_id: string
          pendencia_em: string
          pendencia_motivo: string
          protocolo: string
          quantidade: number
          status_operacao: string
          tribunal_sigla: string
          uf_processo: string
          vara: string
        }[]
      }
      operador_pedido_detalhe: {
        Args: { p_atribuicao: string }
        Returns: {
          atribuicao_id: string
          atribuido_em: string
          certidoes: Json
          checklist: Json
          cidade_processo: string
          comarca_processo: string
          concluido_em: string
          cpf: string
          finalidade: string
          foro: string
          iniciado_em: string
          nome_parte: string
          nota_operador: string
          numero_processo: string
          observacao_operador: string
          observacoes: string
          pedido_id: string
          pendencia_em: string
          pendencia_motivo: string
          pendencia_observacao: string
          protocolo: string
          quantidade: number
          sistema_processual: string
          status_operacao: string
          tribunal_nome: string
          tribunal_sigla: string
          uf_processo: string
          unidade_judiciaria: string
          vara: string
        }[]
      }
      operador_registrar_pendencia: {
        Args: { p_atribuicao: string; p_motivo: string; p_observacao?: string }
        Returns: undefined
      }
      operador_resolver_pendencia: {
        Args: { p_atribuicao: string; p_observacao?: string }
        Returns: undefined
      }
      operador_salvar_checklist: {
        Args: { p_atribuicao: string; p_item: string; p_marcado: boolean }
        Returns: undefined
      }
      operador_salvar_nota: {
        Args: { p_atribuicao: string; p_nota: string }
        Returns: undefined
      }
      operador_tempos_entrega: {
        Args: Record<PropertyKey, never>
        Returns: {
          atribuicao_id: string
          atribuido_em: string
          concluido_em: string
          finalidade: string
          status_operacao: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "equipe" | "operador_certidao"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "equipe", "operador_certidao"],
    },
  },
} as const
