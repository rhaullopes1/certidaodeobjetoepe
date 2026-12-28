export interface EstadoDedicadoConfig {
  slug: "pr" | "rs" | "go";
  uf: string;
  nome: string;
  tribunal: string;
  tribunalNome: string;
  title: string;
  description: string;
  h1: string;
  heroTexto: string;
  bloco1Titulo: string;
  bloco1Texto: string;
  bloco2Titulo: string;
  bloco2Texto: string;
  passoSistema: string;
  avisoFederal: string;
  comarcasIntro: string;
  comarcas: string[];
  faq: { q: string; a: string }[];
  trfRota: "/certidao-objeto-e-pe-trf1" | "/certidao-objeto-e-pe-trf4";
  trfLabel: string;
  blogSistemaSlug: "certidao-de-objeto-e-pe-projudi-eproc" | "certidao-de-objeto-e-pe-pje";
  blogSistemaLabel: string;
}

export const ESTADOS_DEDICADOS: Record<EstadoDedicadoConfig["slug"], EstadoDedicadoConfig> = {
  pr: {
    slug: "pr",
    uf: "PR",
    nome: "Paraná",
    tribunal: "TJPR",
    tribunalNome: "Tribunal de Justiça do Estado do Paraná",
    title: "Certidão de Objeto e Pé TJPR (Paraná): Pedido Online",
    description:
      "Solicite sua Certidão de Objeto e Pé do TJPR online para Curitiba e todas as comarcas do Paraná. Pedido sem advogado, acompanhamento e entrega em PDF.",
    h1: "Certidão de Objeto e Pé no TJPR (Paraná)",
    heroTexto:
      "A Certidão de Objeto e Pé de processos da Justiça Estadual paranaense é emitida pelo Tribunal de Justiça do Paraná (TJPR). Não somos órgão público: identificamos a comarca e o sistema (Projudi ou PJe), protocolamos o pedido em seu nome e entregamos o documento digital em PDF.",
    bloco1Titulo: "O que é a Certidão de Objeto e Pé no TJPR?",
    bloco1Texto:
      "É o documento oficial expedido pela vara do TJPR que informa o assunto da ação (objeto), as partes e a situação atual do processo (pé), esteja ele em andamento ou arquivado. No Paraná, é muito exigida em crédito imobiliário, contratações empresariais, cadastros de motorista e pedidos de visto.",
    bloco2Titulo: "Sistemas Projudi, PJe e processos federais no Paraná",
    bloco2Texto:
      "O Paraná digitalizou grande parte do acervo no Projudi e no PJe, o que agiliza a localização do feito. Já os processos da Justiça Federal no estado tramitam no TRF da 4ª Região (TRF4) pelo eproc. Conferimos pelo número CNJ qual tribunal deve expedir a certidão antes de protocolar.",
    passoSistema:
      "Verificamos a comarca, a vara e o sistema (Projudi ou PJe) no TJPR e geramos seu protocolo.",
    avisoFederal:
      "Processos da Justiça Federal no Paraná pertencem ao TRF da 4ª Região (TRF4, via eproc), e os trabalhistas ao TRT da 9ª Região. Também fazemos o pedido nesses tribunais.",
    comarcasIntro:
      "Atendemos Curitiba, Região Metropolitana e todas as comarcas do interior do Paraná, incluindo:",
    comarcas: [
      "Curitiba",
      "Londrina",
      "Maringá",
      "Ponta Grossa",
      "Cascavel",
      "São José dos Pinhais",
      "Foz do Iguaçu",
      "Colombo",
    ],
    faq: [
      {
        q: "O que é a Certidão de Objeto e Pé no TJPR?",
        a: "É a certidão judicial emitida pelo Tribunal de Justiça do Paraná que resume o assunto da ação, as partes e a fase atual do processo, em andamento ou arquivado.",
      },
      {
        q: "Certidão de processo federal no Paraná é pedida ao TJPR?",
        a: "Não. Processos federais são do TRF da 4ª Região (TRF4) e da Justiça Federal do Paraná. Identificamos o tribunal correto pelo número CNJ antes de protocolar.",
      },
      {
        q: "A certidão do TJPR serve para consulado ou visto?",
        a: "Sim. Em comarcas de fronteira como Foz do Iguaçu e em todo o estado, ela é frequentemente aceita para explicar a natureza e a fase de um processo em pedidos de visto e cidadania.",
      },
      {
        q: "Preciso de advogado para solicitar no TJPR?",
        a: "Não, para processos públicos. Em ações sob segredo de justiça, o acesso é restrito às partes e advogados habilitados, sujeito à análise da vara.",
      },
      {
        q: "Quanto tempo demora a emissão no TJPR?",
        a: "O prazo informado é de 1 a 5 dias úteis, conforme a comarca e o tribunal emissor. Processos físicos ou arquivados podem levar mais tempo.",
      },
    ],
    trfRota: "/certidao-objeto-e-pe-trf4",
    trfLabel: "Justiça Federal no PR (TRF4)",
    blogSistemaSlug: "certidao-de-objeto-e-pe-projudi-eproc",
    blogSistemaLabel: "Certidão no Projudi e eproc",
  },
  rs: {
    slug: "rs",
    uf: "RS",
    nome: "Rio Grande do Sul",
    tribunal: "TJRS",
    tribunalNome: "Tribunal de Justiça do Estado do Rio Grande do Sul",
    title: "Certidão de Objeto e Pé TJRS (Rio Grande do Sul): Pedido Online",
    description:
      "Solicite sua Certidão de Objeto e Pé do TJRS online para Porto Alegre e todas as comarcas do RS. Atendimento em processos eproc e arquivados, entrega em PDF.",
    h1: "Certidão de Objeto e Pé no TJRS (Rio Grande do Sul)",
    heroTexto:
      "A Certidão de Objeto e Pé de processos da Justiça Estadual gaúcha é emitida pelo Tribunal de Justiça do Rio Grande do Sul (TJRS). Não somos órgão público: localizamos o processo no eproc ou no arquivo, protocolamos o pedido na comarca correta e entregamos o PDF oficial.",
    bloco1Titulo: "O que é a Certidão de Objeto e Pé no TJRS?",
    bloco1Texto:
      "É o documento oficial expedido pela secretaria da vara do TJRS que apresenta o objeto da ação, as partes envolvidas e a fase atual do feito (em andamento, sentenciado, em execução ou arquivado). Serve para comprovar a real situação processual em bancos, cartórios, concursos e empresas.",
    bloco2Titulo: "Sistema eproc, numeração antiga e processos arquivados",
    bloco2Texto:
      "O Rio Grande do Sul adota o eproc tanto na Justiça Estadual quanto na Federal, padronizando o trâmite. Em comarcas da serra e da fronteira, processos antigos digitalizados podem ter numeração anterior ao padrão CNJ ou exigir desarquivamento — fazemos essa conferência antes de protocolar.",
    passoSistema:
      "Confirmamos a comarca, a vara e a numeração no eproc do TJRS e geramos seu protocolo.",
    avisoFederal:
      "Porto Alegre é sede do TRF da 4ª Região (TRF4) e do TRT da 4ª Região (Justiça do Trabalho no RS). Também protocolamos pedidos de certidão nesses tribunais.",
    comarcasIntro:
      "Atendemos Porto Alegre, Região Metropolitana, Serra e todas as comarcas gaúchas, incluindo:",
    comarcas: [
      "Porto Alegre",
      "Caxias do Sul",
      "Pelotas",
      "Canoas",
      "Santa Maria",
      "Gravataí",
      "Novo Hamburgo",
      "São Leopoldo",
    ],
    faq: [
      {
        q: "O que é a Certidão de Objeto e Pé no TJRS?",
        a: "É a certidão narrativa expedida pelo Tribunal de Justiça do Rio Grande do Sul que descreve o objeto da ação, as partes e a fase atual do processo.",
      },
      {
        q: "Meu processo no RS é antigo e não tem número CNJ. Consigo pedir?",
        a: "Sim. Envie o número como aparece na sua consulta ou documento; localizamos o feito e fazemos a correspondência com a numeração única antes do protocolo.",
      },
      {
        q: "Atendem processos arquivados no Rio Grande do Sul?",
        a: "Sim. Atendemos processos em andamento e arquivados em todas as comarcas gaúchas, incluindo pedidos que exigem desarquivamento.",
      },
      {
        q: "Atendem processos trabalhistas e federais no RS?",
        a: "Sim. Processos trabalhistas tramitam no TRT da 4ª Região e federais no TRF da 4ª Região (TRF4), ambos com sede em Porto Alegre.",
      },
      {
        q: "Quanto tempo demora a emissão no TJRS?",
        a: "O prazo informado é de 1 a 5 dias úteis, conforme a comarca e o tribunal emissor. Processos físicos ou arquivados podem exigir prazo maior.",
      },
    ],
    trfRota: "/certidao-objeto-e-pe-trf4",
    trfLabel: "Justiça Federal no RS (TRF4)",
    blogSistemaSlug: "certidao-de-objeto-e-pe-projudi-eproc",
    blogSistemaLabel: "Certidão no eproc e Projudi",
  },
  go: {
    slug: "go",
    uf: "GO",
    nome: "Goiás",
    tribunal: "TJGO",
    tribunalNome: "Tribunal de Justiça do Estado de Goiás",
    title: "Certidão de Objeto e Pé TJGO (Goiás): Pedido Online",
    description:
      "Solicite sua Certidão de Objeto e Pé do TJGO online para Goiânia e todas as comarcas de Goiás. Ideal para motoristas, empresas e crédito. Entrega em PDF.",
    h1: "Certidão de Objeto e Pé no TJGO (Goiás)",
    heroTexto:
      "A Certidão de Objeto e Pé de processos da Justiça Estadual goiana é emitida pelo Tribunal de Justiça de Goiás (TJGO). Não somos órgão público: identificamos a comarca e a vara no Projudi, protocolamos o requerimento em seu nome e entregamos o documento digital em PDF.",
    bloco1Titulo: "O que é a Certidão de Objeto e Pé no TJGO?",
    bloco1Texto:
      "É a certidão expedida pela vara do TJGO que explica o assunto da ação (objeto), as partes e a fase atual do processo (pé). Em Goiás, é frequentemente solicitada por motoristas, transportadoras, seguradoras e empresas do agronegócio para comprovar a situação real de processos.",
    bloco2Titulo: "Sistema Projudi e comarcas do interior de Goiás",
    bloco2Texto:
      "Grande parte do acervo do TJGO tramita em processo eletrônico (Projudi), o que facilita o protocolo em Goiânia e no interior — incluindo comarcas do sudoeste goiano com execuções cíveis e rurais. Verificamos a unidade correta antes de protocolar.",
    passoSistema:
      "Confirmamos a comarca e a vara responsável no Projudi do TJGO e geramos seu protocolo.",
    avisoFederal:
      "Processos da Justiça Federal em Goiás pertencem ao TRF da 1ª Região (TRF1), e os trabalhistas ao TRT da 18ª Região. Também fazemos o pedido nesses tribunais.",
    comarcasIntro:
      "Atendemos Goiânia, Região Metropolitana e todas as comarcas de Goiás, incluindo:",
    comarcas: [
      "Goiânia",
      "Aparecida de Goiânia",
      "Anápolis",
      "Rio Verde",
      "Luziânia",
      "Águas Lindas de Goiás",
      "Valparaíso de Goiás",
      "Catalão",
    ],
    faq: [
      {
        q: "A certidão do TJGO libera cadastro de motorista ou caminhoneiro?",
        a: "Na prática, ajuda a destravar a análise: quando a gerenciadora de risco encontra um processo sem detalhes, a certidão do TJGO informa o assunto e a fase atual para reavaliação do perfil.",
      },
      {
        q: "Atendem Goiânia e o interior de Goiás?",
        a: "Sim. Atendemos todas as comarcas goianas, incluindo Aparecida de Goiânia, Anápolis, Rio Verde, Luziânia e demais municípios do interior.",
      },
      {
        q: "Preciso de advogado para pedir a certidão no TJGO?",
        a: "Não, para processos públicos. Em ações sob segredo de justiça, o fornecimento é restrito às partes e advogados habilitados, sujeito à análise da vara.",
      },
      {
        q: "Qual o prazo para emitir a certidão no TJGO?",
        a: "O prazo informado é de 1 a 5 dias úteis, conforme a comarca e o tribunal emissor. Processos físicos ou arquivados podem demandar prazo adicional.",
      },
    ],
    trfRota: "/certidao-objeto-e-pe-trf1",
    trfLabel: "Justiça Federal em GO (TRF1)",
    blogSistemaSlug: "certidao-de-objeto-e-pe-projudi-eproc",
    blogSistemaLabel: "Certidão no Projudi e eproc",
  },
};

export function estadoDedicadoPorSlug(slug: string): EstadoDedicadoConfig | undefined {
  if (slug === "pr" || slug === "rs" || slug === "go") {
    return ESTADOS_DEDICADOS[slug];
  }
  return undefined;
}