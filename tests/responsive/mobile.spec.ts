import { expect, test } from '../../src/fixtures';
import { buildUser, SEED } from '../../src/data/users';

// Primeira visita: o banner de cookies fixo no rodapé é o pior caso para uma tela pequena.
test.use({ cookieConsent: 'pendente' });

/**
 * Este arquivo só roda nos projetos mobile (ver playwright.config.ts) e usa toque (`tap`) no lugar de
 * clique. As jornadas de dados em mobile são os testes T3 e T4, executados aqui sem alteração;
 * este teste cobre o que só existe em tela reduzida.
 */
test.describe('Tela reduzida', { tag: ['@responsivo', '@mobile'] }, () => {
  // T8 · RSP-03, RSP-04, RSP-05
  test(
    'menu, tabela e modal continuam alcançáveis por toque, sem rolagem horizontal da página',
    async ({ app, usersTable, userModal, page }) => {
      const viewportWidth = page.viewportSize()!.width;

      await test.step('primeira visita: banner de cookies na tela e página sem rolagem horizontal', async () => {
        await expect(app.cookieBanner).toBeInViewport({ ratio: 1 });
        await expect.poll(() => app.horizontalOverflow()).toBe(0);
      });

      await test.step('o menu recolhido abre pelo botão e leva à seção de tabelas', async () => {
        await expect(app.menuLink('Tables')).toBeHidden();

        await app.menuToggle.tap();
        await expect(app.menuLink('Tables')).toBeVisible();
        await app.menuLink('Tables').tap();

        // A rolagem até a seção é animada: a asserção espera o título entrar na tela.
        await expect(app.sectionHeading('Data Tables')).toBeInViewport();
        await expect(app.menuLink('Tables')).toBeHidden();
      });

      await test.step('busca e "Add User" cabem inteiros na largura da tela', async () => {
        await usersTable.search.scrollIntoViewIfNeeded();
        await expect(usersTable.search).toBeInViewport({ ratio: 1 });
        await usersTable.addUserButton.scrollIntoViewIfNeeded();
        await expect(usersTable.addUserButton).toBeInViewport({ ratio: 1 });
      });

      await test.step('a tabela é mais larga que a tela, mas rola no próprio contêiner', async () => {
        const editButton = usersTable.editButton(SEED.inactiveViewer.email);
        const table = await usersTable.table.boundingBox();
        expect(table!.width, 'largura da tabela em relação à tela').toBeGreaterThan(viewportWidth);

        // A coluna de ações é a última: só aparece depois de rolar a tabela para o lado.
        await editButton.scrollIntoViewIfNeeded();

        await expect(editButton).toBeInViewport({ ratio: 1 });
        await expect.poll(() => app.horizontalOverflow(), 'a página não ganhou rolagem horizontal').toBe(0);
      });

      await test.step('o modal cabe na tela e pode ser confirmado com o banner presente', async () => {
        const user = buildUser();

        await usersTable.addUserButton.tap();
        await expect(userModal.root).toBeInViewport({ ratio: 1 });
        await userModal.fillNewUser(user);
        // O toque só acontece se o botão estiver visível e não coberto por outro elemento (o banner).
        await userModal.confirmButton.tap();

        await expect(userModal.root).toBeHidden();
        await usersTable.searchFor(user.email);
        await expect(usersTable.rows).toHaveCount(1);
      });

      await test.step('recusar os cookies fecha o banner e grava o consentimento sem analytics', async () => {
        await app.rejectCookiesButton.tap();

        await expect(app.cookieBanner).toBeHidden();
        const cookies = await page.context().cookies();
        const consent = cookies.find((cookie) => cookie.name === 'playlab-consent');
        expect(JSON.parse(decodeURIComponent(consent!.value))).toMatchObject({ necessary: true, analytics: false });
      });
    },
  );
});
