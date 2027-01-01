// node developer.mjs collect | pack | publish
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { api, block, BOT, comments, git, input, line, marker, output, owner, refuse, result, trusted } from './lib.mjs';

export async function collect({ ISSUE, PULL }) {
  let number = Number(ISSUE);
  let branch = `developer/issue-${number}`;
  let pull = null;
  if (PULL) {
    pull = await api(`pulls/${Number(PULL)}`);
    const match = pull.head.ref.match(/^developer\/issue-(\d+)$/);
    if (!match || pull.head.repo?.full_name !== process.env.GITHUB_REPOSITORY) throw new Error('Correction rounds only work on branches of the Developer.');
    number = Number(match[1]);
    branch = pull.head.ref;
  }
  const issue = await api(`issues/${number}`);
  if (!trusted(issue)) throw new Error('Only tasks written by the owner or by your own agents are built.');
  if (!issue.labels.some(({ name }) => name === 'approved')) throw new Error('The task has no label "approved".');
  const said = [...(await comments(number)), ...(pull ? await comments(pull.number) : [])];
  input('task.md', [
    `# Task ${number}: ${issue.title}`, issue.body ?? '',
    pull ? `\nThis is a correction round for pull request ${pull.number}. Your earlier work is already in site/.` : '',
    '# Comments', ...said.map(({ user, body }) => `${user.login === owner() ? 'Owner' : 'Agent'}: ${body}`),
  ].join('\n\n'));
  return { number, branch, pull: pull?.number ?? '' };
}

/** Puts the change into a patch, after checking that it only touches what the agent may touch. */
export function pack() {
  git('add', '--all');
  const reason = refuse(git('-c', 'core.quotepath=off', 'diff', '--cached', '--raw', '--no-renames'));
  if (reason) throw new Error(reason);
  writeFileSync('agent-output/change.patch', git('diff', '--cached', '--binary'));
}

export async function publish({ NUMBER, BRANCH, PULL, DEFAULT_BRANCH }) {
  const { title, summary, question } = result();
  const patch = readFileSync('agent-output/change.patch', 'utf8');
  if (question?.trim()) return api(`issues/${NUMBER}/comments`, { body: `${marker('developer')}\n## Developer has a question\n\n${block(question)}\n\nAnswer below, then start the workflow again.` });
  if (!patch.trim()) return api(`issues/${NUMBER}/comments`, { body: `${marker('developer')}\n## Developer changed nothing\n\n${block(summary)}` });
  const name = line(title, 80) || `Task ${NUMBER}`;
  if (!PULL) git('checkout', '-B', BRANCH);
  git('apply', '--index', '--binary', '../agent-output/change.patch');
  // Checked again here, because this job can write and the one with the AI cannot.
  const reason = refuse(git('-c', 'core.quotepath=off', 'diff', '--cached', '--raw', '--no-renames'));
  if (reason) throw new Error(reason);
  git('-c', `user.name=${BOT}`, '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com', 'commit', '-m', name);
  git('push', '--force-with-lease', 'origin', `HEAD:${BRANCH}`);
  const number = PULL || (await api('pulls', { title: name, head: BRANCH, base: DEFAULT_BRANCH, body: `${block(summary)}\n\nTask: #${NUMBER}` })).number;
  if (PULL) await api(`issues/${PULL}/comments`, { body: `${marker('developer')}\n## Developer: another round\n\n${block(summary)}` });
  // GitHub starts no checks for work pushed by a workflow, so QA is started by hand. Without QA the work still waits for you.
  await api('actions/workflows/qa.yml/dispatches', { ref: BRANCH, inputs: { pull: String(number) } }).catch((error) => console.log(`::warning::QA was not started: ${error.message}`));
}

if (import.meta.main) {
  const command = process.argv[2];
  if (command === 'collect') output(await collect(process.env));
  else if (command === 'pack') { writeFileSync('agent-output/result.json', process.env.RESULT); pack(); }
  else await publish(process.env);
}
