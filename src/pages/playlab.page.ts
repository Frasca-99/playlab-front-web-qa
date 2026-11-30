import { expect, type Locator, type Page } from '@playwright/test';

/** A página única do PlayLab: navegação, banner de cookies e medidas de layout. */
export class PlayLabPage {
  readonly navigation: Locator;
  readonly menuToggle: Locator;
  readonly cookieBanner: Locator;
  readonly rejectCookiesButton: Locator;

  constructor(readonly page: Page) {
    this.navigation = page.getByRole('navigation');
    this.menuToggle = this.navigation.getByRole('button', { name: 'Toggle menu' });
    // O banner é uma <div> sem papel nem nome acessível: só o data-testid o identifica.
    this.cookieBanner = page.getByTestId('cookie-banner');
    this.rejectCookiesButton = this.cookieBanner.getByRole('button', { name: 'Reject All' });
  }

  /**
   * Abre a aplicação e espera ela ficar utilizável.
   * O app.js registra todos os eventos em um único handler de DOMContentLoaded e, no meio dele,
   * desenha a tabela de usuários. A legenda sair do texto fixo do HTML ("Showing 0 entries")
   * é o sinal observável de que o handler rodou: antes disso, um clique não teria efeito.
   */
  async open(): Promise<void> {
    await this.page.goto('./');
    await expect(this.page.getByTestId('table-info'), 'a aplicação terminou de inicializar').not.toHaveText(
      'Showing 0 entries',
    );
  }

  /** Link do menu principal (em tela reduzida, só fica visível depois de abrir o menu). */
  menuLink(name: string): Locator {
    return this.navigation.getByRole('link', { name, exact: true });
  }

  /** Título de uma seção da página (nível 2). */
  sectionHeading(name: string): Locator {
    return this.page.getByRole('heading', { level: 2, name, exact: true });
  }

  /**
   * Quantos pixels o conteúdo do documento passa da largura da janela.
   * Zero significa que a página não rola na horizontal nem tem conteúdo cortado na lateral.
   */
  horizontalOverflow(): Promise<number> {
    return this.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  }
}
