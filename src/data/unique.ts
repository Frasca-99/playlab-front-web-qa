import { randomBytes } from 'node:crypto';

/**
 * Sufixo curto e único por chamada (ex.: "3fa9c21b").
 * Dá a cada teste dados próprios, que não colidem com a massa inicial da aplicação
 * e são fáceis de achar no trace e no relatório.
 */
export function uniqueId(): string {
  return randomBytes(4).toString('hex');
}
