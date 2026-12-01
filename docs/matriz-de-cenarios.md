# Matriz de cenários

Todos os cenários de referência do enunciado, mais os que a análise acrescentou (prefixo `EXT`), com a decisão
de automatizar ou não e o motivo. Os riscos citados estão em [matriz-de-riscos.md](matriz-de-riscos.md).

**Prioridade:** P0 = jornada principal bloqueada ou dado incorreto; P1 = validação, sincronização ou
acessibilidade com impacto relevante; P2 = impacto baixo ou custo de manutenção alto para o valor que entrega.

**Status:** `Automatizado` (na suíte principal), `Defeito` (o cenário revelou um defeito, registrado em
[defeitos-encontrados.md](defeitos-encontrados.md); há prova executável quando a coluna "Automatizar?" indica
`@bug`) ou `Não automatizado` (decisão justificada).

Os oito testes da suíte principal são identificados de T1 a T8. Um teste cobre mais de um cenário quando eles
formam a mesma verificação para quem usa a tela.

## Jornada principal: gerenciamento de usuários

| ID | Jornada | Descrição | Tipo | Risco protegido | Prioridade | Automatizar? | Justificativa | Status |
|---|---|---|---|---|---|---|---|---|
| USR-01 | Usuários | Carregamento da tabela | Funcional | RF-03, RT-06 | P0 | Sim (T2) | Pré-condição de toda a jornada; verificado como estado inicial antes de ordenar | Automatizado |
| USR-02 | Usuários | Estrutura e cabeçalhos | Funcional | RF-03 | P1 | Sim (T2) | Custo quase nulo dentro do teste que já usa os cabeçalhos para ordenar | Automatizado |
| USR-03 | Usuários | Localizar um usuário existente | Funcional | RF-01 | P0 | Sim (T1) | Busca é a forma de chegar a um registro; erro aqui leva a operar o usuário errado | Automatizado |
| USR-04 | Usuários | Usuário inexistente | Negativo | RF-01, RF-08 | P1 | Sim (T1) | Partição "sem resultado" da mesma busca; a legenda incoerente virou defeito | Automatizado; defeito (BUG-01) |
| USR-05 | Usuários | Ordenar por uma coluna | Funcional | RF-03 | P0 | Sim (T2) | Só faz sentido validado junto com a paginação: o risco é ordenar apenas a página visível | Automatizado |
| USR-06 | Usuários | Navegar entre páginas | Funcional | RF-03 | P0 | Sim (T2) | Percorre todas as páginas e prova que nenhum registro se perde ou se repete | Automatizado |
| USR-07 | Usuários | Situação apresentada para um usuário | Funcional | RF-02 | P1 | Sim (T1) | Conferida no registro localizado pela busca, com perfil e situação | Automatizado |
| USR-08 | Usuários | Executar e validar uma ação | Funcional | RF-04 | P0 | Sim (T3) | Adicionar, editar e excluir são as operações que alteram dados; maior impacto da jornada | Automatizado |
| EXT-01 | Usuários | Editar usuário com aspas duplas no nome | Negativo | RF-05 | P0 | Sim (`@bug`) | Perda de dado silenciosa encontrada na análise do código | Defeito (BUG-02) |
| EXT-02 | Usuários | Modal rejeita nome vazio e e-mail inválido | Negativo | RF-06 | P1 | Sim (`@bug`) | O formulário de registro valida os mesmos dados; o modal, não | Defeito (BUG-05) |
| EXT-03 | Usuários | "Selecionar todos" ao trocar de página | Funcional | RF-12 | P2 | Não | Baixo impacto: a seleção não dispara nenhuma ação em massa na tela | Defeito (BUG-12) |
| EXT-04 | Usuários | Excluir pede confirmação | Funcional | RF-07 | P2 | Não | Decisão de produto, não há regra escrita; registrado como observação | Não automatizado |

## Formulário

| ID | Jornada | Descrição | Tipo | Risco protegido | Prioridade | Automatizar? | Justificativa | Status |
|---|---|---|---|---|---|---|---|---|
| FRM-01 | Registro | Submeter com dados válidos | Funcional | RF-09 | P0 | Sim (T4) | Caminho feliz do único formulário com validação; roda também em Firefox e mobile | Automatizado |
| FRM-02 | Registro | Submeter sem os obrigatórios | Negativo | RF-09 | P0 | Sim (T5) | Protege a regra de obrigatoriedade dos quatro campos | Automatizado |
| FRM-03 | Registro | E-mail inválido | Negativo | RF-09 | P0 | Sim (T5) | Quatro formatos inválidos representativos, orientados a dados | Automatizado |
| FRM-04 | Registro | Limites de caracteres | Limite | RF-10 | P1 | Sim (T5 e `@bug`) | Limite mínimo da senha (7 e 8) em T5; a bio sem limite virou defeito | Automatizado; defeito (BUG-06) |
| FRM-05 | Registro | Reset do formulário | Funcional | — | P2 | Não | Comportamento nativo do navegador; o desvio encontrado (máscara da senha) é de baixo impacto | Defeito (BUG-13) |
| FRM-06 | Registro | Mensagens de erro | Negativo | RF-09 | P1 | Sim (T5) | O texto de cada mensagem é conferido no campo a que pertence | Automatizado |
| FRM-07 | Registro | Associação entre campos e rótulos | Acessibilidade | RA-07 | P1 | Sim (T4, T7) | T4 preenche tudo pelo rótulo; T7 fixa os nomes acessíveis | Automatizado |
| FRM-08 | Registro | Operação por teclado | Acessibilidade | RA-02, RA-03 | P1 | Parcial (`@bug`) | O teclado é exercitado onde falha (modal e ordenação); o formulário usa controles nativos, de risco menor | Não automatizado |
| EXT-05 | Registro | Erros associados aos campos e anunciados | Acessibilidade | RA-04 | P1 | Sim (`@bug`) | Sem isso, quem usa leitor de tela não sabe por que o envio falhou | Defeito (BUG-07) |
| EXT-08 | Assistente em etapas | E-mail em formato inválido na etapa 1 | Negativo | RF-13 | P2 | Não | Seção fora do escopo; achado da exploração no navegador | Defeito (BUG-14) |

## Componentes dinâmicos e assíncronos

| ID | Jornada | Descrição | Tipo | Risco protegido | Prioridade | Automatizar? | Justificativa | Status |
|---|---|---|---|---|---|---|---|---|
| DYN-01 | Dropdown assíncrono | Aguardar o carregamento | Sincronização | RT-01 | P0 | Sim (T6) | Padrão mais comum de instabilidade; espera pelo estado "habilitado", sem tempo fixo | Automatizado |
| DYN-02 | Dropdown assíncrono | Selecionar opção carregada | Funcional | RT-01 | P0 | Sim (T6) | Valida o efeito da seleção, não só a interação | Automatizado |
| DYN-06 | Dropdown assíncrono | Múltiplos cliques | Robustez | RT-01 | P1 | Sim (T6) | O botão desabilitado durante e após a carga impede opções duplicadas | Automatizado |
| DYN-07 | Dropdown assíncrono | Estado de carregamento | Sincronização | RT-01, RT-03 | P1 | Sim (T6) | O estado intermediário é o que informa a pessoa de que algo está acontecendo | Automatizado |
| DYN-03 | Tabela dinâmica | Colunas que mudam de posição | Estrutura | RT-06 | P1 | Não (próximo) | O leitor de tabela por cabeçalho (`readTable`) já resolve o problema e é usado na tabela de usuários; o cenário é o primeiro da fila | Não automatizado |
| DYN-05 | Tabela dinâmica | Dados sem valores fixos | Dados | RT-06 | P1 | Parcial (T2, T3) | T2 compara a tabela com ela mesma e T3 usa dados gerados; a tabela de frutas fica com o DYN-03 | Não automatizado |
| DYN-04 | Geral | Comportamento após recarregar | Funcional | RT-07 | P2 | Não | Sem backend, recarregar apenas reinicia a página; não há persistência para validar | Não automatizado |
| DYN-08 | Dropdown | Opção indisponível | Negativo | — | P2 | Não | Atributo `disabled` nativo do navegador; risco baixo | Não automatizado |
| EXT-06 | Seção "Flaky" | Elementos que aparecem por sorteio ou temporizador | Sincronização | RT-08 | P2 | Não | Componente de treino sem equivalente em produto; custo alto, valor baixo | Não automatizado |

## Upload e interações de interface (opcionais)

| ID | Jornada | Descrição | Tipo | Risco protegido | Prioridade | Automatizar? | Justificativa | Status |
|---|---|---|---|---|---|---|---|---|
| UPL-01 | Upload | Arquivo permitido | Funcional | RF-11 | P2 | Não | Nada é enviado a um servidor: a tela só lista o arquivo em memória | Não automatizado |
| UPL-02 | Upload | Extensão não permitida | Negativo | RF-11 | P1 | Sim (`@bug`) | A tela anuncia tipos aceitos e não os aplica | Defeito (BUG-08) |
| UPL-03 | Upload | Nome do arquivo selecionado | Funcional | RF-11 | P2 | Parcial (`@bug`) | O nome é conferido como parte da prova do defeito | Não automatizado |
| UPL-04 | Upload | Arquivo acima do limite | Limite | RF-11 | P1 | Sim (`@bug`) | Valor de fronteira: 5 MB mais um byte, gerado em memória | Defeito (BUG-08) |
| UPL-05 | Upload | Remover ou substituir | Funcional | — | P2 | Não | Baixo risco e sem efeito além da lista na tela | Não automatizado |
| INT-01 | Modal | Abrir, preencher, confirmar e fechar | Funcional | RF-04 | P0 | Sim (T3) | O modal é o meio de adicionar e editar usuários; valida o estado final na tabela | Automatizado |
| INT-02 | Interações | Arrastar e soltar, hover, menu de contexto | Funcional | — | P2 | Não | Fora do caminho de uma plataforma administrativa; interações caras de manter | Não automatizado |
| INT-03 | Interações | iframes e Shadow DOM | Funcional | — | P2 | Não | Conteúdo de demonstração, sem regra de negócio | Não automatizado |
| EXT-09 | Tabela editável | Quantidade negativa e preço não numérico | Negativo | RF-13 | P2 | Não | Seção fora do escopo; achado da exploração no navegador | Defeito (BUG-15) |

## Acessibilidade

| ID | Jornada | Descrição | Tipo | Risco protegido | Prioridade | Automatizar? | Justificativa | Status |
|---|---|---|---|---|---|---|---|---|
| A11Y-01 | Registro | Nomes acessíveis dos controles | Acessibilidade | RA-07 | P1 | Sim (T7) | Snapshot da árvore de acessibilidade do formulário | Automatizado |
| A11Y-02 | Registro | Rótulos dos campos | Acessibilidade | RA-07 | P1 | Sim (T4, T7) | Mesmo motivo do FRM-07 | Automatizado |
| A11Y-06 | Registro, usuários, modal | Análise automatizada (axe, WCAG 2.1 A e AA) | Acessibilidade | RA-01, RA-05, RA-06 | P0 | Sim (T7) | Trava a dívida conhecida: qualquer violação nova, ou corrigida, muda o resultado | Automatizado; defeitos (BUG-09 a BUG-11) |
| A11Y-03 | Usuários | Navegação por teclado | Acessibilidade | RA-03 | P1 | Sim (`@bug`) | A ordenação não recebe foco | Defeito (BUG-04) |
| A11Y-04 | Modal | Ordem de foco | Acessibilidade | RA-02 | P1 | Sim (`@bug`) | O foco fica atrás do modal | Defeito (BUG-03) |
| A11Y-07 | Modal | Sem armadilha de teclado | Acessibilidade | RA-02 | P1 | Sim (`@bug`) | Não há armadilha, mas falta o oposto: Esc não fecha e o foco não entra | Defeito (BUG-03) |
| A11Y-05 | Página | Hierarquia de títulos | Acessibilidade | RA-08 | P2 | Não | Regra de boa prática do axe aponta os saltos; registrado como observação | Não automatizado |

## Responsividade e compatibilidade

| ID | Jornada | Descrição | Tipo | Risco protegido | Prioridade | Automatizar? | Justificativa | Status |
|---|---|---|---|---|---|---|---|---|
| RSP-01 | Usuários, registro | Jornada crítica em desktop | Funcional | RF-04, RF-09 | P0 | Sim (T3, T4) | Projeto `chromium` | Automatizado |
| RSP-02 | Usuários, registro | Jornada crítica em mobile | Responsividade | RU-04, RU-05 | P0 | Sim (T3, T4) | Os mesmos testes, sem alteração, nos projetos `mobile-chrome` e `mobile-safari` | Automatizado |
| RSP-03 | Mobile | Sem sobreposição relevante | Responsividade | RT-04, RU-05 | P1 | Sim (T8) | Banner de cookies presente; menu, modal e botões continuam acionáveis | Automatizado |
| RSP-04 | Mobile | Sem rolagem horizontal indevida | Responsividade | RU-06 | P1 | Sim (T8) | A tabela rola dentro do próprio contêiner; a página, não | Automatizado |
| RSP-05 | Mobile | Acesso às principais ações | Responsividade | RU-04 | P0 | Sim (T8) | Menu, busca, adicionar, editar e excluir alcançáveis por toque | Automatizado |
| CMP-01 | Compatibilidade | Chromium, Gecko e WebKit | Compatibilidade | RT-09 | P1 | Sim | Suíte completa no Chromium; jornadas críticas no Firefox; mobile em Chromium e WebKit | Automatizado |
| EXT-07 | Visual | Regressão visual por captura de tela | Visual | — | P2 | Não | Fontes vêm da rede e o desenho varia por sistema: exigiria baseline por plataforma | Não automatizado |
