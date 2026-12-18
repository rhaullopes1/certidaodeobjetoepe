# Revisão de SEO

2 alertas estão falhando.

| Finding | Level | State |
|---|---|---|
| Improve the homepage search snippet | low | failing |
| Some pages lack a clear social preview | low | failing |
| Public pages explain their purpose clearly | mid | passing |
| Search titles and descriptions are relevant | low | passing |
| Structured data matches the visible service | low | passing |
| Google Search Console is set up | low | passing |
| Home page is reachable | low | passing |
| AI assistants can see your site as markdown | low | passing |
| Search engines see your fully-rendered pages | low | passing |
| Crawler rules look good | low | passing |
| Sitemap looks good | low | passing |
| Page basics are set | low | passing |
| Site icon is set up for search | low | passing |
| Home page search metadata is set | low | passing |
| Social preview basics are set | low | passing |

## Correções aplicadas

- Página inicial: novo título “Certidão de Objeto e Pé Online | Assessoria Nacional” e descrição que explica o envio dos dados, o pedido no tribunal e o acompanhamento até a emissão; Open Graph atualizado com o mesmo texto.
- Prévia padrão comercial: adicionados `og:title` e `og:description` sobre o serviço público de certidões, sem alterar a identidade do portal operacional.
- Termos de Uso e Política de Privacidade: `og:url` agora usa o endereço absoluto da própria página.
- Portal operacional: removido o `og:url` genérico da raiz para não atribuir a prévia de telas internas ao endereço errado.

## Verificação da regra em todo o aplicativo

Regra verificada: toda prévia deve descrever a página ou o serviço correto; quando houver endereço ou imagem de compartilhamento, o endereço deve ser o da própria página e a imagem deve usar URL absoluta.

- **Página inicial:** verificada no navegador; título, descrição, Open Graph, URL e canonical próprios estão corretos.
- **Solicitação e acompanhamento:** `/solicitar`, `/solicitar-antecedentes`, `/pedido/$protocolo`, `/acompanhar`, `/minha-conta` e `/auth` têm títulos e descrições próprios, tipos adequados e nenhum endereço ou imagem relativa.
- **Institucional:** `/sobre`, `/garantia`, `/termos-de-uso` e `/politica-de-privacidade` têm prévias próprias; os dois últimos endereços foram corrigidos e validados no navegador.
- **Conteúdo:** `/blog`, `/blog/$slug`, `/blog/categoria/$slug`, `/guias`, `/guias/$slug`, `/certidao-de-objeto-e-pe/para` e `/certidao-de-objeto-e-pe/para/$slug` usam URLs absolutas da própria página, tipo `website` ou `article` e imagens absolutas quando presentes.
- **Estados e tribunais:** `/certidao-de-objeto-e-pe`, `/certidao-de-objeto-e-pe/$uf` (incluindo as versões próprias de PE, SP, MT e RJ), `/certidao-objeto-e-pe-trf1` a `trf6`, `/tribunais` e `/tribunais/$sigla` usam prévias específicas e URLs próprias absolutas.
- **Antecedentes criminais:** `/certidao-de-antecedentes-criminais` tem prévia própria, URL absoluta e tipo adequado.
- **Conexões:** `/connect` e `/.lovable.oauth.consent` têm textos próprios, tipo adequado e nenhum endereço ou imagem relativa.
- **Administração:** `/admin`, `/admin/$protocolo`, `/admin/antecedentes`, `/admin/comarcas`, `/admin/comercial`, `/admin/conteudo`, `/admin/cpn`, `/admin/documentos`, `/admin/emails`, `/admin/entregas`, `/admin/financeiro`, `/admin/historico`, `/admin/operacao`, `/admin/reativacao` e `/admin/recuperacao` mantêm prévias internas com `noindex`, tipo adequado e sem URLs ou imagens relativas.
- **Operação:** `/operacao`, `/operacao/$id`, `/operacao/historico` e `/operacao/metas` usam a prévia do layout operacional, com `noindex` e imagem absoluta no portal de marca própria; o endereço genérico herdado foi removido.
- **Redirecionamentos antigos:** `/certidao-objeto-e-pe-tjpe` e `/certidao-objeto-e-pe-tjsp` apenas redirecionam permanentemente para as páginas estaduais corretas e não apresentam prévias próprias.
- **Layouts de autenticação e administração:** apenas protegem e renderizam as telas filhas; não definem uma segunda prévia concorrente.
- **Rotinas em segundo plano e funções do banco:** não participam da geração de metadados ou prévias; nenhuma alteração foi necessária.

## Validação

A página inicial, Termos de Uso, Política de Privacidade e a prévia padrão foram exercitadas no navegador. Não houve erros de execução nas páginas públicas; o único 404 registrado foi o esperado na página inexistente usada para verificar a prévia padrão.
