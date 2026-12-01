import { expect, type TestDetails } from '@playwright/test';

/**
 * Catálogo dos defeitos registrados em docs/defeitos-encontrados.md.
 *
 * Um teste que prova um defeito afirma o comportamento CORRETO e é declarado com `test.fail(...)`:
 * hoje ele falha e o Playwright conta a falha como esperada, então a execução continua verde.
 * Quando o defeito for corrigido, o teste passa, o Playwright acusa "Expected to fail, but passed"
 * e a execução fica vermelha: é o aviso para trocar `test.fail` por `test` e atualizar o relatório.
 */
export const BUGS = {
  'BUG-01': 'Busca sem resultado exibe a legenda incoerente "Showing 1-0 of 0 entries"',
  'BUG-02': 'Editar um usuário com aspas duplas no nome trunca o nome (perda de dados)',
  'BUG-03': 'Modal de usuário não recebe o foco, não fecha com Esc e deixa o Tab ir para a página ao fundo',
  'BUG-04': 'Ordenação da tabela não funciona pelo teclado nem informa a coluna e a direção (aria-sort)',
  'BUG-05': 'Modal de usuário grava e-mail inválido e nome vazio',
  'BUG-06': 'Bio aceita mais que os 200 caracteres anunciados pelo contador',
  'BUG-07': 'Erros de validação do registro não são associados aos campos',
  'BUG-08': 'Upload aceita extensão fora da lista anunciada e arquivo acima de 5 MB',
  'BUG-09': 'Controles da tabela de usuários sem nome acessível (paginação, seletores e caixas de seleção)',
  'BUG-10': 'Contraste de cor insuficiente em botões primários, selos e textos auxiliares',
  'BUG-11': 'Modais de usuário: campos e seletor de perfil sem nome acessível (rótulos não associados)',
  'BUG-12': '"Selecionar todos" continua marcado ao trocar de página, sem nenhuma linha selecionada',
  'BUG-13': '"Reset" não restaura a máscara do campo de senha',
  'BUG-14': 'Assistente em etapas avança com e-mail em formato inválido',
  'BUG-15': 'Tabela editável aceita quantidade negativa e preço não numérico',
} as const;

export type BugId = keyof typeof BUGS;

/**
 * Asserções para as provas de defeito.
 *
 * Tempo curto: os comportamentos provados são síncronos (a tela muda no mesmo instante do clique),
 * então não há por que esperar os 5 s padrão por uma falha que já é esperada. Se o defeito for
 * corrigido, a asserção passa de imediato.
 *
 * `softly` não interrompe o teste na primeira falha: quando um defeito tem mais de um sintoma,
 * todos aparecem no relatório, e o teste só deixa de falhar quando todos forem corrigidos.
 */
const SYNCHRONOUS_UI = { timeout: 1_500 };
export const quickly = expect.configure(SYNCHRONOUS_UI);
export const softly = expect.configure({ ...SYNCHRONOUS_UI, soft: true });

/** Detalhes para `test.fail(título, knownBug('BUG-xx'), corpo)`: tag @bug e anotação com o ID no relatório. */
export function knownBug(...ids: BugId[]): TestDetails {
  return {
    tag: '@bug',
    annotation: ids.map((id) => ({
      type: 'bug',
      description: `${id}: ${BUGS[id]} (docs/defeitos-encontrados.md)`,
    })),
  };
}
