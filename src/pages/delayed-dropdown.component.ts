import type { Locator, Page } from '@playwright/test';

/** Textos do único botão do cartão: o nome acessível acompanha o estado da carga. */
export const LOAD_BUTTON = {
  idle: 'Load Options',
  loading: 'Loading...',
  loaded: 'Options Loaded',
} as const;

export const PLACEHOLDER = {
  beforeLoad: 'Click button to load...',
  afterLoad: 'Select a category...',
} as const;

/** Categorias que a carga simulada devolve, na ordem em que aparecem. */
export const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Sports & Outdoors', 'Home & Garden'] as const;

/**
 * Tempo máximo aceito para a carga. A aplicação simula uma chamada de 2 s; o limite dá folga para
 * máquinas lentas sem virar espera fixa: a asserção retorna no instante em que o estado muda.
 */
export const LOAD_TIMEOUT_MS = 8_000;

/** Cartão "Delayed Dropdown": as opções só existem depois de uma carga assíncrona. */
export class DelayedDropdown {
  readonly root: Locator;
  readonly loadButton: Locator;
  readonly select: Locator;
  readonly options: Locator;
  readonly loadingHint: Locator;
  readonly result: Locator;

  constructor(page: Page) {
    this.root = page.getByTestId('delayed-dropdown-card');
    // O nome do botão muda a cada estado: localizá-lo pelo nome faria o localizador "perder" o
    // elemento no meio do teste. O data-testid é fixo e o texto é conferido como estado.
    this.loadButton = this.root.getByTestId('load-delayed-dropdown-btn');
    this.select = this.root.getByLabel('Select Category');
    this.options = this.select.getByRole('option');
    this.loadingHint = this.root.getByText('Loading options...');
    this.result = this.root.getByTestId('delayed-dropdown-result');
  }
}
