const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const files = require('./app-files.cjs');
const { transform } = require('../tests/helpers/compile.cjs');

// V8 mede exatamente o JS executado após a transformação do JSX. retainLines
// preserva a correspondência com as linhas do código-fonte.
const directory = fs.mkdtempSync(path.resolve('.coverage-'));
try {
  const sizes = new Map();
  for (const file of files) {
    const code = transform(file);
    const target = path.join(directory, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, code);
    sizes.set(file, code.split('\n').length);
  }

  const report = path.join(directory, 'report.lcov');
  const result = spawnSync(process.execPath, [
    '--test', '--experimental-test-coverage',
    '--test-coverage-include=' + path.basename(directory) + '/**/*.js',
    '--test-reporter=spec', '--test-reporter-destination=stdout',
    '--test-reporter=lcov', '--test-reporter-destination=' + report, 'tests/*.test.cjs',
  ], { stdio: 'inherit', env: { ...process.env, APP_COVERAGE_DIR: directory } });
  if (result.error) throw result.error;
  const counts = new Map();
  for (const record of fs.readFileSync(report, 'utf8').split('end_of_record')) {
    const file = record.match(/^SF:(.+)$/m)?.[1]?.trim();
    if (!file) continue;
    const key = path.relative(directory, path.resolve(file));
    counts.set(key, Number(record.match(/^LH:(\d+)/m)?.[1] || 0));
  }
  let covered = 0, total = 0;
  for (const [file, lines] of sizes) {
    const hits = counts.get(file) ?? 0;
    console.log(file + '  ' + hits + '/' + lines);
    covered += hits;
    total += lines;
  }
  console.log('Cobertura global: ' + covered + '/' + total + ' linhas (' + (100 * covered / total).toFixed(2) + '%). Mínimo: 70%.');
  process.exitCode = result.status === 0 && covered * 100 >= total * 70 ? 0 : 1;
} finally {
  fs.rmSync(directory, { recursive: true, force: true });
}
