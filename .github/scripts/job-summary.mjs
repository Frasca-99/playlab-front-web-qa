// Gera o resumo em Markdown exibido na página da execução do GitHub Actions.
// Entrada: o relatório JSON do Playwright (caminho no 1º argumento). Saída: Markdown na saída padrão.
import { readFileSync } from 'node:fs';

const report = JSON.parse(readFileSync(process.argv[2], 'utf8'));

/** Percorre a árvore de suítes e devolve todos os testes com o caminho dos títulos. */
function collect(suite, path = []) {
  const here = suite.title && !suite.title.endsWith('.spec.ts') ? [...path, suite.title] : path;
  const own = (suite.specs ?? []).flatMap((spec) =>
    spec.tests.map((test) => ({
      title: [...here, spec.title].join(' › '),
      project: test.projectName,
      // 'expected' | 'unexpected' | 'flaky' | 'skipped'
      outcome: test.status,
      knownBug: (test.annotations ?? []).find((annotation) => annotation.type === 'bug')?.description,
      durationMs: test.results.reduce((total, result) => total + result.duration, 0),
    })),
  );
  return [...own, ...(suite.suites ?? []).flatMap((child) => collect(child, here))];
}

const tests = report.suites.flatMap((suite) => collect(suite));
const projects = [...new Set(tests.map((test) => test.project))];
const count = (list, predicate) => list.filter(predicate).length;

const passed = (test) => test.outcome === 'expected' && !test.knownBug;
const knownBug = (test) => test.outcome === 'expected' && Boolean(test.knownBug);
const failed = (test) => test.outcome === 'unexpected';
const flaky = (test) => test.outcome === 'flaky';

const lines = [];
const unexpected = tests.filter(failed);

lines.push(`## ${unexpected.length === 0 ? '✅' : '❌'} Testes Front Web do PlayLab`, '');
lines.push('| Projeto | Passaram | Defeitos conhecidos (falha esperada) | Falharam | Instáveis | Soma dos tempos |');
lines.push('|---|---:|---:|---:|---:|---:|');
for (const project of projects) {
  const ofProject = tests.filter((test) => test.project === project);
  const seconds = ofProject.reduce((total, test) => total + test.durationMs, 0) / 1000;
  lines.push(
    `| ${project} | ${count(ofProject, passed)} | ${count(ofProject, knownBug)} | ${count(ofProject, failed)} | ${count(ofProject, flaky)} | ${seconds.toFixed(1)} s |`,
  );
}
lines.push(
  `| **Total** | **${count(tests, passed)}** | **${count(tests, knownBug)}** | **${count(tests, failed)}** | **${count(tests, flaky)}** | |`,
  '',
);

if (unexpected.length > 0) {
  lines.push('### Falhas inesperadas', '');
  for (const test of unexpected) {
    // Uma prova de defeito que passa também é "inesperada": o defeito foi corrigido.
    const reason = test.knownBug ? ` (passou, mas era falha esperada: ${test.knownBug})` : '';
    lines.push(`- \`${test.project}\` ${test.title}${reason}`);
  }
  lines.push('');
}

lines.push(
  'O relatório HTML completo está no artefato `playwright-report`; trace, vídeo e captura de tela das falhas, nos artefatos `evidencias-*`.',
);

console.log(lines.join('\n'));
