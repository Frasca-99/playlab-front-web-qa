import type { A11yRegion } from '../support/a11y';

/**
 * Baseline de acessibilidade: as regras do axe que cada região JÁ viola hoje, cada uma ligada ao
 * defeito em que está registrada (docs/defeitos-encontrados.md).
 *
 * O teste exige igualdade exata com esta lista:
 *  - regra nova violada  → falha: é regressão;
 *  - regra que deixou de ser violada → falha também: o defeito foi corrigido e a linha deve sair daqui.
 * Assim a dívida não cresce e não fica esquecida. A comparação é por regra, não por elemento,
 * para não depender de quantas linhas a tabela está mostrando.
 */
export const REGISTRATION_FORM: A11yRegion = {
  name: 'formulário de registro',
  selector: '[data-testid="registration-card"]',
  knownViolations: {
    'color-contrast': 'BUG-10',
  },
};

export const USERS_TABLE: A11yRegion = {
  name: 'tabela de usuários',
  selector: '[data-testid="table-card"]',
  knownViolations: {
    'button-name': 'BUG-09',
    'color-contrast': 'BUG-10',
    label: 'BUG-09',
    'select-name': 'BUG-09',
  },
};

/** O mesmo contêiner serve aos dois modais; o conteúdo, e portanto a dívida, muda. */
export const NEW_USER_MODAL: A11yRegion = {
  name: 'modal de novo usuário',
  selector: '[data-testid="modal"]',
  knownViolations: {
    'color-contrast': 'BUG-10',
    'select-name': 'BUG-11',
  },
};

export const EDIT_USER_MODAL: A11yRegion = {
  name: 'modal de edição de usuário',
  selector: '[data-testid="modal"]',
  knownViolations: {
    'color-contrast': 'BUG-10',
    label: 'BUG-11',
  },
};
