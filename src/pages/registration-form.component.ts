import type { Locator, Page } from '@playwright/test';
import type { Registration } from '../data/registration';

export type ValidatedField = 'fullname' | 'email' | 'password' | 'terms';

/**
 * Formulário "Registration Form".
 * Os campos são localizados pelo rótulo, dentro do formulário: a página tem outro "Full Name"
 * (no checkout da loja), e um localizador global seria ambíguo.
 */
export class RegistrationForm {
  readonly card: Locator;
  readonly root: Locator;
  readonly fullName: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly passwordToggle: Locator;
  readonly phone: Locator;
  readonly dateOfBirth: Locator;
  readonly country: Locator;
  readonly bio: Locator;
  readonly bioCounter: Locator;
  readonly terms: Locator;
  readonly registerButton: Locator;
  readonly resetButton: Locator;
  readonly errors: Locator;
  readonly success: Locator;

  constructor(page: Page) {
    this.card = page.getByTestId('registration-card');
    // O <form> não tem nome acessível, então não é exposto com o papel "form".
    this.root = this.card.getByTestId('registration-form');

    this.fullName = this.root.getByLabel('Full Name');
    this.email = this.root.getByLabel('Email Address');
    // A expressão exige que o rótulo comece por "Password": só "Password" casaria também com
    // o botão "Toggle password visibility".
    this.password = this.root.getByLabel(/^Password/);
    this.passwordToggle = this.root.getByRole('button', { name: 'Toggle password visibility' });
    this.phone = this.root.getByLabel('Phone Number');
    this.dateOfBirth = this.root.getByLabel('Date of Birth');
    this.country = this.root.getByLabel('Country');
    this.bio = this.root.getByLabel('Bio');
    this.terms = this.root.getByRole('checkbox', { name: /^I agree to the/ });
    this.registerButton = this.root.getByRole('button', { name: 'Register' });
    this.resetButton = this.root.getByRole('button', { name: 'Reset' });

    // Contador e mensagens de erro são textos sem papel e sem vínculo com o campo (BUG-07).
    this.bioCounter = this.root.getByTestId('char-count');
    this.errors = this.root.getByTestId(/^error-/);
    this.success = this.card.getByTestId('form-success');
  }

  /** Mensagem de erro exibida abaixo de um campo validado. */
  errorFor(field: ValidatedField): Locator {
    return this.root.getByTestId(`error-${field}`);
  }

  gender(option: NonNullable<Registration['gender']>): Locator {
    return this.root.getByRole('radio', { name: option, exact: true });
  }

  /** `exact` é obrigatório: sem ele, "Java" também casaria com "JavaScript". */
  skill(option: NonNullable<Registration['skills']>[number]): Locator {
    return this.root.getByRole('checkbox', { name: option, exact: true });
  }

  /** Preenche apenas os campos informados; o que não vier fica como está. */
  async fill(data: Partial<Registration>): Promise<void> {
    if (data.fullName !== undefined) await this.fullName.fill(data.fullName);
    if (data.email !== undefined) await this.email.fill(data.email);
    if (data.password !== undefined) await this.password.fill(data.password);
    if (data.phone !== undefined) await this.phone.fill(data.phone);
    if (data.dateOfBirth !== undefined) await this.dateOfBirth.fill(data.dateOfBirth);
    if (data.country !== undefined) await this.country.selectOption({ label: data.country });
    if (data.gender !== undefined) await this.gender(data.gender).check();
    for (const skill of data.skills ?? []) await this.skill(skill).check();
    if (data.bio !== undefined) await this.bio.fill(data.bio);
    if (data.acceptTerms !== undefined) await this.terms.setChecked(data.acceptTerms);
  }

  async submit(): Promise<void> {
    await this.registerButton.click();
  }
}
