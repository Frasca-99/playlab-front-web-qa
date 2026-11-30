import type { Page, TestInfo } from '@playwright/test';
import { REGISTRATION_FORM, USER_MODAL, USERS_TABLE } from '../../src/data/a11y-baseline';
import { expect, test } from '../../src/fixtures';
import { scanRegion, type A11yRegion } from '../../src/support/a11y';

/**
 * Analisa a região com o axe, anexa o resultado ao relatório e exige que as regras violadas sejam
 * exatamente as da baseline documentada.
 */
async function expectOnlyKnownDebt(page: Page, region: A11yRegion, testInfo: TestInfo): Promise<void> {
  const violations = await scanRegion(page, region);
  await testInfo.attach(`axe - ${region.name}.json`, {
    body: JSON.stringify(violations, null, 2),
    contentType: 'application/json',
  });

  expect(
    violations.map((violation) => violation.rule),
    `regras WCAG violadas em "${region.name}" devem ser só as da baseline (src/data/a11y-baseline.ts)`,
  ).toEqual(Object.keys(region.knownViolations).sort());
}

test.describe('Acessibilidade', { tag: '@a11y' }, () => {
  // T7 · A11Y-01, A11Y-02, A11Y-06
  test(
    'formulário, tabela e modal: controles com nome acessível e nenhuma violação WCAG além da dívida documentada',
    async ({ page, registrationForm, usersTable, userModal }, testInfo) => {
      await test.step('cada controle do formulário de registro expõe papel e nome acessível', async () => {
        // A árvore de acessibilidade é o que um leitor de tela anuncia. O snapshot lista os controles
        // na ordem de leitura; textos soltos entre eles são ignorados pela comparação.
        await expect(registrationForm.root).toMatchAriaSnapshot(`
          - textbox "Full Name *"
          - textbox "Email Address *"
          - textbox "Password *"
          - button "Toggle password visibility"
          - textbox "Phone Number"
          - textbox "Date of Birth"
          - combobox "Country"
          - radio "Male"
          - radio "Female"
          - radio "Other"
          - checkbox "JavaScript"
          - checkbox "Python"
          - checkbox "Java"
          - checkbox "C#"
          - textbox "Bio"
          - checkbox "I agree to the Terms & Conditions"
          - link "Terms & Conditions"
          - button "Register"
          - button "Reset"
        `);
      });

      await test.step('axe no formulário de registro', async () => {
        await expectOnlyKnownDebt(page, REGISTRATION_FORM, testInfo);
      });

      await test.step('axe na tabela de usuários', async () => {
        await expectOnlyKnownDebt(page, USERS_TABLE, testInfo);
      });

      await test.step('axe no modal de novo usuário, aberto', async () => {
        await usersTable.addUserButton.click();
        await expect(userModal.root).toBeVisible();

        await expectOnlyKnownDebt(page, USER_MODAL, testInfo);
      });
    },
  );
});
