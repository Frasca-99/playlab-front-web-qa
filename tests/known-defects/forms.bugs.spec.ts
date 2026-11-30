import { buildRegistration, RULES } from '../../src/data/registration';
import { expect, test } from '../../src/fixtures';
import { knownBug, quickly, softly } from '../../src/support/known-bugs';

const UPLOAD_OK = 'Uploaded successfully!';
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

test.describe('Defeitos conhecidos: formulário e upload', { tag: '@formulario' }, () => {
  test.fail(
    'cadastro com a bio acima do limite anunciado não é concluído',
    knownBug('BUG-06'),
    async ({ registrationForm }) => {
      const bio = 'a'.repeat(RULES.bioMaxLength + 1);
      await registrationForm.fill(buildRegistration({ bio }));
      // O próprio contador mostra o estouro: "201/200".
      await expect(registrationForm.bioCounter).toHaveText(`${bio.length}/${RULES.bioMaxLength}`);

      await registrationForm.submit();

      // Hoje o cadastro é aceito com o texto acima do limite.
      await quickly(registrationForm.success).toBeHidden();
    },
  );

  test.fail(
    'upload recusa arquivo fora do tipo e do tamanho anunciados',
    knownBug('BUG-08'),
    async ({ app }) => {
      const card = app.page.getByTestId('single-upload-card');
      const fileInput = card.getByTestId('single-file-input');
      const uploadButton = card.getByRole('button', { name: 'Upload' });
      const status = card.getByTestId('single-upload-status');
      // As regras que a tela anuncia: tipos aceitos no seletor de arquivo e tamanho máximo no texto.
      await expect(fileInput).toHaveAttribute('accept', 'image/*,.pdf,.doc,.docx');
      await expect(card.getByText('One file only (Max 5MB)')).toBeVisible();

      // Arquivos criados em memória: pequenos, inofensivos e nada é versionado no repositório.
      // A aplicação só lista o arquivo na tela; nenhum byte é enviado a um servidor.
      await fileInput.setInputFiles({ name: 'anotacoes.txt', mimeType: 'text/plain', buffer: Buffer.from('teste') });
      await uploadButton.click();
      await softly(status, 'arquivo .txt não está entre os tipos aceitos').not.toHaveText(UPLOAD_OK);

      await fileInput.setInputFiles({
        name: 'relatorio.pdf',
        mimeType: 'application/pdf',
        buffer: Buffer.alloc(MAX_UPLOAD_BYTES + 1),
      });
      await uploadButton.click();
      await softly(status, 'arquivo de 5 MB + 1 byte passa do limite').not.toHaveText(UPLOAD_OK);
    },
  );
});
