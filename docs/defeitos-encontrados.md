# Defeitos encontrados

Defeitos identificados na análise do [PlayLab](https://playwrightlab.github.io/) (consulta em 30/11/2026),
em Chromium desktop salvo indicação contrária. A aplicação não foi alterada e nenhum teste foi ajustado para
passar: o que está errado é afirmado como errado.

**Como cada defeito é evidenciado**

| Evidência | Significado |
|---|---|
| Teste `@bug` | Um teste em `tests/known-defects/` afirma o comportamento correto e falha de forma esperada (`test.fail`). Rode com `npm run test:bugs`; o erro real de cada um aparece no relatório HTML. |
| Baseline axe | A violação é detectada pelo axe no teste T7 e está listada em `src/data/a11y-baseline.ts`. O resultado completo fica anexado ao relatório. |
| Exploratório | Encontrado e reproduzido na exploração da aplicação; sem teste dedicado, por ter baixo impacto ou estar fora do escopo automatizado. |

As capturas de tela deste documento foram tiradas da aplicação publicada, em 30/11 e 01/12/2026, e estão em
[evidencias](evidencias). Parte veio de roteiros do Playwright e parte de uma sessão de exploração no
navegador; os achados dessa sessão só entraram aqui depois de reproduzidos de novo por roteiro.

**Severidade:** Alta = perda de dados ou bloqueio de uso para um grupo de pessoas; Média = regra anunciada e não
cumprida, ou dificuldade relevante; Baixa = inconsistência sem efeito sobre os dados.

**Prioridade:** é a ordem de correção, e não repete a severidade. Combina o dano, quantas pessoas são
atingidas, se existe contorno e quanto custa corrigir. P0 = corrigir antes de qualquer entrega; P1 = corrigir
no próximo ciclo; P2 = entra no backlog. É a mesma escala da [matriz de cenários](matriz-de-cenarios.md),
aplicada aqui à correção.

**Oráculos usados** (não há especificação da aplicação): o que a própria tela anuncia (limites, tipos, textos),
a coerência entre partes da aplicação, a WCAG 2.1 níveis A e AA e os padrões da ARIA Authoring Practices.

## Resumo

| ID | Área | Defeito | Severidade | Prioridade | Evidência |
|---|---|---|---|---|---|
| BUG-01 | Usuários | Busca sem resultado exibe "Showing 1-0 of 0 entries" | Baixa | P2 | Teste `@bug` |
| BUG-02 | Usuários | Editar usuário com aspas duplas no nome trunca o nome | Alta | P0 | Teste `@bug` |
| BUG-03 | Usuários, acessibilidade | Modal não recebe o foco, não fecha com Esc e o Tab vai para a página ao fundo | Alta | P1 | Teste `@bug` |
| BUG-04 | Usuários, acessibilidade | Ordenação não funciona pelo teclado nem informa a direção | Média | P2 | Teste `@bug` |
| BUG-05 | Usuários | Modal grava e-mail inválido e nome vazio | Média | P1 | Teste `@bug` |
| BUG-06 | Registro | Bio aceita mais que os 200 caracteres do contador | Média | P2 | Teste `@bug` |
| BUG-07 | Registro, acessibilidade | Erros de validação não são associados aos campos | Média | P1 | Teste `@bug` |
| BUG-08 | Upload | Aceita extensão fora da lista e arquivo acima de 5 MB | Média | P2 | Teste `@bug` |
| BUG-09 | Usuários, acessibilidade | Controles da tabela sem nome acessível | Alta | P1 | Baseline axe |
| BUG-10 | Acessibilidade | Contraste de cor insuficiente | Média | P2 | Baseline axe |
| BUG-11 | Usuários, acessibilidade | Modais de usuário: campos e seletor de perfil sem nome acessível | Média | P1 | Baseline axe |
| BUG-12 | Usuários | "Selecionar todos" continua marcado ao trocar de página | Baixa | P2 | Exploratório |
| BUG-13 | Registro | "Reset" não restaura a máscara da senha | Baixa | P2 | Exploratório |
| BUG-14 | Assistente em etapas | Avança com e-mail em formato inválido | Média | P2 | Exploratório |
| BUG-15 | Tabela editável | Aceita quantidade negativa e preço não numérico; total fica negativo | Média | P2 | Exploratório |

## Prioridade de correção

| Prioridade | Defeito | Severidade | Por que essa prioridade |
|---|---|---|---|
| P0 | BUG-02 | Alta | Corrompe o dado em silêncio, atinge qualquer pessoa que edite um nome com aspas e não tem contorno além de redigitar. O mesmo trecho de código pede revisão de segurança. |
| P1 | BUG-03 | Alta | Na prática impede adicionar e editar usuários só com o teclado, e não há outro caminho para essas ações. |
| P1 | BUG-09 | Alta | O leitor de tela não identifica os controles da tabela. A correção é barata (rótulos) e não muda comportamento. |
| P1 | BUG-11 | Média | Mesmo componente e mesmo tipo de correção do BUG-03 e do BUG-09: sai junto, a custo quase nulo. |
| P1 | BUG-05 | Média | Dado inválido entra pela principal porta de cadastro. A validação já existe no formulário de registro e pode ser reaproveitada. |
| P1 | BUG-07 | Média | Quem usa leitor de tela não sabe por que o cadastro falhou e não consegue concluí-lo. |
| P2 | BUG-04 | Média | Há contorno: a busca e o filtro levam ao mesmo registro sem ordenar. |
| P2 | BUG-08 | Média | Hoje nada é enviado a um servidor. Passa a P0 no dia em que o upload enviar o arquivo. |
| P2 | BUG-06 | Média | Sem efeito além de um texto maior que o anunciado; correção simples. |
| P2 | BUG-10 | Média | Atinge muitas telas e exige rever a paleta com o design: é para planejar, não para remendar. |
| P2 | BUG-01 | Baixa | Só a legenda está errada; nenhum dado é afetado. |
| P2 | BUG-12 | Baixa | A seleção não alimenta nenhuma ação na tela. |
| P2 | BUG-14 | Média | Dado inválido passa adiante, mas em uma seção fora da jornada principal. Corrige junto com o BUG-05, reaproveitando a mesma validação. |
| P2 | BUG-15 | Média | Total errado na tela, também fora da jornada principal; a tabela é só de demonstração de edição. |
| P2 | BUG-13 | Baixa | Depende de uma sequência incomum: exibir a senha e depois limpar o formulário. |

Severidade e prioridade não andam juntas. O BUG-09 é de severidade alta e o BUG-11, média, mas os dois ficam em
P1 porque a correção é a mesma. O BUG-05 é médio e sobe para P1 porque corrigir custa pouco e protege a entrada
de dados. O BUG-04 quebra um critério de nível A da WCAG e ainda assim fica em P2, porque existe contorno.

## Detalhamento

### BUG-01 · Busca sem resultado exibe um intervalo impossível

- **Passos:** na tabela "User Management", digitar na busca um termo que não existe.
- **Esperado:** a legenda informa que não há registros (o próprio HTML traz "Showing 0 entries" como texto
  inicial) e a tabela mostra uma mensagem de lista vazia.
- **Obtido:** legenda "Showing 1-0 of 0 entries" e corpo da tabela vazio, sem nenhuma mensagem.
- **Causa provável:** a legenda é montada com `início + 1` sem tratar o caso de zero resultados.
- **Teste:** `tests/known-defects/users.bugs.spec.ts`

![Busca por um termo inexistente: tabela vazia e legenda "Showing 1-0 of 0 entries"](evidencias/bug-01-busca-sem-resultado.png)

### BUG-02 · Editar um usuário com aspas duplas no nome trunca o nome

- **Passos:** adicionar um usuário chamado `Ana "Nina" Souza`; a tabela mostra o nome completo. Clicar em
  editar nessa linha.
- **Esperado:** o campo "Name" abre com `Ana "Nina" Souza`.
- **Obtido:** o campo abre com `Ana ` e, ao confirmar sem mexer em nada, o nome é gravado como `Ana`. O dado é
  perdido sem aviso.
- **Causa provável:** o valor é interpolado em `value="..."` com um saneamento que escapa `<` e `>`, mas não
  aspas; a primeira aspa do nome fecha o atributo.
- **Observação:** interpolação sem escape em atributo HTML costuma ter implicação de segurança. A suíte se
  limita ao sintoma funcional; a avaliação de segurança cabe ao time de desenvolvimento.
- **Teste:** `tests/known-defects/users.bugs.spec.ts`

Na tabela o nome está completo:

![Tabela com o usuário Ana "Nina" Souza](evidencias/bug-02-nome-completo-na-tabela.png)

Ao editar, o campo abre truncado:

![Modal Edit User com o campo Name contendo apenas "Ana"](evidencias/bug-02-nome-truncado-no-modal.png)

Confirmando sem alterar nada, o nome é gravado truncado:

![Tabela com o usuário 16 gravado como "Ana"](evidencias/bug-02-nome-gravado-truncado.jpg)

### BUG-03 · Modal de usuário não gerencia o foco

- **Passos:** com o teclado, focar "+ Add User" e pressionar Enter. Pressionar Tab. Pressionar Esc.
- **Esperado** (padrão de diálogo modal da ARIA Authoring Practices; WCAG 2.4.3 Ordem do Foco): o foco entra
  no modal ao abrir, o Tab circula só dentro dele e Esc fecha.
- **Obtido:** o foco continua no botão "+ Add User", atrás da camada escura; o Tab vai para a caixa
  "selecionar todos" da tabela ao fundo; Esc não fecha. Quem usa só o teclado precisa atravessar o resto da
  página até chegar aos campos do modal.
- **Agravante:** o diálogo tem `aria-modal="true"`, que diz ao leitor de tela que o fundo está inerte, mas o
  fundo continua operável.
- **Teste:** `tests/known-defects/accessibility.bugs.spec.ts`

### BUG-04 · Ordenação inoperável pelo teclado e sem estado

- **Passos:** tentar chegar ao cabeçalho "Name" com Tab; ordenar com o mouse e inspecionar o cabeçalho.
- **Esperado:** o cabeçalho ordenável é alcançável e acionável pelo teclado (WCAG 2.1.1 Teclado) e a coluna
  ordenada expõe `aria-sort` e uma indicação visual da direção.
- **Obtido:** os cabeçalhos são `<th>` com evento de clique, fora da ordem de tabulação; depois de ordenar não
  há `aria-sort` e o texto continua "Name ↕", igual para crescente, decrescente e sem ordenação.
- **Teste:** `tests/known-defects/accessibility.bugs.spec.ts`

![Cabeçalhos depois de ordenar: todos continuam com o mesmo símbolo](evidencias/bug-04-ordenacao-sem-indicador.png)

### BUG-05 · Modal de usuário grava dados inválidos

- **Passos:** "+ Add User", informar o e-mail `email-sem-arroba` e confirmar. Variações: confirmar com tudo
  em branco; editar um usuário, apagar o nome e confirmar.
- **Esperado:** o modal aponta o erro e não grava. O formulário de registro da mesma aplicação exige nome e
  recusa esse e-mail ("Valid email is required").
- **Obtido:** o usuário é criado com o e-mail inválido; em branco, é criado como "New User" /
  "new@example.com", sem aviso; na edição, o nome fica vazio na tabela.
- **Teste:** `tests/known-defects/users.bugs.spec.ts` (e-mail inválido)

![Modal Add New User com o e-mail "sem-arroba"](evidencias/bug-05-modal-com-email-sem-arroba.jpg)

![Usuário gravado na tabela com o e-mail "sem-arroba"](evidencias/bug-05-usuario-salvo-com-email-invalido.jpg)

### BUG-06 · Bio aceita mais que o limite anunciado

- **Passos:** preencher o registro com dados válidos e uma bio de 201 caracteres; enviar.
- **Esperado:** o campo limita a 200 caracteres, como o contador "0/200" anuncia, ou o envio é recusado.
- **Obtido:** o contador mostra "201/200" e o cadastro é concluído. O campo "Full Name", ao lado, tem
  `maxlength="50"` e respeita o limite.
- **Teste:** `tests/known-defects/forms.bugs.spec.ts`

![Bio com 201 caracteres e o contador em 201/200](evidencias/bug-06-bio-201-de-200.png)

![Mensagem de cadastro concluído](evidencias/bug-06-cadastro-aceito.png)

### BUG-07 · Erros de validação não são associados aos campos

- **Passos:** enviar o formulário de registro vazio.
- **Esperado:** cada campo com erro fica com `aria-invalid="true"` e ligado à sua mensagem
  (`aria-describedby` ou `aria-errormessage`), e a mensagem é anunciada (WCAG 4.1.3 Mensagens de Status;
  técnicas ARIA21 e ARIA19).
- **Obtido:** as quatro mensagens aparecem só como texto ao lado dos campos, sem vínculo programático, sem
  `role="alert"` e sem mover o foco, que continua no botão "Register". Quem usa leitor de tela não é informado
  de que o envio falhou nem por quê. A mensagem de sucesso também não tem `role="status"`.
- **Teste:** `tests/known-defects/accessibility.bugs.spec.ts`

### BUG-08 · Upload aceita arquivo fora das regras anunciadas

- **Passos:** em "Single File Upload", selecionar `anotacoes.txt` e clicar em "Upload"; repetir com um PDF de
  5 MB mais um byte.
- **Esperado:** recusa nos dois casos. A tela anuncia "One file only (Max 5MB)" e o seletor declara
  `accept="image/*,.pdf,.doc,.docx"`.
- **Obtido:** "Uploaded successfully!" nos dois casos. O atributo `accept` só filtra a janela de seleção do
  sistema; arrastar e soltar ou escolher "todos os arquivos" passa direto, e o tamanho nunca é verificado.
- **Alcance:** a aplicação não envia o arquivo a um servidor, só o lista na tela. Em um produto real a
  severidade seria alta.
- **Teste:** `tests/known-defects/forms.bugs.spec.ts` (arquivos gerados em memória)

![Arquivo anotacoes.txt listado e a mensagem "Uploaded successfully!"](evidencias/bug-08-upload-txt-aceito.png)

O mesmo com um arquivo de 7 MB, acima do limite e de tipo não aceito:

![Arquivo de 7168 KB listado e a mensagem "Uploaded successfully!"](evidencias/bug-08-upload-7mb-aceito.jpg)

### BUG-09 · Controles da tabela de usuários sem nome acessível

WCAG 4.1.2 Nome, Função, Valor (nível A). Regras do axe e elementos apontados:

| Regra | Elementos |
|---|---|
| `button-name` | Botões "página anterior" e "próxima página" (só um ícone, sem texto nem `aria-label`) |
| `select-name` | Seletor de itens por página e seletor de perfil (sem `<label>`) |
| `label` | Caixa "selecionar todos" e a caixa de seleção de cada linha |

Um leitor de tela anuncia apenas "botão", "caixa de combinação" e "caixa de seleção", sem dizer para que
servem. Os botões "Edit" e "Delete" de cada linha têm nome só pelo atributo `title`, e todos com o mesmo
texto, sem indicar de qual usuário são. Também falta `aria-current` na página atual da paginação.

### BUG-10 · Contraste de cor insuficiente

WCAG 1.4.3 Contraste Mínimo (nível AA): texto normal exige 4,5:1. Medido pelo axe:

| Elemento | Cores (texto sobre fundo) | Contraste |
|---|---|---|
| Selo de situação "pending" | `#f59e0b` sobre `#fffbeb` | 2,07:1 |
| Selos "active" e perfil "admin" | `#10b981` sobre `#ecfdf5` | 2,40:1 |
| Legenda da tabela ("Showing ...") e contador da bio | `#94a3b8` sobre `#ffffff` | 2,56:1 |
| Selos "inactive" e perfil "viewer" | `#ef4444` sobre `#fef2f2` | 3,44:1 |
| Selo de perfil "editor" e etiquetas dos cartões | `#6366f1` sobre `#eef2ff` | 3,99:1 |
| Botões primários ("Register", "+ Add User", "Confirm") | `#ffffff` sobre `#6366f1` | 4,46:1 |

A situação do usuário, uma das informações centrais da tabela, é justamente o texto de pior contraste. Ela
também é diferenciada só pela cor do selo, mas o texto ("active", "inactive", "pending") está presente, o que
atende a WCAG 1.4.1.

![Tabela de usuários: selos de perfil e de situação, legenda e paginação](evidencias/tabela-de-usuarios.png)

![Selos de perfil e de situação ampliados](evidencias/bug-10-selos-de-perfil-e-situacao.png)

No tema escuro o problema continua. Medido pelo axe na mesma tabela: legenda 3,41:1; selos "active" e "admin"
3,83:1; selo "editor" 3,99:1 (ele mantém o fundo claro); selos "inactive" e "viewer" 4,28:1; botão
"+ Add User" 4,46:1. Só o selo "pending" passa a atender o mínimo.

![Tabela de usuários no tema escuro](evidencias/bug-10-tema-escuro.jpg)

Na mesma imagem estão os controles do BUG-09: as setas da paginação, os dois seletores e as caixas de
seleção, todos sem nome acessível.

### BUG-11 · Modais de usuário: campos e seletor sem nome acessível

- **Baseline axe:** `select-name` no seletor "Role" do modal "Add New User" e `label` nos campos "Name" e
  "Email" do modal "Edit User" (WCAG 4.1.2).
- **Causa:** os rótulos "Name", "Email" e "Role" são `<label>` sem `for`, não associados aos campos
  (WCAG 1.3.1). No modal de inclusão o axe aceita o `placeholder` como nome dos campos de texto; no de edição
  não há placeholder e eles ficam sem nome nenhum.
- **Além do que entra na baseline:** o diálogo não tem nome acessível (falta `aria-labelledby` apontando para
  o título), apontado pela regra de boa prática `aria-dialog-name`.
- **Efeito na automação:** `getByLabel('Name')` não encontra o campo; o page object precisou usar `data-testid`.

### BUG-12 · "Selecionar todos" inconsistente entre páginas

- **Passos:** marcar a caixa do cabeçalho na página 1 (as cinco linhas ficam marcadas) e ir para a página 2.
- **Esperado:** a caixa do cabeçalho reflete as linhas visíveis, ou a seleção é mantida entre páginas.
- **Obtido:** na página 2 o cabeçalho continua marcado e nenhuma linha está selecionada; voltando à página 1,
  a seleção sumiu e o cabeçalho segue marcado.
- **Variação:** marcar tudo e depois buscar um termo dá o mesmo resultado, cabeçalho marcado sobre linhas
  desmarcadas.
- **Por que sem teste:** a seleção não alimenta nenhuma ação em massa na tela; o efeito é só visual.

![Página 2 com a caixa do cabeçalho marcada e nenhuma linha selecionada](evidencias/bug-12-selecionar-todos-na-pagina-2.jpg)

![Depois de uma busca: cabeçalho marcado e a linha encontrada desmarcada](evidencias/bug-12-selecionar-todos-apos-busca.jpg)

### BUG-13 · "Reset" não restaura a máscara da senha

- **Passos:** no registro, clicar no ícone de olho para exibir a senha e depois em "Reset".
- **Esperado:** o formulário volta ao estado inicial, com a senha mascarada.
- **Obtido:** os campos são limpos, mas o campo de senha continua como texto: a próxima senha digitada aparece
  na tela.

### BUG-14 · Assistente em etapas avança com e-mail inválido

- **Passos:** em "Multi-Step Wizard", preencher First Name e Last Name, digitar `email-invalido` em Email e
  clicar em "Next".
- **Esperado:** a etapa 1 recusa o e-mail. A seção anuncia "validation at each step", o campo é do tipo
  `email` e o formulário de registro da mesma aplicação recusa esse valor.
- **Obtido:** o assistente vai para "Address Details" sem nenhuma mensagem. A validação da etapa confere
  apenas se os campos estão preenchidos.
- **Por que sem teste:** o assistente está fora do escopo automatizado (ver a estratégia de testes).

![Etapa 1 do assistente com o e-mail "email-invalido"](evidencias/bug-14-assistente-email-invalido.jpg)

![O assistente já na etapa de endereço](evidencias/bug-14-assistente-avancou-de-etapa.jpg)

### BUG-15 · Tabela editável aceita quantidade negativa e preço não numérico

- **Passos:** em "Inline Editable Table", trocar a quantidade do segundo produto para `-5` e o preço do
  terceiro para `abc`.
- **Esperado:** valores inválidos são recusados ou sinalizados; um total nunca fica negativo.
- **Obtido:** a linha passa a mostrar total de `$-5,995`, o preço em texto vira `$0` sem aviso e o total geral
  cai para `$-3,496`.
- **Por que sem teste:** a tabela editável está fora do escopo automatizado.

![Tabela editável com quantidade -5, preço "abc" e total geral negativo](evidencias/bug-15-tabela-editavel-total-negativo.jpg)

## Observações

Pontos que não contrariam uma regra clara e dependem de decisão de produto.

| ID | Observação |
|---|---|
| O-01 | Excluir um usuário é imediato: sem confirmação e sem desfazer, embora a aplicação tenha um diálogo de confirmação em outra seção. |
| O-02 | Adicionar, editar e excluir não dão retorno visual (a aplicação tem notificações, mas não as usa na tabela). |
| O-03 | Ordenar não volta para a página 1: quem está na página 3 continua nela, vendo outro trecho da lista. |
| O-04 | Depois do cadastro com sucesso o formulário desaparece e só volta ao recarregar a página. |
| O-05 | Hierarquia de títulos com saltos (por exemplo, h2 seguido de h4 em "Shopping"): 5 ocorrências na regra de boa prática `heading-order` do axe. |
| O-06 | A senha aceita oito espaços em branco; a regra confere só o tamanho. |
| O-07 | A busca cobre nome e e-mail; não encontra por perfil, situação ou ID, e não ignora espaços no início do termo. |
| O-08 | O botão do menu recolhido não informa `aria-expanded`. |
| O-09 | Os dados vivem na memória da página: recarregar descarta usuários adicionados, editados e excluídos. Esperado para uma aplicação de prática sem backend. |
| O-10 | No WebKit, tocar em um link do menu enquanto as fontes ainda carregam faz a rolagem animada terminar antes da seção. Em 30 tentativas, 8 pararam 18 px antes e 1 parou 274 px antes; com as fontes já carregadas, as 30 chegaram ao ponto certo. Atinge quem navega logo ao abrir a página, em conexão lenta. |
