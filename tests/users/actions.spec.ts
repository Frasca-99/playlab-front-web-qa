import { expect, test } from '../../src/fixtures';
import { buildUser, SEED, STATUS_OF_NEW_USER } from '../../src/data/users';
import { showing } from '../../src/pages/users-table.component';

test.describe('Usuários: ações', { tag: '@usuarios' }, () => {
  // T3 · USR-08, INT-01
  test(
    'adiciona, edita e exclui um usuário, e a tabela reflete cada operação',
    { tag: ['@smoke', '@mobile'] },
    async ({ usersTable, userModal }) => {
      const user = buildUser({ role: 'viewer' });
      const newName = `${user.name} editada`;
      // O total é lido da tela: as asserções abaixo são relativas a ele, não a um número fixo.
      const totalBefore = await usersTable.total();

      const created = await test.step('adicionar cria o usuário com o perfil escolhido e a situação ativa', async () => {
        await usersTable.addUserButton.click();
        await expect(userModal.title).toHaveText('Add New User');
        await userModal.fillNewUser(user);
        await userModal.confirm();

        await usersTable.searchFor(user.email);
        await expect(usersTable.rows).toHaveCount(1);
        const [row] = await usersTable.readRows();
        expect(row).toMatchObject({ ...user, status: STATUS_OF_NEW_USER });
        return row;
      });

      await test.step('a listagem completa passa a ter um usuário a mais', async () => {
        await usersTable.searchFor('');

        await expect(usersTable.info).toHaveText(showing(1, SEED.defaultPageSize, totalBefore + 1));
      });

      await test.step('cancelar uma edição não altera o registro', async () => {
        await usersTable.searchFor(user.email);
        await usersTable.editButton(user.email).click();
        await expect(userModal.title).toHaveText('Edit User');
        // O modal precisa abrir com os dados da linha clicada, e não de outra.
        await expect(userModal.editName).toHaveValue(user.name);
        await expect(userModal.editEmail).toHaveValue(user.email);

        await userModal.editName.fill('Nome que não deve ser gravado');
        await userModal.cancel();

        expect(await usersTable.readRows()).toEqual([created]);
      });

      await test.step('confirmar a edição grava o novo nome e preserva os demais dados', async () => {
        await usersTable.editButton(user.email).click();
        await userModal.editName.fill(newName);
        await userModal.confirm();

        await expect(usersTable.rowByEmail(user.email)).toContainText(newName);
        expect(await usersTable.readRows()).toEqual([{ ...created, name: newName }]);
      });

      await test.step('excluir remove só aquele usuário e o total volta ao original', async () => {
        await usersTable.deleteButton(user.email).click();

        await expect(usersTable.rows).toHaveCount(0);
        await usersTable.searchFor('');
        await expect(usersTable.info).toHaveText(showing(1, SEED.defaultPageSize, totalBefore));
      });
    },
  );
});
