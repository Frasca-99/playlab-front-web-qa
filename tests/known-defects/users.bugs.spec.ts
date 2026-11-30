import { expect, test } from '../../src/fixtures';
import { uniqueId } from '../../src/data/unique';
import { buildUser } from '../../src/data/users';
import { knownBug, quickly, softly } from '../../src/support/known-bugs';

/**
 * Provas de defeito da tabela de usuários. Cada teste afirma o comportamento correto e hoje falha
 * de forma esperada (ver src/support/known-bugs.ts e docs/defeitos-encontrados.md).
 */
test.describe('Defeitos conhecidos: usuários', { tag: '@usuarios' }, () => {
  test.fail(
    'busca sem resultado não anuncia um intervalo impossível de registros',
    knownBug('BUG-01'),
    async ({ usersTable }) => {
      await usersTable.searchFor(`inexistente-${uniqueId()}`);
      await expect(usersTable.rows).toHaveCount(0);

      // Hoje a legenda diz "Showing 1-0 of 0 entries": começa no registro 1 de uma lista vazia.
      await quickly(usersTable.info).not.toHaveText(/\b1-0\b/);
    },
  );

  test.fail(
    'editar um usuário com aspas duplas no nome abre o modal com o nome completo',
    knownBug('BUG-02'),
    async ({ usersTable, userModal }) => {
      const user = buildUser({ name: `Ana "Nina" Souza ${uniqueId()}` });
      await usersTable.addUserButton.click();
      await userModal.fillNewUser(user);
      await userModal.confirm();
      await usersTable.searchFor(user.email);
      // A tabela mostra o nome inteiro: o dado foi gravado certo, o problema está na edição.
      await expect(usersTable.rowByEmail(user.email)).toContainText(user.name);

      await usersTable.editButton(user.email).click();

      // Hoje o campo abre com `Ana ` e, se a pessoa confirmar, o nome é gravado truncado.
      await quickly(userModal.editName).toHaveValue(user.name);
    },
  );

  test.fail(
    'modal não grava um usuário com e-mail inválido',
    knownBug('BUG-05'),
    async ({ usersTable, userModal }) => {
      const user = buildUser({ email: `email-sem-arroba-${uniqueId()}` });
      await usersTable.addUserButton.click();
      await userModal.fillNewUser(user);

      await userModal.confirmButton.click();

      // O formulário de registro da mesma aplicação recusa esse e-mail; o modal o aceita.
      await softly(userModal.root, 'o modal continua aberto para a correção').toBeVisible();
      await usersTable.searchFor(user.email);
      await softly(usersTable.rows, 'nenhum usuário é criado com o e-mail inválido').toHaveCount(0);
    },
  );
});
