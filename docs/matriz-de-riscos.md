# Matriz de riscos

Riscos levantados na análise do [PlayLab](https://playwrightlab.github.io/), feita em duas frentes: leitura do
HTML e do JavaScript publicados (a aplicação é estática, então todo o comportamento está no navegador) e
exploração da aplicação em execução, em desktop e em tela reduzida.

**Como ler:** probabilidade é a chance de o problema ocorrer ou já estar presente; quando a exploração
confirmou o problema, a coluna "Evidência" diz onde ele está registrado. Impacto é o efeito para quem usa uma
plataforma administrativa: dado errado, operação perdida ou pessoa impedida de usar. O nível combina os dois
(Alto, Médio, Baixo) e orienta a prioridade dos cenários em
[matriz-de-cenarios.md](matriz-de-cenarios.md).

## Riscos funcionais

| ID | Risco | Evidência | Prob. | Impacto | Nível | Tratamento |
|---|---|---|---|---|---|---|
| RF-01 | A busca ou o filtro mostram o usuário errado, ou escondem um usuário que existe | Busca cobre só nome e e-mail | Média | Alto | Alto | T1 |
| RF-02 | A situação ou o perfil exibidos não correspondem ao usuário | — | Baixa | Alto | Médio | T1 |
| RF-03 | A ordenação vale só para a página visível, ou a paginação perde ou repete registros | — | Média | Alto | Alto | T2 |
| RF-04 | Adicionar, editar ou excluir não se reflete na tabela, ou afeta o registro errado | — | Média | Alto | Alto | T3 |
| RF-05 | Editar corrompe o dado: nome com aspas duplas volta truncado no modal | Confirmado | Alta | Alto | Alto | BUG-02 |
| RF-06 | O modal de usuário grava dados inválidos (nome vazio, e-mail inválido, cadastro em branco) | Confirmado | Alta | Médio | Alto | BUG-05 |
| RF-07 | Exclusão imediata, sem confirmação e sem desfazer | Confirmado | Alta | Médio | Médio | Observação O-01 |
| RF-08 | A busca sem resultado apresenta um estado incoerente ("Showing 1-0 of 0 entries") | Confirmado | Alta | Baixo | Médio | T1, BUG-01 |
| RF-09 | O formulário aceita cadastro inválido ou bloqueia um cadastro válido | — | Média | Alto | Alto | T4, T5 |
| RF-10 | Limite anunciado não é aplicado: a bio aceita mais que os 200 caracteres do contador | Confirmado | Alta | Médio | Médio | BUG-06 |
| RF-11 | O upload aceita arquivo fora das regras anunciadas (extensão e 5 MB) | Confirmado | Alta | Médio | Médio | BUG-08 |
| RF-12 | "Selecionar todos" fica marcado ao trocar de página, sem nenhuma linha selecionada | Confirmado | Alta | Baixo | Baixo | BUG-12 |
| RF-13 | Outras entradas de dados sem validação: o assistente em etapas aceita e-mail inválido e a tabela editável aceita quantidade negativa | Confirmado | Alta | Médio | Médio | BUG-14, BUG-15 (fora do escopo automatizado) |

## Riscos técnicos

| ID | Risco | Evidência | Prob. | Impacto | Nível | Tratamento |
|---|---|---|---|---|---|---|
| RT-01 | Componente assíncrono: interagir antes do fim do carregamento (seletor desabilitado, opções ausentes) | Dropdown leva cerca de 2 s | Alta | Médio | Alto | T6, espera por estado |
| RT-02 | Rótulos repetidos em seções diferentes ("Full Name" existe no registro e no checkout) tornam o seletor global ambíguo | Confirmado | Alta | Médio | Médio | Localizadores com escopo no componente |
| RT-03 | Elementos cujo nome muda com o estado (botão "Load Options" → "Loading..." → "Options Loaded") | Confirmado | Alta | Baixo | Médio | `data-testid` estável + asserção do texto como estado |
| RT-04 | Banner de cookies fixo no rodapé na primeira visita (163 px, 25% da tela de um iPhone 13) intercepta cliques | Confirmado | Alta | Médio | Médio | Consentimento definido por fixture; T8 exercita a primeira visita |
| RT-05 | Dependência de terceiros (Google Tag Manager e Analytics, Google Fonts, imagens e iframe externos) traz lentidão alheia, e o tráfego dos testes polui as métricas do site | Confirmado | Média | Médio | Médio | Analytics bloqueado por interceptação de rede |
| RT-06 | A aplicação é de terceiros e muda sem aviso; a massa inicial está embutida no JavaScript | — | Média | Alto | Alto | Massa conhecida em um único arquivo; execução agendada detecta a mudança |
| RT-07 | Dados só em memória: recarregar a página descarta todas as alterações | Confirmado | Alta | Baixo¹ | Baixo | Usado a favor: cada teste abre uma página nova e nasce isolado |
| RT-08 | Elementos que mudam sozinhos por temporizador (seção "Flaky", carrossel, contadores) | Confirmado | Alta | Baixo | Baixo | Fora do caminho crítico; não automatizados |
| RT-09 | Diferenças entre motores: campo de data, saneamento do e-mail, toque em vez de clique | — | Média | Médio | Médio | Jornadas críticas em Firefox e WebKit |
| RT-10 | Erro de JavaScript não tratado passa despercebido se o teste só olha o resultado final | — | Baixa | Alto | Médio | Fixture que reprova o teste em qualquer `pageerror` |
| RT-11 | O ambiente de execução interfere no resultado: no macOS, o WebKit do Playwright não entrega cliques com a tela apagada | Confirmado | Média | Médio | Médio | Limitação documentada; a pipeline roda em Linux |

¹ Em um produto real seria perda de dados e subiria para Alto. Aqui é característica de uma aplicação de
prática sem backend.

## Riscos de experiência do usuário

| ID | Risco | Evidência | Prob. | Impacto | Nível | Tratamento |
|---|---|---|---|---|---|---|
| RU-01 | Nenhuma confirmação visual após adicionar, editar ou excluir | Confirmado | Alta | Médio | Médio | Observação O-02 |
| RU-02 | Ordenação sem indicação da coluna e da direção ativas; ordenar não volta para a página 1 | Confirmado | Alta | Baixo | Baixo | BUG-04, observação O-03 |
| RU-03 | Depois do cadastro com sucesso o formulário desaparece e só volta ao recarregar | Confirmado | Alta | Baixo | Baixo | Observação O-04 |
| RU-04 | Em tela reduzida a tabela não cabe (706 px de conteúdo em 344 px visíveis) e as ações ficam fora da área inicial | Confirmado | Alta | Médio | Médio | T8 |
| RU-05 | Em tela reduzida o menu fica atrás do hambúrguer e o modal divide espaço com o banner | Confirmado | Alta | Médio | Médio | T8 |
| RU-06 | Rolagem horizontal da página inteira em tela reduzida | Não ocorre | Baixa | Médio | Baixo | T8 protege contra regressão |

## Riscos de acessibilidade

| ID | Risco | Evidência | Prob. | Impacto | Nível | Tratamento |
|---|---|---|---|---|---|---|
| RA-01 | Controles sem nome acessível: paginação anterior e próxima, seletores de itens por página e de perfil, caixas de seleção (WCAG 4.1.2, 1.3.1) | Confirmado (axe) | Alta | Alto | Alto | T7 (baseline), BUG-09 |
| RA-02 | Modal não recebe o foco, não fecha com Esc e o Tab percorre a página ao fundo (WCAG 2.4.3) | Confirmado | Alta | Alto | Alto | BUG-03 |
| RA-03 | Ordenação inoperável pelo teclado (WCAG 2.1.1) e sem `aria-sort` | Confirmado | Alta | Alto | Alto | BUG-04 |
| RA-04 | Erros de validação não são associados aos campos nem anunciados (WCAG 4.1.3) | Confirmado | Alta | Médio | Médio | BUG-07 |
| RA-05 | Contraste insuficiente em botões primários, selos e textos auxiliares (WCAG 1.4.3) | Confirmado (axe) | Alta | Médio | Médio | T7 (baseline), BUG-10 |
| RA-06 | Campos do modal sem rótulo associado e seletor de perfil sem nome (WCAG 1.3.1, 4.1.2) | Confirmado (axe) | Alta | Médio | Médio | T7 (baseline), BUG-11 |
| RA-07 | Campos do formulário de registro sem rótulo programático | Não ocorre | Baixa | Alto | Médio | T4 e T7 protegem contra regressão |
| RA-08 | Hierarquia de títulos com saltos (h2 seguido de h4) | Confirmado (axe, boa prática) | Alta | Baixo | Baixo | Observação O-05 |

## O que a análise mostrou além do enunciado

- **Perda de dados na edição (RF-05).** O modal monta o campo com o nome interpolado dentro de um atributo
  HTML sem escapar aspas. Um nome como `Ana "Nina" Souza` aparece certo na tabela, mas abre truncado em
  `Ana ` e é gravado assim se a pessoa confirmar. O mesmo padrão merece revisão de segurança por parte do
  time de desenvolvimento; a suíte se limita ao sintoma funcional (restrição do enunciado).
- **Regras anunciadas e não aplicadas (RF-10, RF-11).** A tela promete 200 caracteres na bio e 5 MB e tipos
  específicos no upload, mas nada disso é verificado. É o tipo de defeito que só aparece em teste negativo.
- **O seletor mais óbvio é ambíguo (RT-02).** `getByLabel('Full Name')` encontra dois campos na página. O
  problema apareceu na primeira exploração e definiu a regra de todo page object: localizar sempre dentro do
  componente.
- **O consentimento de cookies é um estado da aplicação (RT-04).** Ignorar o banner deixa os testes à mercê de
  um elemento fixo que cobre a tela; aceitar tudo dispara analytics. A suíte define o estado de forma explícita.
- **A acessibilidade falha justamente na jornada principal (RA-01 a RA-03).** O formulário de registro está
  bem rotulado, mas a tabela de usuários e o modal, que são o centro de uma plataforma administrativa, não
  podem ser operados só com teclado ou leitor de tela.
