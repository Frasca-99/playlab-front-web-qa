import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

/**
 * O lint transforma em regra automática o que o enunciado pede para evitar:
 * esperas fixas, cliques forçados, testes focados ou pulados, condicionais dentro do teste
 * e asserções que não esperam pelo estado da página.
 */
export default tseslint.config(
  { ignores: ['node_modules/', 'playwright-report/', 'test-results/', 'blob-report/'] },
  ...tseslint.configs.recommended,
  {
    files: ['tests/**/*.ts', 'src/**/*.ts'],
    ...playwright.configs['flat/recommended'],
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      'playwright/no-wait-for-timeout': 'error',
      'playwright/no-networkidle': 'error',
      'playwright/no-force-option': 'error',
      'playwright/no-focused-test': 'error',
      'playwright/no-skipped-test': 'error',
      'playwright/no-conditional-in-test': 'error',
      'playwright/no-conditional-expect': 'error',
      'playwright/no-page-pause': 'error',
      'playwright/no-element-handle': 'error',
      'playwright/no-eval': 'error',
      'playwright/prefer-web-first-assertions': 'error',
      'playwright/missing-playwright-await': 'error',
      'playwright/valid-title': ['error', { ignoreTypeOfDescribeName: true }],
      // Todo teste precisa afirmar algo. `quickly` e `softly` são o expect das provas de defeito.
      'playwright/expect-expect': [
        'error',
        { assertFunctionNames: ['expectOnlyKnownDebt'], assertFunctionPatterns: ['^quickly', '^softly'] },
      ],
    },
  },
);
