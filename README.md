# PlayLab: estratégia e automação de testes Front Web

[![testes](https://github.com/Frasca-99/playlab-front-web-qa/actions/workflows/tests.yml/badge.svg)](https://github.com/Frasca-99/playlab-front-web-qa/actions/workflows/tests.yml)

Case técnico de Engenharia de Qualidade Front Web. A solução analisa o
[PlayLab — Playwright Practice Arena](https://playwrightlab.github.io/) como se fosse uma plataforma
administrativa, prioriza os riscos, automatiza oito testes escolhidos por risco, valor e custo de manutenção e
documenta os defeitos encontrados, cada um com evidência.

| | |
|---|---|
| Stack | [Playwright Test](https://playwright.dev) 1.65 + TypeScript + Node.js, com `@axe-core/playwright` para acessibilidade |
| Suíte principal | **8 testes** (o limite do enunciado), que geram **17 execuções** em 4 projetos: Chromium, Firefox, Pixel 7 e iPhone 13 (WebKit) |
| Provas de defeito | **8 testes `@bug`** adicionais, que falham de forma esperada e comprovam defeitos reais |
| Execução | Cerca de 35 s para tudo, em paralelo, sem retries e sem nenhuma espera fixa |
| Estabilidade | 125 de 125 execuções em 5 repetições seguidas da suíte inteira; a única instabilidade encontrada foi corrigida na causa, sem retry |
| Defeitos | **15**, classificados por severidade e prioridade (1 P0, 5 P1 e 9 P2), mais 10 observações, em [docs/defeitos-encontrados.md](docs/defeitos-encontrados.md) |
| Pipeline | GitHub Actions: lint e tipos, um job por navegador, relatório HTML unificado e evidências; passou na primeira execução, sem ajustes |

**Documentação**

- [Estratégia de testes](docs/estrategia-de-testes.md): objetivo, escopo, priorização, automação, navegadores, critérios e limitações.
- [Matriz de riscos](docs/matriz-de-riscos.md): riscos funcionais, técnicos, de experiência e de acessibilidade.
- [Matriz de cenários](docs/matriz-de-cenarios.md): todos os cenários do enunciado, o que foi automatizado, o que não foi e por quê.
- [Defeitos encontrados](docs/defeitos-encontrados.md): passos, esperado, obtido e evidência de cada um.

## Aplicação utilizada

`https://playwrightlab.github.io/`: uma página estática, sem backend, com cerca de vinte seções de componentes.
O comportamento inteiro está no JavaScript da página e os dados vivem na memória: recarregar devolve tudo ao
estado inicial. A análise partiu da leitura desse código e foi confirmada na aplicação em execução.

## Escopo implementado

| Teste | O que verifica | Cenários do enunciado | Requisito obrigatório atendido |
|---|---|---|---|
| T1 | Busca por nome e por e-mail, filtro por perfil, situação do usuário e termo inexistente | USR-03, USR-04, USR-07 | Jornada principal; cenário negativo |
| T2 | Cabeçalhos, ordenação por nome e por ID e paginação, percorrendo todas as páginas | USR-01, USR-02, USR-05, USR-06 | Jornada principal |
| T3 | Adicionar, cancelar edição, editar e excluir um usuário pelo modal | USR-08 | Jornada principal; modal (5.4) |
| T4 | Cadastro com todos os campos válidos, preenchidos pelo rótulo | FRM-01, FRM-07 | Formulário |
| T5 | Obrigatórios vazios, quatro e-mails inválidos, limite da senha e mensagens | FRM-02, FRM-03, FRM-04, FRM-06 | Formulário; cenário negativo |
| T6 | Dropdown assíncrono: bloqueio, estado de carregamento, opções e seleção | DYN-01, DYN-02, DYN-06, DYN-07 | Componente dinâmico ou assíncrono |
| T7 | Nomes acessíveis do formulário e axe (WCAG 2.1 A e AA) em formulário, tabela e modais | A11Y-01, A11Y-02, A11Y-06 | Acessibilidade |
| T8 | Em tela reduzida: menu, tabela, modal e banner de cookies por toque, sem rolagem horizontal | RSP-03, RSP-04, RSP-05 | Execução mobile |

T3 e T4 rodam sem alteração em desktop e em mobile (RSP-01 e RSP-02). O porquê de cada escolha e de cada
cenário deixado de fora está na [matriz de cenários](docs/matriz-de-cenarios.md).

**Cenários adicionais.** O enunciado permite ir além dos oito. Os únicos acréscimos são oito provas de defeito
em `tests/known-defects/`: não ampliam a cobertura, são a evidência executável do relatório de defeitos.

## Pré-requisitos e instalação

Node.js 22 ou superior (o projeto usa a versão 24, ver `.nvmrc`).

```bash
npm ci
```

```bash
npx playwright install chromium firefox webkit
```

No Linux, acrescente `--with-deps` ao segundo comando para instalar as bibliotecas do sistema. Não há segredos
nem variáveis obrigatórias; para apontar a suíte para outro endereço, copie `.env.example` para `.env`.

## Execução

| Comando | O que faz |
|---|---|
| `npm test` | Tudo: os 4 projetos e as provas de defeito |
| `npm run test:sem-bugs` | Só a suíte principal (os 8 testes) |
| `npm run test:bugs` | Só as provas de defeito |
| `npm run test:smoke` | Jornadas críticas (`@smoke`) |
| `npm run test:a11y` | Acessibilidade (`@a11y`) |
| `npm run test:ui` | Modo interativo do Playwright, para depurar |
| `npm run lint` · `npm run typecheck` | Lint e checagem de tipos |

**Por navegador**

```bash
npm run test:chromium
```

```bash
npm run test:firefox
```

**Mobile** (Pixel 7 em Chromium e iPhone 13 em WebKit)

```bash
npm run test:mobile
```

**Por tag, arquivo ou título**

```bash
npx playwright test --grep @negativo
```

```bash
npx playwright test tests/users --project=chromium
```

Tags disponíveis: `@smoke`, `@mobile`, `@negativo`, `@a11y`, `@bug` e as de área (`@usuarios`, `@formulario`,
`@dinamico`, `@responsivo`).

### Relatório e evidências

```bash
npm run report
```

Abre o relatório HTML da última execução (`playwright-report/`). Cada teste mostra os passos nomeados
(`test.step`); o de acessibilidade traz o resultado do axe anexado em JSON, por região. Quando um teste falha,
ficam em `test-results/` o trace, o vídeo e a captura de tela. Para abrir um trace:

```bash
npx playwright show-trace test-results/<pasta-do-teste>/trace.zip
```

Nada disso é versionado. No repositório ficam apenas capturas de tela leves, em
[docs/evidencias](docs/evidencias): a [visão geral do relatório](docs/evidencias/relatorio-html.png) de uma
execução local, o detalhe de uma prova de defeito e as telas da aplicação que mostram os defeitos.

**Prova de defeito no relatório HTML** (anotação com o ID e o erro real):

![Prova do BUG-02 no relatório HTML: anotação com o ID do defeito e o erro real](docs/evidencias/prova-de-defeito-bug-02.png)

**Defeitos na aplicação** (todos detalhados em [docs/defeitos-encontrados.md](docs/defeitos-encontrados.md)):

| Defeito | Captura |
|---|---|
| BUG-01: busca sem resultado mostra "Showing 1-0 of 0 entries" | ![Tabela vazia com a legenda incoerente](docs/evidencias/bug-01-busca-sem-resultado.png) |
| BUG-02: o nome `Ana "Nina" Souza` abre truncado na edição | ![Modal de edição com o nome truncado](docs/evidencias/bug-02-nome-truncado-no-modal.png) |
| BUG-06: bio com 201 caracteres, contador em 201/200, cadastro aceito | ![Bio acima do limite](docs/evidencias/bug-06-bio-201-de-200.png) |
| BUG-08: arquivo `.txt` aceito com "Uploaded successfully!" | ![Upload de arquivo fora da lista](docs/evidencias/bug-08-upload-txt-aceito.png) |

**Tela reduzida** (Pixel 7, 412 px): a tabela rola dentro do próprio contêiner e o modal abre por cima do
banner de cookies.

<p>
  <img src="docs/evidencias/mobile-tabela.png" alt="Tabela de usuários em tela reduzida, com o banner de cookies no rodapé" width="300" />
  <img src="docs/evidencias/mobile-modal.png" alt="Modal Add New User em tela reduzida" width="300" />
</p>

### Como ler o resultado

As provas de defeito afirmam o comportamento **correto** e são declaradas com `test.fail()`, a tag `@bug` e
uma anotação com o ID do defeito:

```ts
test.fail('editar um usuário com aspas duplas no nome abre o modal com o nome completo', knownBug('BUG-02'), async ({ usersTable, userModal }) => { … });
```

Hoje elas falham, e o Playwright conta isso como falha esperada: a execução fica verde com os defeitos
documentados. Quando um defeito for corrigido, o teste passa, o Playwright acusa "Expected to fail, but
passed" e a execução fica vermelha. É o aviso para trocar `test.fail` por `test` e atualizar o relatório. O
mesmo vale para a acessibilidade: a baseline do axe exige igualdade exata, então violação nova e violação
corrigida mudam o resultado.

## Arquitetura do projeto

```text
.github/
  workflows/tests.yml       Pipeline: lint e tipos → um job por navegador → relatório unificado
  scripts/job-summary.mjs   Resumo em Markdown na página da execução
docs/                       Estratégia, matrizes, defeitos e evidências
src/
  fixtures/index.ts         Injeção de dependências e estado inicial: consentimento de cookies, bloqueio de
                            analytics, detecção de erros de JavaScript, página aberta e pronta
  pages/                    Page objects por componente: página, tabela de usuários, modal, formulário, dropdown
  data/                     Builders de usuário e de cadastro, massa inicial conhecida, baseline de acessibilidade
  support/                  Leitor de tabela por cabeçalho, análise com axe, catálogo de defeitos
tests/
  users/                    T1, T2, T3
  forms/                    T4, T5
  dynamic/                  T6
  accessibility/            T7
  responsive/               T8 (só nos projetos mobile)
  known-defects/            Provas de defeito (@bug)
playwright.config.ts        Configuração central: projetos, tempos, relatórios, evidências
eslint.config.mjs           Regras que reprovam espera fixa, clique forçado, teste focado ou sem asserção
```

A estrutura segue a sugerida no enunciado, com duas diferenças: `src/support` no lugar de `utils`, para o que
é infraestrutura de teste, e não há `test-assets/`, porque os únicos arquivos usados (prova do defeito de
upload) são gerados em memória.

**Separação de responsabilidades.** O page object sabe *onde* está cada controle e *como* executar uma ação; o
teste diz *o que* se espera. As asserções ficam no teste, com uma exceção: a espera embutida em ações como
"confirmar o modal" ou "ir para a próxima página", que só retornam quando a tela reflete a mudança. Não há
classe base nem camadas intermediárias: quatro componentes e uma página.

## Estratégia de seletores

1. **Papel e nome acessível ou rótulo** (`getByRole`, `getByLabel`): é como uma pessoa encontra o controle, e o
   teste quebra se a acessibilidade regredir. Todo o formulário de registro é preenchido assim.
2. **Texto ou placeholder visível**, quando não há rótulo (campo de busca da tabela).
3. **`data-testid`**, em dois casos: o controle não tem nome acessível (setas da paginação, seletores da
   tabela, campos do modal) ou o nome muda com o estado (o botão do dropdown passa de "Load Options" a
   "Loading..." e a "Options Loaded"). Cada uso tem um comentário com o motivo.
4. **Nunca** XPath, classe de estilo ou posição. As colunas da tabela são resolvidas pelo texto do cabeçalho
   em tempo de execução (`src/support/table.ts`), o que serve também para a tabela que embaralha as colunas.

Duas regras saíram da exploração: todo localizador parte da raiz do seu componente, porque
`getByLabel('Full Name')` encontra dois campos na página; e nomes parecidos pedem `exact` ("Java" casa com
"JavaScript", "Male" com "Female").

## Estratégia de sincronização

Não há `waitForTimeout` no projeto, e o lint reprova se alguém adicionar. O que se espera é sempre um estado
observável:

| Situação | O que a suíte espera |
|---|---|
| Aplicação pronta após abrir | A legenda da tabela sair do texto fixo do HTML (o `app.js` registrou os eventos) e as fontes terminarem de carregar (o layout parou de se mexer) |
| Carga do dropdown (2 s) | O seletor ficar habilitado; o limite de 8 s é teto, não espera |
| Confirmar ou cancelar o modal | O modal ficar oculto |
| Trocar de página | O texto da legenda de paginação mudar |
| Ordenar | A primeira linha mostrar o registro esperado |
| Navegar pelo menu (rolagem animada) | O título da seção entrar na área visível |
| Análise do axe no modal | As animações de entrada terminarem (`getAnimations().finished`) |

As asserções são as do Playwright que tentam de novo até o tempo limite (`toHaveText`, `toHaveCount`,
`toBeEnabled`, `toBeInViewport`). Leituras pontuais, como transformar a tabela em objetos, só acontecem depois
de uma dessas esperas.

## Estratégia de dados de teste

- **Isolamento.** Cada teste abre uma página nova e a aplicação guarda os dados em memória, então todo teste
  começa do mesmo estado, sem limpeza e sem depender de ordem. Por isso a suíte roda em paralelo.
- **Geração.** *Builders* (`buildUser`, `buildRegistration`) devolvem dados válidos e únicos; o teste
  sobrescreve só o campo que quer exercitar. Tudo é fictício, no domínio reservado `example.com`.
- **Massa conhecida.** O pouco que depende da massa inicial da aplicação (total de usuários e dois registros de
  referência) está em um único arquivo, `src/data/users.ts`.
- **Sem valores fixos quando dá.** T2 lê a tabela, calcula a ordem esperada a partir do que leu e compara; T3
  mede o total antes e afirma "um a mais" e "de volta ao original".
- **Arquivos.** Nenhum binário no repositório: os arquivos da prova de upload são criados em memória.
- **Estado do navegador.** O consentimento de cookies é definido por fixture (`cookieConsent`), e o tráfego
  para Google Analytics e Tag Manager é bloqueado para não poluir as métricas do site.

## Acessibilidade

T7 combina duas verificações: um snapshot da árvore de acessibilidade do formulário (papel e nome de cada
controle, na ordem de leitura) e o axe nas quatro regiões da jornada principal, contra uma baseline
documentada. As provas `@bug` cobrem o que depende de teclado: foco no modal, Esc, ordenação pelo teclado e
associação dos erros aos campos.

**O que o axe não cobre e exige validação manual:**

- se o nome de um controle faz sentido (ele só verifica que existe um nome);
- a ordem lógica do foco e a operação completa pelo teclado;
- o que um leitor de tela (NVDA, VoiceOver) de fato anuncia, inclusive mensagens dinâmicas;
- zoom de 200%, refluxo em 320 px, espaçamento de texto e preferência por movimento reduzido;
- contraste de texto sobre imagem ou gradiente, que a regra marca como inconclusivo;
- clareza das mensagens de erro e das instruções.

A análise automatizada encontra apenas a parcela dos critérios da WCAG que é verificável por regra. Aqui ela
apontou contraste e controles sem nome; os problemas mais graves para quem navega por teclado (modal e
ordenação) só apareceram no teste manual, e por isso viraram provas dedicadas.

## Responsividade e compatibilidade

| Projeto | Motor | Viewport | O que roda |
|---|---|---|---|
| `chromium` | Chromium | 1280 x 720 | Suíte completa e provas de defeito |
| `firefox` | Gecko | 1280 x 720 | `@smoke`: T1, T3, T4 e T6 |
| `mobile-chrome` | Chromium | 412 x 839 (Pixel 7) | `@mobile`: T3, T4 e T8 |
| `mobile-safari` | WebKit | 390 x 664 (iPhone 13) | `@mobile`: T3, T4 e T8 |

- **Resoluções.** 412 px é a largura típica de Android e 390 px a mais comum de iPhone. As duas ficam abaixo de
  480 px, o menor ponto de quebra do CSS da aplicação, e exercitam o layout mais restrito: menu recolhido,
  tabela com rolagem interna e banner de cookies ocupando até um quarto da altura.
- **Navegadores.** Rodar tudo em todos triplicaria o tempo sem reduzir risco, porque a lógica de dados não
  depende do motor. O Chromium recebe tudo; o Firefox, as jornadas em que o motor pode fazer diferença (campo de
  data, validação de e-mail, eventos de formulário); o WebKit entra pelo iPhone, onde ele é o único motor
  possível. Mudar a distribuição é trocar uma tag ou uma linha em `playwright.config.ts`.

## Pipeline

O workflow [.github/workflows/tests.yml](.github/workflows/tests.yml) roda em push para a `main`, em pull
request, em dias úteis por agendamento e sob demanda:

1. **Lint e tipos**: barra o que nem precisa de navegador para ser reprovado.
2. **Testes**: um job por projeto, em paralelo, cada um instalando só o seu navegador; dependências do npm e
   navegadores ficam em cache; falha em um navegador não cancela os outros.
3. **Relatório unificado**: os resultados dos quatro jobs viram um único relatório HTML (artefato
   `playwright-report`) e um resumo na página da execução.

Evidências (`evidencias-<projeto>`: trace, vídeo, captura de tela e JUnit) são publicadas mesmo quando os
testes falham. Na execução manual é possível escolher um projeto e um filtro (`@smoke`, `@a11y`, `@bug` ou um
trecho de título). O paralelismo é baixo de propósito (2 processos por job), por se tratar de um site público
de terceiros.

O histórico de execuções, com o resumo e os artefatos de cada uma, fica na aba
[Actions](https://github.com/Frasca-99/playlab-front-web-qa/actions/workflows/tests.yml) do repositório.

## Decisões técnicas

| Decisão | Por quê |
|---|---|
| Oito testes com passos nomeados, e não dezenas de testes pequenos | O enunciado limita a quantidade; cada teste conta uma jornada e o relatório mostra em que passo ela quebrou |
| Três dos oito testes na tabela de usuários | É a jornada obrigatória e a que concentra o risco de dados |
| Não alterar a aplicação nem afrouxar teste | Defeito real é afirmado como defeito, com `test.fail`, e documentado |
| Sem retries | Teste instável se corrige; nova tentativa só esconde o problema |
| Ordenação testada na direção decrescente | A massa já vem em ordem alfabética: um teste crescente passaria com a ordenação quebrada |
| Baseline do axe com igualdade exata | A dívida de acessibilidade não cresce nem é esquecida |
| Consentimento de cookies por fixture | O banner fixo cobre parte da tela e interceptaria toques; a primeira visita é exercitada de propósito em T8 |
| Bloqueio de analytics por interceptação de rede | Os testes não devem aparecer nas métricas do site nem depender de terceiros |
| Reprovar qualquer exceção de JavaScript da página | Erro silencioso também é defeito, mesmo com as asserções passando |
| Lint como guardião | O que o enunciado manda evitar vira erro automático, não revisão manual |
| Sem regressão visual | As fontes vêm da rede e o desenho varia por sistema: exigiria baseline por plataforma |
| Tempo real no dropdown, sem `page.clock` | Verifica o que a pessoa de fato espera; o custo são 2 s por execução |

Os trade-offs de cada uma estão na [estratégia de testes](docs/estrategia-de-testes.md#8-estratégia-de-automação).

## Limitações conhecidas

- A aplicação é de terceiros e não tem versão: uma mudança no site pode quebrar a suíte sem nenhuma alteração
  neste repositório. A execução agendada existe para avisar.
- Não há backend: sem API para preparar massa ou conferir persistência.
- Mobile é emulação de viewport, toque e *user agent*; não substitui um dispositivo real.
- Sem retries, uma oscilação de rede aparece como falha.
- **WebKit no macOS exige a tela ligada.** Com a tela do Mac apagada ou a tampa fechada, o WebKit do Playwright
  não entrega cliques: o evento cai no `<html>` e os testes do projeto `mobile-safari` falham por tempo
  esgotado, enquanto Chromium e Firefox seguem passando. O log de energia do sistema (`pmset -g log`) coincidiu
  com as duas janelas em que isso ocorreu, e um experimento com a tela apagada confirmou. É limitação do
  ambiente local, não da aplicação nem dos testes: na pipeline, que roda em Linux, o projeto `mobile-safari`
  passa normalmente.

## Uso de Inteligência Artificial

**Ferramenta:** Claude, da Anthropic, pelo Claude Code (agente de programação com acesso ao terminal e ao
navegador). Foi usado de forma ampla neste desafio.

**Em quais atividades**

- **Análise da aplicação:** leitura do HTML e do JavaScript publicados e roteiros descartáveis de exploração
  (tabela, formulário, upload, foco, axe, medidas em mobile).
- **Estratégia:** primeira versão das matrizes de riscos e de cenários e do documento de estratégia.
- **Código:** page objects, fixtures, builders, os oito testes, as provas de defeito, o lint e a pipeline.
- **Documentação:** este README e o relatório de defeitos.
- **Evidências:** as capturas de tela em `docs/evidencias`, tiradas da aplicação por roteiro.
- **Exploração no navegador (01/12):** uma segunda rodada, feita por mim com o Claude conectado ao navegador
  (MCP), reproduziu os defeitos na tela e encontrou dois fora do escopo automatizado (BUG-14 e BUG-15). A
  ferramenta gerou as capturas dessa rodada.

**Como o conteúdo foi validado**

- Nenhum comportamento virou teste ou defeito só pela leitura do código: cada um foi reproduzido na aplicação
  real antes.
- Cada prova de defeito foi conferida para falhar pelo motivo certo, isto é, pelo defeito, e não por seletor ou
  massa (o erro de cada uma está no relatório HTML).
- Controles negativos: o snapshot de acessibilidade foi testado com nome errado, ordem trocada e controle
  inexistente, e falhou nos três; o lint foi testado com espera fixa, clique forçado e teste sem asserção.
- Os achados da exploração no navegador só entraram no relatório depois de reproduzidos de novo por roteiro:
  assistente em etapas, tabela editável, seleção após busca e contraste no tema escuro.
- A suíte inteira rodou 5 vezes seguidas nos 4 projetos, sem falha, medida repetida depois da correção da
  instabilidade do WebKit. A pipeline foi simulada localmente (modo
  CI por projeto, união dos relatórios e resumo) e confirmada na primeira execução no GitHub.

**Erros e limitações encontrados no que a ferramenta produziu**

- O primeiro seletor proposto, `getByLabel('Full Name')`, era ambíguo: a página tem dois campos com esse
  rótulo. Daí a regra de localizar sempre dentro do componente.
- A primeira análise do axe no modal rodou durante a animação de abertura e apontou um problema de contraste
  que não existe com o modal estável. A análise passou a esperar o fim das animações.
- A ideia inicial de validar a ordenação crescente não provaria nada, porque a massa já vem ordenada. O teste
  passou a usar a direção decrescente.
- Uma falha de clique no WebKit foi tratada primeiro como defeito de responsividade da aplicação. O
  diagnóstico mostrou que a causa era o ambiente: ela só acontece com a tela do Mac apagada. Virou limitação
  documentada, não defeito.
- Uma espera pelo fim das animações, escrita para a análise do axe, travaria em qualquer região com animação
  sem fim. O problema apareceu ao capturar as evidências e a espera passou a ignorar esse tipo de animação.
- O teste de tela reduzida falhava cerca de 1 vez em 20 no WebKit: a rolagem animada do menu parava antes da
  seção. A primeira hipótese, lentidão, estava errada, e aumentar o limite de espera não resolveu. Um
  experimento mostrou a causa: as fontes ainda carregavam quando o toque acontecia. O critério de "aplicação
  pronta" passou a incluir as fontes, e o teste passou 40 de 40 vezes sob carga.
- A ferramenta não consegue executar o GitHub Actions localmente: o workflow foi validado por partes antes do
  envio e passou na primeira execução real, sem ajustes.

**Participação manual**

- A condução foi minha: defini as regras de trabalho e o padrão de qualidade (abaixo) e pedi os ajustes finais
  da entrega, como incluir as capturas de tela dos defeitos e declarar aqui a ferramenta usada.
- A segunda rodada de exploração no navegador, em 01/12, eu fiz com o Claude auxiliando pelo navegador (MCP):
  operei parte dos fluxos e ele operou outros, enquanto eu acompanhava, interrompia e conferia a tela. As
  capturas dessa rodada foram geradas pela ferramenta.
- Cada defeito do relatório traz passos de reprodução que podem ser repetidos à mão no navegador, sem a
  suíte; as capturas mostram o que aparece na tela em cada caso.

**Decisões que são minhas** (regras que defini para o trabalho e que a ferramenta seguiu)

- Não alterar a aplicação nem ajustar teste para ficar verde: o que está errado é afirmado como errado.
- Sem retries: instabilidade se corrige, não se mascara.
- Defeito encontrado vira prova executável (`test.fail` com catálogo de defeitos) e relatório, padrão que já
  adoto em automação.

Sou responsável por todo o conteúdo entregue e por explicá-lo, modificá-lo e depurá-lo na apresentação.

## Próximos passos

1. Automatizar a tabela dinâmica (DYN-03 e DYN-05) com o leitor por cabeçalho que já existe.
2. Cobrir a operação do formulário só por teclado e a ordem de foco.
3. Publicar o relatório HTML no GitHub Pages a cada execução na `main`.
4. Incluir 360 px e um tablet (768 px) na matriz de resoluções.
5. Avaliar regressão visual seletiva do modal e da tabela, com baseline gerada na própria pipeline.
6. Promover cada prova de defeito a teste normal conforme os defeitos forem corrigidos.
