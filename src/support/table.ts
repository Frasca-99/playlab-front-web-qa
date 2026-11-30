import type { Locator } from '@playwright/test';

/** Uma linha de tabela indexada pelo texto do cabeçalho de cada coluna. */
export type TableRecord = Record<string, string>;

/**
 * Lê uma <table> como lista de registros indexados pelo TEXTO do cabeçalho, nunca pela posição.
 * Se uma coluna mudar de lugar, for inserida ou removida, quem consome continua pedindo
 * `registro.Email` e recebe o valor certo. Vale para qualquer tabela da aplicação,
 * inclusive a que embaralha as colunas a cada carregamento.
 *
 * É uma fotografia do momento: a sincronização (esperar a tabela mudar) é de quem chama.
 */
export async function readTable(table: Locator): Promise<TableRecord[]> {
  return table.evaluate((element) => {
    // Os cabeçalhos ordenáveis trazem um glifo decorativo ("Name ↕") que não faz parte do nome da coluna.
    const clean = (text: string | null) => (text ?? '').replace(/[↕↑↓]/g, '').replace(/\s+/g, ' ').trim();
    const headers = Array.from(element.querySelectorAll('thead th'), (th) => clean(th.textContent));

    return Array.from(element.querySelectorAll('tbody tr'), (tr) => {
      const record: Record<string, string> = {};
      Array.from(tr.querySelectorAll('td')).forEach((td, index) => {
        const header = headers[index];
        if (header) record[header] = clean(td.textContent);
      });
      return record;
    });
  });
}
