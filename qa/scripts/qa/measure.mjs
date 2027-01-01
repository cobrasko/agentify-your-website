// Runs what your project already has: install, build and tests. The QA agent reads the results.
// This job has no secrets, because it runs the code of the pull request.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

export function commandsFor(packageJson, hasLock) {
  if (!packageJson) return [];
  const { scripts = {} } = JSON.parse(packageJson);
  return [
    ['Install', hasLock ? ['ci'] : ['install']],
    ...(scripts.build ? [['Build', ['run', 'build']]] : []),
    ...(scripts.test ? [['Tests', ['test']]] : []),
  ];
}

if (import.meta.main) {
  const checks = [];
  const packageJson = existsSync('package.json') ? readFileSync('package.json', 'utf8') : null;
  for (const [name, args] of commandsFor(packageJson, existsSync('package-lock.json'))) {
    const run = spawnSync('npm', args, { encoding: 'utf8', maxBuffer: 50e6 });
    const ok = run.status === 0;
    checks.push({ name, ok, details: ok ? [] : `${run.stdout}${run.stderr}`.trim().split('\n').slice(-40) });
    if (!ok && name === 'Install') break;
  }
  mkdirSync('qa-report', { recursive: true });
  writeFileSync('qa-report/report.json', JSON.stringify({ checks }, null, 2));
}
