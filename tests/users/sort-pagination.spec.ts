import { expect, test } from '../../src/fixtures';
import { SEED } from '../../src/data/users';
import { showing } from '../../src/pages/users-table.component';

/** Colunas esperadas, da esquerda para a direita. A primeira é a caixa "selecionar todos", sem texto. */
const COLUMN_HEADERS = [/^$/, /^ID\b/, /^Name\b/, /^Email\b/, /^Role$/, /^Status\b/, /^Actions$/];

const PAGE_COUNT = Math.ceil(SEED.total / SEED.defaultPageSize);
const PAGE_NUMBERS = Array.from({ length: PAGE_COUNT }, (_, index) => String(index + 1));

test.describe('Usuários: ordenação e paginação', { tag: '@usuarios' }, () => {
  // T2 · USR-01, USR-02, USR-05, USR-06
  test('ordena e percorre todas as páginas sem perder nem repetir usuários', async ({ usersTable }) => {
    await test.step('estado inicial: cabeçalhos, primeira página e controles de paginação', async () => {
      await expect(usersTable.columnHeaders).toHaveText(COLUMN_HEADERS);
      await expect(usersTable.rows).toHaveCount(SEED.defaultPageSize);
      await expect(usersTable.info).toHaveText(showing(1, SEED.defaultPageSize, SEED.total));
      await expect(usersTable.pageButtons).toHaveText(PAGE_NUMBERS);
      await expect(usersTable.previousButton).toBeDisabled();
      await expect(usersTable.nextButton).toBeEnabled();
    });

    const original = await test.step('a paginação entrega todos os usuários, cada um uma única vez', async () => {
      const rows = await usersTable.readAllPages();

      expect(rows).toHaveLength(SEED.total);
      expect(new Set(rows.map((row) => row.id)).size, 'usuários distintos entre todas as páginas').toBe(SEED.total);
      await expect(usersTable.info).toHaveText(showing(SEED.total - SEED.defaultPageSize + 1, SEED.total, SEED.total));
      await expect(usersTable.nextButton).toBeDisabled();
      await expect(usersTable.previousButton).toBeEnabled();
      return rows;
    });

    // A ordem esperada é derivada do que a própria tela mostrou, não de uma lista fixa no código.
    // A direção decrescente é a que prova algo: a massa inicial já vem em ordem alfabética, então
    // um teste de ordem crescente passaria mesmo com a ordenação quebrada.
    await test.step('ordenar por nome (decrescente) vale para o conjunto inteiro, não só para a página', async () => {
      const expected = [...original].sort((a, b) => b.name.localeCompare(a.name));

      await usersTable.pageButton(1).click();
      await usersTable.sortBy('Name');
      await usersTable.sortBy('Name');

      await expect(usersTable.rows.first()).toContainText(expected[0].name);
      expect(await usersTable.readAllPages()).toEqual(expected);
    });

    // Ordenar números como texto daria 9, 8, 7... antes de 15: o caso clássico de regressão.
    await test.step('ordenar por ID (decrescente) trata o valor como número', async () => {
      const expected = [...original].sort((a, b) => b.id - a.id).slice(0, SEED.defaultPageSize);

      await usersTable.pageButton(1).click();
      await usersTable.sortBy('ID');
      await usersTable.sortBy('ID');

      await expect(usersTable.rows.first()).toContainText(expected[0].email);
      expect(await usersTable.readRows()).toEqual(expected);
    });
  });
});
