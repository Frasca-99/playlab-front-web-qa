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
   * Abre a aplicação e espera ela ficar utilizável. São dois sinais observáveis:
   *
   * 1. Eventos registrados. O app.js registra tudo em um único handler de DOMContentLoaded e, no meio
   *    dele, desenha a tabela de usuários. A legenda sair do texto fixo do HTML ("Showing 0 entries")
   *    mostra que o handler rodou: antes disso, um clique não teria efeito.
   * 2. Layout estável. As fontes vêm da rede e, quando chegam, o texto muda de tamanho e a página se
   *    desloca. No WebKit, uma rolagem animada iniciada antes disso termina fora do lugar (medido:
   *    9 de 30 navegações pelo menu pararam antes da seção; com as fontes carregadas, nenhuma).
   */
  async open(): Promise<void> {
    await this.page.goto('./');
    await expect(this.page.getByTestId('table-info'), 'a aplicação terminou de inicializar').not.toHaveText(
      'Showing 0 entries',
    );
    await this.page.evaluate(() => document.fonts.ready.then(() => undefined));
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
