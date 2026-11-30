import { expect, type Locator, type Page } from '@playwright/test';
import type { UserRow } from '../data/users';
import { readTable } from '../support/table';

export type SortableColumn = 'ID' | 'Name' | 'Email' | 'Status';
export type RoleFilter = 'All Roles' | 'Admin' | 'Editor' | 'Viewer';

/** Legenda de paginação exibida pela tabela, ex.: "Showing 6-10 of 15 entries". */
export function showing(first: number, last: number, total: number): string {
  return `Showing ${first}-${last} of ${total} entries`;
}

/** Limite de segurança ao percorrer páginas: evita laço infinito se o botão "próxima" nunca desabilitar. */
const MAX_PAGES = 50;

/**
 * Cartão "User Management": tabela, busca, filtros e paginação.
 * Todo localizador parte do cartão, porque a página tem outras tabelas e outros campos de busca.
 */
export class UsersTable {
  readonly root: Locator;
  readonly table: Locator;
  readonly columnHeaders: Locator;
  readonly rows: Locator;
  readonly search: Locator;
  readonly roleFilter: Locator;
  readonly pageSize: Locator;
  readonly addUserButton: Locator;
  readonly selectAll: Locator;
  readonly info: Locator;
  readonly pagination: Locator;
  readonly pageButtons: Locator;
  readonly previousButton: Locator;
  readonly nextButton: Locator;

  constructor(private readonly page: Page) {
    this.root = page.getByTestId('table-card');
    this.table = this.root.getByRole('table');
    this.columnHeaders = this.table.getByRole('columnheader');
    this.rows = this.root.getByTestId('table-body').getByRole('row');
    this.search = this.root.getByPlaceholder('Search users...');
    this.addUserButton = this.root.getByRole('button', { name: 'Add User' });
    this.info = this.root.getByTestId('table-info');
    this.pagination = this.root.getByTestId('pagination');

    // Os controles abaixo não têm nome acessível (BUG-09): getByRole e getByLabel não os distinguem,
    // então o data-testid é o único contrato estável.
    this.roleFilter = this.root.getByTestId('table-filter');
    this.pageSize = this.root.getByTestId('rows-per-page');
    this.selectAll = this.root.getByTestId('select-all');
    this.previousButton = this.pagination.getByTestId('page-prev');
    this.nextButton = this.pagination.getByTestId('page-next');
    // Os botões numerados têm nome ("1", "2"...); as setas, não.
    this.pageButtons = this.pagination.getByRole('button', { name: /^\d+$/ });
  }

  columnHeader(column: SortableColumn): Locator {
    return this.table.getByRole('columnheader', { name: new RegExp(`^${column}\\b`) });
  }

  /** Linha identificada pelo e-mail, o único dado que distingue um usuário de outro para quem olha a tela. */
  rowByEmail(email: string): Locator {
    return this.rows.filter({ has: this.page.getByRole('cell', { name: email, exact: true }) });
  }

  editButton(email: string): Locator {
    return this.rowByEmail(email).getByRole('button', { name: 'Edit' });
  }

  deleteButton(email: string): Locator {
    return this.rowByEmail(email).getByRole('button', { name: 'Delete' });
  }

  async searchFor(term: string): Promise<void> {
    await this.search.fill(term);
  }

  async filterByRole(role: RoleFilter): Promise<void> {
    await this.roleFilter.selectOption({ label: role });
  }

  /** Um clique ordena de forma crescente; o segundo clique na mesma coluna inverte. */
  async sortBy(column: SortableColumn): Promise<void> {
    await this.columnHeader(column).click();
  }

  /** Linhas visíveis como objetos. As colunas são achadas pelo texto do cabeçalho, não pela posição. */
  async readRows(): Promise<UserRow[]> {
    const records = await readTable(this.table);
    return records.map((record) => ({
      id: Number(record.ID),
      name: record.Name,
      email: record.Email,
      role: record.Role,
      status: record.Status,
    }));
  }

  /** Total de registros informado na legenda ("... of N entries"), já considerando busca e filtro. */
  async total(): Promise<number> {
    const text = await this.info.innerText();
    const match = /of (\d+) entries/.exec(text);
    if (!match) throw new Error(`Legenda da tabela em formato inesperado: "${text}"`);
    return Number(match[1]);
  }

  /** Vai direto para uma página pelo botão numerado. */
  async goToPage(pageNumber: number): Promise<void> {
    await this.pagination.getByRole('button', { name: String(pageNumber), exact: true }).click();
  }

  /** Vai para a próxima página e só retorna quando a legenda refletir a mudança. */
  async goToNextPage(): Promise<void> {
    const previousRange = await this.info.innerText();
    await this.nextButton.click();
    await expect(this.info).not.toHaveText(previousRange);
  }

  /** Lê da página atual até a última, na ordem em que a tela apresenta. */
  async readAllPages(): Promise<UserRow[]> {
    const all = await this.readRows();
    for (let visited = 1; await this.nextButton.isEnabled(); visited++) {
      if (visited >= MAX_PAGES) throw new Error(`A paginação não terminou em ${MAX_PAGES} páginas`);
      await this.goToNextPage();
      all.push(...(await this.readRows()));
    }
    return all;
  }
}
