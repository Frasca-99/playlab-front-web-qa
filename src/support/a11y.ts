import { AxeBuilder } from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import type { BugId } from './known-bugs';

/** Critérios avaliados: WCAG 2.0 e 2.1, níveis A e AA (as regras de "boa prática" do axe ficam de fora). */
export const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/**
 * Uma região da página analisada pelo axe e a sua dívida conhecida:
 * cada regra já violada hoje aponta para o defeito em que está registrada.
 */
export interface A11yRegion {
  name: string;
  /** Seletor CSS da raiz da região (o axe recebe seletores, não localizadores). */
  selector: string;
  knownViolations: Record<string, BugId>;
}

export interface Violation {
  rule: string;
  impact: string;
  help: string;
  helpUrl: string;
  elements: string[];
}

/**
 * Espera as animações de entrada terminarem: durante o fade o contraste calculado não é o final.
 * Animações sem fim (um indicador de carregamento girando, por exemplo) são ignoradas: esperar por
 * elas travaria o teste.
 */
async function animationsFinished(region: Locator): Promise<void> {
  await region.evaluate((element) =>
    Promise.all(
      element
        .getAnimations({ subtree: true })
        .filter((animation) => Number.isFinite(animation.effect?.getComputedTiming().endTime))
        .map((animation) => animation.finished),
    ),
  );
}

/** Roda o axe só dentro da região e devolve as violações em ordem alfabética de regra. */
export async function scanRegion(page: Page, region: A11yRegion): Promise<Violation[]> {
  await animationsFinished(page.locator(region.selector));
  const results = await new AxeBuilder({ page }).include(region.selector).withTags(WCAG_TAGS).analyze();

  return results.violations
    .map((violation) => ({
      rule: violation.id,
      impact: violation.impact ?? 'não informado',
      help: violation.help,
      helpUrl: violation.helpUrl,
      elements: violation.nodes.map((node) => node.target.join(' ')),
    }))
    .sort((a, b) => a.rule.localeCompare(b.rule));
}
