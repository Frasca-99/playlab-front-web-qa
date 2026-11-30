import { expect, type Locator, type Page } from '@playwright/test';
import { ROLE_LABEL, type NewUser } from '../data/users';

/**
 * Modal usado por "Add New User" e "Edit User". O mesmo contêiner serve aos dois; muda o conteúdo.
 */
export class UserModal {
  readonly root: Locator;
  readonly title: Locator;
  readonly confirmButton: Locator;
  readonly cancelButton: Locator;
  readonly newName: Locator;
  readonly newEmail: Locator;
  readonly newRole: Locator;
  readonly editName: Locator;
  readonly editEmail: Locator;

  constructor(page: Page) {
    // O diálogo não tem nome acessível (sem aria-labelledby): o papel sozinho também casaria com
    // outro diálogo da página, por isso é combinado com o data-testid.
    this.root = page.getByRole('dialog').and(page.getByTestId('modal'));
    this.title = this.root.getByRole('heading');
    this.confirmButton = this.root.getByRole('button', { name: 'Confirm' });
    this.cancelButton = this.root.getByRole('button', { name: 'Cancel' });

    // Os rótulos "Name", "Email" e "Role" não estão associados aos campos (BUG-11):
    // getByLabel não os encontra, então os campos são localizados pelo data-testid.
    this.newName = this.root.getByTestId('new-user-name');
    this.newEmail = this.root.getByTestId('new-user-email');
    this.newRole = this.root.getByTestId('new-user-role');
    this.editName = this.root.getByTestId('edit-name-input');
    this.editEmail = this.root.getByTestId('edit-email-input');
  }

  async fillNewUser(user: NewUser): Promise<void> {
    await this.newName.fill(user.name);
    await this.newEmail.fill(user.email);
    await this.newRole.selectOption({ label: ROLE_LABEL[user.role] });
  }

  /** Confirma e espera o modal fechar, que é o sinal de que a tabela já foi redesenhada. */
  async confirm(): Promise<void> {
    await this.confirmButton.click();
    await expect(this.root).toBeHidden();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
    await expect(this.root).toBeHidden();
  }
}
