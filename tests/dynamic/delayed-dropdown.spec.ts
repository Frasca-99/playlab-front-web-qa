import { expect, test } from '../../src/fixtures';
import { CATEGORIES, LOAD_BUTTON, LOAD_TIMEOUT_MS, PLACEHOLDER } from '../../src/pages/delayed-dropdown.component';

test.describe('Dropdown com carregamento assíncrono', { tag: '@dinamico' }, () => {
  // T6 · DYN-01, DYN-02, DYN-06, DYN-07
  test(
    'fica bloqueado até a carga terminar, sinaliza o carregamento e permite selecionar uma opção',
    { tag: '@smoke' },
    async ({ delayedDropdown }) => {
      await test.step('antes da carga: seletor desabilitado e sem opções', async () => {
        await expect(delayedDropdown.select).toBeDisabled();
        await expect(delayedDropdown.options).toHaveText([PLACEHOLDER.beforeLoad]);
        await expect(delayedDropdown.loadButton).toHaveText(LOAD_BUTTON.idle);
        await expect(delayedDropdown.loadingHint).toBeHidden();
      });

      await delayedDropdown.loadButton.click();

      await test.step('durante a carga: aviso visível, botão travado e seletor ainda bloqueado', async () => {
        await expect(delayedDropdown.loadingHint).toBeVisible();
        await expect(delayedDropdown.loadButton).toHaveText(LOAD_BUTTON.loading);
        // Botão desabilitado: um segundo clique não dispara outra carga nem duplica as opções.
        await expect(delayedDropdown.loadButton).toBeDisabled();
        await expect(delayedDropdown.select).toBeDisabled();
      });

      await test.step('fim da carga: o seletor habilita com as opções carregadas, sem duplicatas', async () => {
        // A sincronização é pelo estado do componente. O limite é só o teto: a asserção
        // segue no instante em que o seletor habilita.
        await expect(delayedDropdown.select).toBeEnabled({ timeout: LOAD_TIMEOUT_MS });

        await expect(delayedDropdown.options).toHaveText([PLACEHOLDER.afterLoad, ...CATEGORIES]);
        await expect(delayedDropdown.loadingHint).toBeHidden();
        await expect(delayedDropdown.loadButton).toHaveText(LOAD_BUTTON.loaded);
        await expect(delayedDropdown.loadButton).toBeDisabled();
      });

      await test.step('selecionar uma opção carregada atualiza o seletor e o resultado', async () => {
        await delayedDropdown.select.selectOption({ label: 'Books' });

        await expect(delayedDropdown.select).toHaveValue('books');
        await expect(delayedDropdown.result).toHaveText('Selected: Books');
      });

      await test.step('voltar para a opção vazia limpa o resultado', async () => {
        await delayedDropdown.select.selectOption({ label: PLACEHOLDER.afterLoad });

        await expect(delayedDropdown.result).toBeEmpty();
      });
    },
  );
});
