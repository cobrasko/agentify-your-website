// node growth.mjs collect | pack | publish
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { api, block, BOT, comments, git, input, line, marker, output, owner, refuse, result } from './lib.mjs';

export const BRANCH = 'growth/next';
/** More waiting pieces than this mean you are behind with deciding, so the agent waits. */
export const MOST_PIECES = 5;

/** The folders Growth may write in, set with the repository variable GROWTH_PATHS. Only text files. */
export const allowedIn = (paths = 'content/,docs/,src/content/') => {
  const folders = paths.split(',').map((folder) => folder.trim()).filter((folder) => folder.endsWith('/'));
  return (path) => folders.some((folder) => path.startsWith(folder)) && /\.(md|mdx|txt)$/.test(path);
};

const waiting = async () => (await api(`pulls?state=open&head=${owner()}:${BRANCH}`))[0] ?? null;

export async function collect({ TASK, GROWTH_PATHS }) {
  const pull = await waiting();
  const said = pull ? await comments(pull.number) : [];
  const pieces = said.filter(({ body }) => body.startsWith(marker('growth'))).length;
  input('brief.md', [
    TASK ? `# A single task by the owner\n\n${TASK}` : '# Your weekly piece',
    `You may write .md, .mdx and .txt files in: ${GROWTH_PATHS || 'content/,docs/,src/content/'}`,
    '# What waits and what was said', ...said.map(({ user, body }) => `${user.login === owner() ? 'Owner' : 'Agent'}: ${body}`),
  ].join('\n\n'));
  return { work: Boolean(TASK) || pieces < MOST_PIECES, pull: pull?.number ?? '', ref: pull ? BRANCH : '' };
}

export function pack({ GROWTH_PATHS }) {
  git('add', '--all');
  const reason = refuse(git('-c', 'core.quotepath=off', 'diff', '--cached', '--raw', '--no-renames'), allowedIn(GROWTH_PATHS || undefined), 10);
  if (reason) throw new Error(reason);
  writeFileSync('agent-output/change.patch', git('diff', '--cached', '--binary'));
}

export async function publish({ PULL, DEFAULT_BRANCH, GROWTH_PATHS }) {
  const { title, summary } = result();
  if (!readFileSync('agent-output/change.patch', 'utf8').trim()) return console.log(`Nothing to hand over: ${line(summary)}`);
  if (!PULL) git('checkout', '-B', BRANCH);
  git('apply', '--index', '--binary', '../agent-output/change.patch');
  const reason = refuse(git('-c', 'core.quotepath=off', 'diff', '--cached', '--raw', '--no-renames'), allowedIn(GROWTH_PATHS || undefined), 10);
  if (reason) throw new Error(reason);
  const name = line(title, 80) || 'Weekly piece';
  git('-c', `user.name=${BOT}`, '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com', 'commit', '-m', name);
  // An old branch of an earlier, closed pull request is overwritten.
  git('push', PULL ? '--force-with-lease' : '--force', 'origin', `HEAD:${BRANCH}`);
  const number = PULL || (await api('pulls', { title: 'Growth: pieces that wait for you', head: BRANCH, base: DEFAULT_BRANCH, body: 'Merge to publish everything, close to decline.' })).number;
  await api(`issues/${number}/comments`, { body: `${marker('growth')}\n## ${name}\n\n${block(summary)}` });
  await api('actions/workflows/qa.yml/dispatches', { ref: BRANCH, inputs: { pull: String(number) } }).catch((error) => console.log(`::warning::QA was not started: ${error.message}`));
}

if (import.meta.main) {
  const command = process.argv[2];
  if (command === 'collect') output(await collect(process.env));
  else if (command === 'pack') { writeFileSync('agent-output/result.json', process.env.RESULT); pack(process.env); }
  else await publish(process.env);
}
