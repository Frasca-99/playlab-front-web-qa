import { expect, test } from '../../src/fixtures';
import { uniqueId } from '../../src/data/unique';
import { SEED } from '../../src/data/users';
import { showing } from '../../src/pages/users-table.component';

test.describe('Usuários: busca e filtro', { tag: '@usuarios' }, () => {
  // T1 · USR-03, USR-04, USR-07
  test(
    'localiza um usuário existente com perfil e situação, e não lista ninguém para um termo inexistente',
    { tag: ['@smoke', '@negativo'] },
    async ({ usersTable }) => {
      const initialInfo = showing(1, SEED.defaultPageSize, SEED.total);
      await expect(usersTable.info).toHaveText(initialInfo);

      await test.step('busca por nome, sem diferenciar maiúsculas, traz só o usuário procurado', async () => {
        const user = SEED.inactiveViewer;

        await usersTable.searchFor(user.name.toUpperCase());

        await expect(usersTable.rows).toHaveCount(1);
        await expect(usersTable.info).toHaveText(showing(1, 1, 1));
        // A linha inteira é conferida: achar o nome certo com perfil ou situação de outro usuário
        // seria o pior tipo de erro em uma tela administrativa.
        expect(await usersTable.readRows()).toEqual([user]);
      });

      await test.step('busca por parte do e-mail traz o usuário e a situação dele', async () => {
        const user = SEED.pendingEditor;

        await usersTable.searchFor(user.email.split('@')[0]);

        await expect(usersTable.rows).toHaveCount(1);
        expect(await usersTable.readRows()).toEqual([user]);
      });

      await test.step('filtro por perfil lista apenas usuários daquele perfil', async () => {
        await usersTable.searchFor('');
        await usersTable.filterByRole('Admin');

        await expect(usersTable.info).not.toHaveText(initialInfo);
        const admins = await usersTable.readAllPages();
        expect(admins).toHaveLength(await usersTable.total());
        expect(new Set(admins.map((row) => row.role))).toEqual(new Set(['admin']));
      });

      await test.step('busca e filtro se combinam: usuário de outro perfil não aparece', async () => {
        await usersTable.searchFor(SEED.inactiveViewer.name);

        await expect(usersTable.rows).toHaveCount(0);
      });

      await test.step('termo inexistente não lista ninguém e desabilita a paginação', async () => {
        await usersTable.filterByRole('All Roles');
        await usersTable.searchFor(`inexistente-${uniqueId()}`);

        await expect(usersTable.rows).toHaveCount(0);
        await expect(usersTable.pageButtons).toHaveCount(0);
        await expect(usersTable.previousButton).toBeDisabled();
        await expect(usersTable.nextButton).toBeDisabled();
        // A legenda desse estado está incoerente ("Showing 1-0 of 0 entries"): ver BUG-01.
      });

      await test.step('limpar a busca devolve a listagem completa', async () => {
        await usersTable.searchFor('');

        await expect(usersTable.info).toHaveText(initialInfo);
        await expect(usersTable.rows).toHaveCount(SEED.defaultPageSize);
      });
    },
  );
});
