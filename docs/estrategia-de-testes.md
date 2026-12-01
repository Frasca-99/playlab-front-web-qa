# Estratégia de testes

Estratégia de automação Front Web para o [PlayLab](https://playwrightlab.github.io/), tratado aqui como uma
plataforma administrativa cuja função central é o gerenciamento de usuários.

## 1. Objetivo

Dar um sinal rápido e confiável de que as jornadas que alteram ou consultam dados continuam funcionando, em
desktop e em tela reduzida, e deixar registrados, de forma executável, os defeitos e a dívida de acessibilidade
que já existem. A meta não é cobrir a página inteira: é proteger o que causaria mais dano se quebrasse, com o
menor custo de manutenção possível.

## 2. Como a aplicação foi analisada

1. **Leitura do código publicado.** A aplicação é estática (HTML, CSS e um `app.js`), sem backend. Ler o
   JavaScript mostrou as regras reais: o que a busca compara, como a ordenação e a paginação são calculadas,
   o que o formulário valida e o que não valida.
2. **Exploração da aplicação em execução.** Roteiros descartáveis confirmaram cada hipótese na página real, em
   desktop e em mobile, e mediram o que o código não mostra: nomes acessíveis, foco, sobreposições, largura dos
   elementos e o resultado do axe.
3. **Registro.** O que é risco foi para a [matriz de riscos](matriz-de-riscos.md); o que é verificável virou
   cenário na [matriz de cenários](matriz-de-cenarios.md); o que já está quebrado foi para o
   [relatório de defeitos](defeitos-encontrados.md).

## 3. Principais jornadas identificadas

| Jornada | O que a pessoa faz | Por que importa |
|---|---|---|
| Consultar usuários | Busca por nome ou e-mail, filtra por perfil, ordena, pagina | É como se chega ao registro certo antes de qualquer ação |
| Alterar usuários | Adiciona, edita e exclui pelo modal e pelos botões da linha | Únicas operações que mudam dados |
| Registrar-se | Preenche o formulário com validação e envia | Entrada de dados com regras de obrigatoriedade e formato |
| Usar componentes assíncronos | Dispara uma carga e espera as opções para então escolher | Padrão que mais gera erro de uso e teste instável |
| Usar em tela reduzida | Navega pelo menu recolhido, opera a tabela e o modal por toque | Layout, sobreposição e alcance das ações mudam |

As demais seções (loja, assistente em etapas, calendário, mídia, iframes, Shadow DOM, elementos "flaky") são
vitrines de padrões de interface e ficaram fora do escopo, como explicado adiante.

## 4. Escopo

- Tabela de usuários: busca, filtro por perfil, estrutura, ordenação, paginação, adicionar, editar e excluir.
- Formulário de registro: envio válido, obrigatoriedade, formato de e-mail, tamanho mínimo da senha e mensagens.
- Dropdown com carregamento assíncrono: estado inicial, carregamento, opções e seleção.
- Acessibilidade do formulário, da tabela de usuários e do modal: nomes acessíveis e análise automatizada
  (WCAG 2.1 níveis A e AA).
- Responsividade: navegação, tabela e modal em resolução mobile, com o banner de cookies da primeira visita.
- Compatibilidade: Chromium, Firefox (Gecko) e WebKit.

## 5. Fora de escopo

| Item | Motivo |
|---|---|
| Loja, cupom e checkout; assistente em etapas; calendário; carrossel; mídia | Outra jornada de negócio; cada uma pediria a própria análise de risco |
| Arrastar e soltar, hover, menu de contexto, iframes, Shadow DOM | Opcionais no enunciado, sem regra de negócio e caros de manter |
| Seção "Flaky" e contadores por temporizador | Instabilidade proposital, sem equivalente em produto |
| Chamadas a APIs externas (jsonplaceholder, httpbin) | Dependem de serviços de terceiros que não fazem parte da aplicação |
| Login e conteúdo protegido | Outra página e outro fluxo; o enunciado não o inclui na jornada |
| Regressão visual por captura de tela | Ver trade-offs na seção 8 |
| Carga, estresse e segurança | Proibidos pelo enunciado |

## 6. Riscos identificados

A lista completa, com probabilidade, impacto e tratamento, está na [matriz de riscos](matriz-de-riscos.md). Os
de nível alto, que definiram a suíte:

- **Dados:** operar o usuário errado por falha de busca (RF-01), ordenação ou paginação que perdem registros
  (RF-03), ações que não se refletem na tabela (RF-04), edição que corrompe o nome (RF-05), modal que grava
  dado inválido (RF-06) e formulário que aceita cadastro inválido (RF-09).
- **Técnicos:** interação antes do fim de uma carga assíncrona (RT-01) e aplicação de terceiros que muda sem
  aviso (RT-06).
- **Acessibilidade:** controles sem nome (RA-01), modal sem gestão de foco (RA-02) e ordenação inacessível pelo
  teclado (RA-03).

## 7. Critérios de priorização e estratégia de cobertura

Cada cenário foi avaliado por três perguntas:

1. **Qual o dano se falhar?** Dado incorreto ou operação perdida pesa mais que aparência.
2. **Qual a chance de falhar?** Lógica própria da aplicação (busca, ordenação, validação, carga assíncrona)
   pesa mais que comportamento nativo do navegador (`disabled`, `maxlength`, reset).
3. **Quanto custa automatizar e manter?** Controles com nome e estado observável custam pouco; interações de
   ponteiro, temporizadores e conteúdo aleatório custam muito.

P0 é dano alto com custo aceitável; P1 é dano médio ou alto com custo maior; P2 não entra nesta suíte.

O enunciado limita a suíte a 5 a 8 testes. Foram escolhidos oito, cada um agrupando cenários que formam uma
única verificação para quem usa a tela:

| Teste | Arquivo | Cenários | Riscos | Onde roda |
|---|---|---|---|---|
| T1 | `tests/users/search.spec.ts` | USR-03, USR-04, USR-07 | RF-01, RF-02, RF-08 | Chromium, Firefox |
| T2 | `tests/users/sort-pagination.spec.ts` | USR-01, USR-02, USR-05, USR-06 | RF-03 | Chromium |
| T3 | `tests/users/actions.spec.ts` | USR-08, INT-01 | RF-04 | Chromium, Firefox, mobile |
| T4 | `tests/forms/registration.spec.ts` | FRM-01, FRM-07 | RF-09, RA-07 | Chromium, Firefox, mobile |
| T5 | `tests/forms/registration.spec.ts` | FRM-02, FRM-03, FRM-04, FRM-06 | RF-09 | Chromium |
| T6 | `tests/dynamic/delayed-dropdown.spec.ts` | DYN-01, DYN-02, DYN-06, DYN-07 | RT-01, RT-03 | Chromium, Firefox |
| T7 | `tests/accessibility/a11y.spec.ts` | A11Y-01, A11Y-02, A11Y-06 | RA-01, RA-05, RA-06, RA-07 | Chromium |
| T8 | `tests/responsive/mobile.spec.ts` | RSP-03, RSP-04, RSP-05 | RT-04, RU-04, RU-05, RU-06 | Mobile |

A jornada principal fica com três testes porque concentra os riscos de dados. T1 e T5 são os cenários
negativos. RSP-01 e RSP-02 não têm teste próprio: são os testes T3 e T4 executados sem alteração em desktop e
em mobile.

**Cenários adicionais.** O enunciado permite cenários além dos oito. Os únicos acrescentados são as provas de
defeito (`@bug`, em `tests/known-defects/`): cada defeito encontrado na análise tem um teste que afirma o
comportamento correto e hoje falha de forma esperada. Eles não ampliam a cobertura; são a evidência executável
do [relatório de defeitos](defeitos-encontrados.md) e avisam quando um defeito for corrigido.

**O que não foi automatizado e por quê** está linha a linha na
[matriz de cenários](matriz-de-cenarios.md). Em resumo: comportamento nativo do navegador (reset, `disabled`),
componentes de vitrine sem regra de negócio, decisões de produto sem regra escrita (confirmação ao excluir) e
verificações que dependem de julgamento humano (leitura por leitor de tela, estética).

### O que não deve ser automatizado pela interface

- **Regras de validação em volume.** As dezenas de combinações de e-mail e senha pertencem a testes de unidade
  da função de validação. Pela interface ficam poucos casos representativos (T5).
- **Ordenação e paginação em volume.** O algoritmo se prova com teste de unidade; a interface só precisa
  mostrar que a tela usa o algoritmo de ponta a ponta (T2).
- **Contraste de cor e semântica.** Análise estática (axe, lint de acessibilidade) já no desenvolvimento do
  componente é mais barata do que descobrir na página pronta.
- **Leitura por leitor de tela, zoom e estética.** Dependem de julgamento humano: teste exploratório.

## 8. Estratégia de automação

**Stack.** Playwright Test com TypeScript, a preferida do enunciado: espera automática e asserções que tentam
de novo, três motores de navegador, emulação de dispositivo, trace, relatório HTML e interceptação de rede na
mesma ferramenta.

**Arquitetura.** Page objects por componente (tabela, modal, formulário, dropdown), fixtures para injeção de
dependências e estado inicial, e dados de teste separados. Os page objects expõem localizadores e ações; as
asserções ficam nos testes, para que a intenção de cada cenário esteja visível em um só lugar.

**Seletores, por ordem de preferência:**

1. Papel e nome acessível (`getByRole`) e rótulo (`getByLabel`): é como a pessoa encontra o controle, e o teste
   quebra se a acessibilidade regredir.
2. Texto ou placeholder visível, quando não há rótulo.
3. `data-testid`, quando o controle não tem nome acessível (paginação, seletores da tabela, campos do modal) ou
   quando o nome muda com o estado (botão do dropdown assíncrono). Cada uso está comentado com o motivo; na
   prática, a lista de `data-testid` dos page objects é um inventário da dívida de acessibilidade.
4. Nunca: XPath, classes de estilo ou posição fixa. As colunas da tabela são resolvidas pelo texto do
   cabeçalho em tempo de execução.

Todo localizador parte da raiz do seu componente, porque a página repete rótulos entre seções (RT-02).

**Sincronização.** Nenhuma espera fixa (o lint reprova `waitForTimeout`). A suíte espera por estado
observável: seletor habilitado, texto da legenda de paginação alterado, modal fechado, mensagem visível. A
aplicação está pronta quando a legenda da tabela deixa de mostrar o texto inicial do HTML, sinal de que o
`app.js` já registrou todos os eventos, e quando as fontes terminam de carregar, porque até lá o layout ainda
se desloca (no WebKit isso fazia a rolagem animada do menu terminar fora do lugar). A única espera longa é a do dropdown, com limite próprio e
justificado (a carga leva 2 s por desenho).

**Dados de teste.** A aplicação guarda tudo na memória da página, então cada teste abre uma página nova e já
nasce isolado: não há limpeza a fazer nem ordem de execução a respeitar. Usuários e cadastros são gerados por
*builders* com identificador único e domínio reservado `example.com`. A massa inicial conhecida fica em um
único arquivo. Onde é possível, o teste compara a tela com ela mesma (totais relativos, ordem derivada da
leitura inicial) em vez de valores fixos.

**Estado inicial controlado.** Uma fixture define o consentimento de cookies (recusado por padrão, pendente
no teste de primeira visita) e bloqueia Google Analytics e Tag Manager por interceptação de rede, para que a
suíte não gere tráfego nas métricas do site nem dependa de terceiros.

**Detecção de falhas e evidências.** Uma fixture reprova qualquer teste em que a página lance uma exceção não
tratada e anexa os erros de console. Em caso de falha ficam trace, captura de tela e vídeo; o relatório HTML e
o JUnit são gerados sempre.

**Defeitos conhecidos.** A aplicação não é alterada e nenhum teste é afrouxado para passar. O defeito é
provado por um teste `test.fail` que afirma o comportamento correto: hoje ele falha de forma esperada e a
execução fica verde; quando o defeito for corrigido, o Playwright acusa "passou quando deveria falhar" e a
execução fica vermelha, que é o aviso para promover o teste.

**Acessibilidade.** O axe roda sobre o formulário, a tabela e o modal. As violações existentes formam uma
*baseline* documentada, regra por regra, ligada ao defeito correspondente. O teste exige igualdade exata:
violação nova reprova, e violação corrigida também, obrigando a atualizar a baseline. Assim a dívida não
cresce e não é esquecida.

**Trade-offs assumidos.**

| Decisão | Ganho | Custo |
|---|---|---|
| Sem retries | Instabilidade aparece em vez de ser mascarada | Uma falha de rede reprova a execução |
| Testes com vários passos (`test.step`) em vez de um teste por asserção | Cabe no limite de oito e conta uma história por teste | Uma falha no início esconde os passos seguintes; o trace compensa |
| Tempo real no dropdown, sem relógio simulado | Verifica o que a pessoa de fato espera | 2 s por execução; com `page.clock` seria instantâneo |
| Consentimento por cookie, sem clicar no banner | Rápido, sem elemento fixo sobre a tela | O banner só é exercitado em T8 |
| Baseline do axe por regra, não por elemento | Estável quando a quantidade de linhas muda | Um novo elemento com violação de regra já conhecida não reprova |
| Sem regressão visual | Nenhuma baseline por sistema operacional para manter | Quebra puramente estética passa despercebida |

## 9. Navegadores e resoluções

| Projeto | Motor | Viewport | O que roda | Motivo |
|---|---|---|---|---|
| `chromium` | Chromium | 1280 x 720 | Suíte completa e provas de defeito | Motor de referência e de maior participação |
| `firefox` | Gecko | 1280 x 720 | `@smoke` (T1, T3, T4, T6) | Segundo motor em desktop; cobre campo de data, validação de e-mail e eventos sem triplicar o tempo |
| `mobile-chrome` | Chromium | 412 x 839 (Pixel 7) | `@mobile` (T3, T4, T8) | Largura típica de Android |
| `mobile-safari` | WebKit | 390 x 664 (iPhone 13) | `@mobile` (T3, T4, T8) | Largura mais comum de iPhone; no iOS todo navegador usa WebKit |

As duas resoluções mobile ficam abaixo de 480 px, o menor ponto de quebra do CSS da aplicação (os outros são
768 e 1024 px), e por isso exercitam o layout mais restrito: menu recolhido, tabela com rolagem interna e
banner de cookies ocupando até um quarto da altura. A lógica de dados não depende do motor, então provas de
defeito e acessibilidade rodam uma vez, no Chromium.

## 10. Frequência recomendada de execução

| Quando | O que | Por quê |
|---|---|---|
| A cada push e pull request | Lint, tipos e suíte completa nos quatro projetos | A suíte é curta; não há motivo para adiar o retorno |
| Diariamente, em dias úteis (agendado) | Suíte completa | A aplicação é de terceiros e pode mudar sem commit neste repositório |
| Sob demanda (execução manual) | Um projeto ou uma tag (`@smoke`, `@a11y`, `@bug`) | Investigação e validação pontual |
| A cada entrega relevante da aplicação | Exploratório de acessibilidade com teclado e leitor de tela | Cobre o que a ferramenta automatizada não vê |

## 11. Critérios de entrada e saída

**Entrada:** aplicação respondendo e com a tabela renderizada; lint e checagem de tipos sem erros; navegadores
do Playwright instalados.

**Saída:**

- os oito testes principais passam em todos os projetos em que se aplicam;
- nenhuma prova de defeito passa de forma inesperada (um defeito corrigido exige atualizar teste e relatório);
- nenhuma violação de acessibilidade fora da baseline, e nenhuma exceção de JavaScript não tratada;
- relatório HTML e evidências publicados na execução da pipeline.

## 12. Limitações conhecidas

- **Aplicação de terceiros, sem versão.** Não há como fixar a versão testada; uma mudança no site pode quebrar
  a suíte sem que nada tenha mudado aqui.
- **Sem backend.** Não há API para preparar massa nem para conferir persistência, e a interceptação de rede se
  limita a terceiros.
- **Mobile é emulação.** Viewport, toque e *user agent* são emulados em motores de desktop; o WebKit do
  Playwright não é o Safari de um iPhone real.
- **Análise automatizada de acessibilidade é parcial.** O axe encontra só o que é verificável por regra. Não
  avalia se o rótulo faz sentido, a ordem lógica de foco, o que o leitor de tela anuncia, zoom ou movimento.
- **Sem retries.** Uma oscilação de rede aparece como falha; a decisão é consciente (seção 8).
- **WebKit no macOS exige a tela ligada.** Com a tela apagada ou a tampa fechada, o WebKit do Playwright não
  entrega cliques (o evento cai no `<html>`) e o projeto `mobile-safari` falha por tempo esgotado. É uma
  limitação do ambiente local, identificada pelo log de energia do sistema; Chromium e Firefox não são afetados,
  e na pipeline, em Linux, o WebKit passa normalmente.

## 13. Próximos passos

1. Automatizar DYN-03 e DYN-05 na tabela de frutas com o leitor por cabeçalho que já existe.
2. Cobrir a operação do formulário só por teclado (FRM-08) e a ordem de foco.
3. Publicar o relatório HTML no GitHub Pages a cada execução na `main`.
4. Incluir 360 px (Android de entrada) e um tablet (768 px) na matriz de resoluções.
5. Avaliar regressão visual seletiva do modal e da tabela, com baseline gerada na própria pipeline.
6. Levar as regras de validação e de ordenação para testes de unidade, se o código da aplicação ficar acessível.
