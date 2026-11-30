import { test as base, expect } from '@playwright/test';
import { DelayedDropdown } from '../pages/delayed-dropdown.component';
import { PlayLabPage } from '../pages/playlab.page';
import { RegistrationForm } from '../pages/registration-form.component';
import { UserModal } from '../pages/user-modal.component';
import { UsersTable } from '../pages/users-table.component';

/**
 * Estado do consentimento de cookies ao abrir a aplicação:
 *  - 'recusado': a pessoa já recusou os cookies opcionais em uma visita anterior (sem banner).
 *  - 'pendente': primeira visita, com o banner fixo no rodapé.
 */
export type CookieConsent = 'recusado' | 'pendente';

export interface Options {
  cookieConsent: CookieConsent;
}

interface Fixtures {
  /** Aplicação aberta e pronta para uso. */
  app: PlayLabPage;
  usersTable: UsersTable;
  userModal: UserModal;
  registrationForm: RegistrationForm;
  delayedDropdown: DelayedDropdown;
}

/** Terceiros que só servem para medir audiência: os testes não devem aparecer nas métricas do site. */
const ANALYTICS = /^https:\/\/([^/]+\.)?(googletagmanager|google-analytics)\.com\//;

/** Mesmo nome e mesmo formato do cookie que a aplicação grava quando a pessoa clica em "Reject All". */
function rejectedConsentCookie(url: string) {
  const value = { necessary: true, analytics: false, updated: new Date().toISOString() };
  return { name: 'playlab-consent', value: encodeURIComponent(JSON.stringify(value)), url };
}

/**
 * Fixtures do Playwright fazem a injeção de dependências: o teste declara o que precisa
 * (`usersTable`, `registrationForm`...) e recebe a aplicação já aberta, no estado inicial definido aqui.
 *
 * Não há limpeza de dados: a aplicação guarda tudo na memória da página e cada teste abre uma página
 * nova, então os testes já nascem isolados e rodam em qualquer ordem e em paralelo.
 */
export const test = base.extend<Fixtures & Options>({
  cookieConsent: ['recusado', { option: true }],

  context: async ({ context, cookieConsent, baseURL }, use) => {
    await context.route(ANALYTICS, (route) => route.abort());
    if (cookieConsent === 'recusado' && baseURL) await context.addCookies([rejectedConsentCookie(baseURL)]);
    await use(context);
  },

  page: async ({ page }, use, testInfo) => {
    // Rede de segurança: uma exceção não tratada no JavaScript da página reprova o teste,
    // mesmo que todas as asserções tenham passado. Erros de console ficam anexados como evidência.
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });

    await use(page);

    if (consoleErrors.length > 0) {
      await testInfo.attach('erros-de-console.txt', { body: consoleErrors.join('\n'), contentType: 'text/plain' });
    }
    expect(pageErrors, 'exceções de JavaScript não tratadas durante o teste').toEqual([]);
  },

  app: async ({ page }, use) => {
    const app = new PlayLabPage(page);
    await app.open();
    await use(app);
  },

  // Cada componente depende de `app`: pedir o componente no teste já garante a página aberta.
  usersTable: async ({ app }, use) => use(new UsersTable(app.page)),
  userModal: async ({ app }, use) => use(new UserModal(app.page)),
  registrationForm: async ({ app }, use) => use(new RegistrationForm(app.page)),
  delayedDropdown: async ({ app }, use) => use(new DelayedDropdown(app.page)),
});

export { expect };
