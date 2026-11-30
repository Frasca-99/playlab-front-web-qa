import type { Locator } from '@playwright/test';
import { ERROR } from '../../src/data/registration';
import { expect, test } from '../../src/fixtures';
import { knownBug, softly } from '../../src/support/known-bugs';

/** O foco está no elemento ou em algum descendente dele? */
function containsFocus(element: Locator): Promise<boolean> {
  return element.evaluate((node) => node.contains(document.activeElement));
}

/** O elemento, ou algo dentro dele, entra na ordem de tabulação? */
function isReachableByTab(element: Locator): Promise<boolean> {
  return element.evaluate(
    (node) =>
      (node as HTMLElement).tabIndex >= 0 ||
      node.querySelector('button, a[href], [tabindex]:not([tabindex="-1"])') !== null,
  );
}

/** Texto das mensagens ligadas ao campo por aria-describedby ou aria-errormessage. */
function linkedMessages(field: Locator): Promise<string> {
  return field.evaluate((node) =>
    ['aria-describedby', 'aria-errormessage']
      .flatMap((attribute) => (node.getAttribute(attribute) ?? '').split(/\s+/))
      .filter(Boolean)
      .map((id) => document.getElementById(id)?.textContent?.trim() ?? '')
      .join(' '),
  );
}

/**
 * Provas de defeito de acessibilidade que o axe não detecta: dependem de operar a tela pelo teclado.
 * As violações que o axe detecta (BUG-09, BUG-10, BUG-11) estão na baseline do teste T7.
 */
test.describe('Defeitos conhecidos: acessibilidade', { tag: '@a11y' }, () => {
  test.fail(
    'modal de usuário recebe o foco, mantém o Tab dentro dele e fecha com Esc',
    knownBug('BUG-03'),
    async ({ page, usersTable, userModal }) => {
      await usersTable.addUserButton.focus();
      await page.keyboard.press('Enter');
      await expect(userModal.root).toBeVisible();

      // Hoje o foco continua no botão "+ Add User", atrás da camada escura.
      await softly.poll(() => containsFocus(userModal.root), { message: 'o foco entra no modal ao abrir' }).toBe(true);

      await page.keyboard.press('Tab');
      await softly.poll(() => containsFocus(userModal.root), { message: 'o Tab permanece no modal' }).toBe(true);

      await page.keyboard.press('Escape');
      await softly(userModal.root, 'Esc fecha o modal').toBeHidden();
    },
  );

  test.fail(
    'ordenação pode ser acionada pelo teclado e informa a direção aplicada',
    knownBug('BUG-04'),
    async ({ usersTable }) => {
      const header = usersTable.columnHeader('Name');

      // Hoje o cabeçalho é um <th> com evento de clique: não entra na ordem de tabulação.
      await softly.poll(() => isReachableByTab(header), { message: 'o cabeçalho é alcançável pelo Tab' }).toBe(true);

      await usersTable.sortBy('Name');
      await softly(header, 'a coluna ordenada informa a direção').toHaveAttribute('aria-sort', 'ascending');
    },
  );

  test.fail(
    'erros de validação do registro ficam associados aos campos',
    knownBug('BUG-07'),
    async ({ registrationForm }) => {
      await registrationForm.submit();
      await expect(registrationForm.errorFor('fullname')).toHaveText(ERROR.fullName);

      // Hoje a mensagem é só um texto ao lado: quem usa leitor de tela foca o campo e não a ouve.
      await softly(registrationForm.fullName, 'campo com erro marcado como inválido').toHaveAttribute(
        'aria-invalid',
        'true',
      );
      await softly
        .poll(() => linkedMessages(registrationForm.fullName), { message: 'mensagem ligada ao campo "Full Name"' })
        .toContain(ERROR.fullName);
      await softly
        .poll(() => linkedMessages(registrationForm.email), { message: 'mensagem ligada ao campo "Email Address"' })
        .toContain(ERROR.email);
    },
  );
});
