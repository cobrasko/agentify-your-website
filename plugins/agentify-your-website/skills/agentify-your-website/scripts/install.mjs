// node install.mjs <folder of your website> [--agents qa,developer,growth] [--write]
// Copies the agents into a website's repository. Without --write it only says what it would do.
// It never overwrites a file and sends nothing anywhere.
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, lstatSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const kit = join(import.meta.dirname, '..', 'kit');
const args = process.argv.slice(2);
const stop = (message) => { console.error(message); process.exit(1); };

const flag = args.indexOf('--agents');
const named = flag < 0 ? ['qa', 'developer', 'growth'] : (args[flag + 1] ?? '').split(',');
const folder = args.find((arg, i) => !arg.startsWith('--') && (flag < 0 || i !== flag + 1));
if (!folder) stop('Name the folder of your website.');
for (const agent of named) if (!['qa', 'developer', 'growth'].includes(agent)) stop(`Unknown agent: ${agent}`);
// QA checks what the others build, so it always comes along.
const agents = ['qa', ...named.filter((agent) => agent !== 'qa')];

const git = (...list) => execFileSync('git', ['-C', folder, ...list], { encoding: 'utf8' }).trim();
let root;
try { root = git('rev-parse', '--show-toplevel'); } catch { stop(`${folder} is not a git repository.`); }

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]));
const files = new Map(agents.flatMap((agent) => walk(join(kit, agent)).map((from) => [relative(join(kit, agent), from), from])));

/** What is in the way at this path: nothing, the same file, or something of yours. */
function state(path, from) {
  let at = root;
  for (const part of path.split(/[\\/]/)) {
    at = join(at, part);
    let found;
    try { found = lstatSync(at); } catch { return 'new'; }
    // A link could lead anywhere, so nothing is written through one.
    if (found.isSymbolicLink()) return 'yours';
    if (at !== resolve(root, path) && !found.isDirectory()) return 'yours';
  }
  return readFileSync(at).equals(readFileSync(from)) ? 'same' : 'yours';
}

const list = [...files].sort().map(([path, from]) => ({ path, from, state: state(path, from) }));
const ignored = spawnSync('git', ['-C', root, 'check-ignore', '--', ...list.map(({ path }) => path)], { encoding: 'utf8' }).stdout.split('\n').filter(Boolean);
const yours = list.filter((file) => file.state === 'yours').map(({ path }) => path);

for (const { path, state: is } of list) console.log(`${is === 'new' ? 'add ' : is === 'same' ? 'same' : 'KEPT'}  ${path}`);
if (ignored.length) stop(`\nYour .gitignore hides these files, so they would never reach GitHub. Change it first:\n${ignored.join('\n')}`);
if (yours.length) stop(`\nYou already have your own version of ${yours.length} of these. Nothing was written. Decide per file what to keep.`);
if (!args.includes('--write')) {
  console.log('\nNothing written yet. Add --write to copy the files.');
} else {
  for (const { path, from, state: is } of list) {
    if (is !== 'new') continue;
    mkdirSync(dirname(join(root, path)), { recursive: true });
    copyFileSync(from, join(root, path));
  }
  console.log('\nCopied. Nothing is committed yet.');
}
