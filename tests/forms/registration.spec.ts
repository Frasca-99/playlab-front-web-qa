import { expect, test } from '../../src/fixtures';
import { buildRegistration, ERROR, INVALID_EMAILS, RULES, SUCCESS_MESSAGE } from '../../src/data/registration';

test.describe('Formulário de registro', { tag: '@formulario' }, () => {
  // T4 · FRM-01, FRM-07
  test(
    'cadastro com todos os campos válidos exibe a confirmação',
    { tag: ['@smoke', '@mobile'] },
    async ({ registrationForm }) => {
      const data = buildRegistration();

      // Cada campo é localizado pelo rótulo: preencher tudo já prova a associação entre rótulo e campo.
      await registrationForm.fill(data);

      await test.step('os dados digitados ficam no formulário antes do envio', async () => {
        await expect(registrationForm.fullName).toHaveValue(data.fullName);
        await expect(registrationForm.email).toHaveValue(data.email);
        await expect(registrationForm.dateOfBirth).toHaveValue(data.dateOfBirth);
        await expect(registrationForm.country.getByRole('option', { selected: true })).toHaveText(data.country);
        await expect(registrationForm.gender(data.gender)).toBeChecked();
        await expect(registrationForm.gender('Male')).not.toBeChecked();
        await expect(registrationForm.skill('JavaScript')).toBeChecked();
        await expect(registrationForm.skill('Java')).not.toBeChecked();
        await expect(registrationForm.bioCounter).toHaveText(`${data.bio.length}/${RULES.bioMaxLength}`);
      });

      await registrationForm.submit();

      await test.step('a confirmação substitui o formulário, sem nenhuma mensagem de erro', async () => {
        await expect(registrationForm.success).toBeVisible();
        await expect(registrationForm.success).toHaveText(SUCCESS_MESSAGE);
        await expect(registrationForm.root).toBeHidden();
      });
    },
  );

  // T5 · FRM-02, FRM-03, FRM-04, FRM-06
  test(
    'envio inválido é bloqueado com a mensagem de cada campo, e a correção libera o cadastro',
    { tag: '@negativo' },
    async ({ registrationForm }) => {
      const valid = buildRegistration();

      await test.step('sem os campos obrigatórios: quatro mensagens e nenhum cadastro', async () => {
        await registrationForm.submit();

        await expect(registrationForm.errorFor('fullname')).toHaveText(ERROR.fullName);
        await expect(registrationForm.errorFor('email')).toHaveText(ERROR.email);
        await expect(registrationForm.errorFor('password')).toHaveText(ERROR.password);
        await expect(registrationForm.errorFor('terms')).toHaveText(ERROR.terms);
        await expect(registrationForm.success).toBeHidden();
        await expect(registrationForm.root).toBeVisible();
      });

      await test.step('nome só com espaços continua sendo nome em branco', async () => {
        await registrationForm.fill({ fullName: '   ' });
        await registrationForm.submit();

        await expect(registrationForm.errorFor('fullname')).toHaveText(ERROR.fullName);
      });

      // Daqui em diante só um campo fica errado por vez: as outras mensagens precisam sumir.
      await registrationForm.fill({ fullName: valid.fullName, password: valid.password, acceptTerms: true });

      for (const { value, reason } of INVALID_EMAILS) {
        await test.step(`e-mail inválido (${reason}) é o único campo apontado`, async () => {
          await registrationForm.fill({ email: value });
          await registrationForm.submit();

          await expect(registrationForm.errors).toHaveText(['', ERROR.email, '', '']);
          await expect(registrationForm.success).toBeHidden();
        });
      }

      await test.step(`senha com ${RULES.passwordMinLength - 1} caracteres é recusada (limite mínimo)`, async () => {
        await registrationForm.fill({ email: valid.email, password: 'a'.repeat(RULES.passwordMinLength - 1) });
        await registrationForm.submit();

        await expect(registrationForm.errors).toHaveText(['', '', ERROR.password, '']);
        await expect(registrationForm.success).toBeHidden();
      });

      await test.step(`senha com ${RULES.passwordMinLength} caracteres é aceita e o cadastro é concluído`, async () => {
        await registrationForm.fill({ password: 'a'.repeat(RULES.passwordMinLength) });
        await registrationForm.submit();

        await expect(registrationForm.success).toHaveText(SUCCESS_MESSAGE);
        await expect(registrationForm.root).toBeHidden();
      });
    },
  );
});
