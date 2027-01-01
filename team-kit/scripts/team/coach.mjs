// node coach.mjs collect | publish
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { api, block, BOT, input, line, marker, output, result, trusted } from './lib.mjs';

/** Lines that forbid or restrict something. The coach may not touch them. */
const RULE = /\b(never|no|not|only|must|don't|cannot|nothing)\b/i;

/** Why an edit of a job description is refused, or null. The top lines, the headings, the limits and every rule stay. */
export function refuseEdit(skill, { old, new: fresh }) {
  if (!old || typeof fresh !== 'string' || skill.split(old).length !== 2) return 'The text to replace must appear exactly once.';
  const edited = skill.replace(old, () => fresh);
  const fixed = (text) => {
    const [, head = ''] = text.match(/^(---\n[\s\S]*?\n---\n)/) ?? [];
    const limits = text.split(/^## Limits$/m)[1] ?? '';
    return JSON.stringify([head, limits, text.split('\n').filter((row) => row.startsWith('#') || RULE.test(row))]);
  };
  return fixed(skill) === fixed(edited) ? null : 'The edit touches a heading, a limit or a rule. Only you change those.';
}

export async function collect() {
  const since = new Date(Date.now() - 31 * 864e5).toISOString();
  const said = (await api(`issues/comments?since=${since}&per_page=100&sort=created&direction=desc`)).filter(trusted);
  input('feedback.md', said.map(({ user, body }) => `${user.login === BOT ? 'Agent' : 'Owner'}: ${body.slice(0, 2000)}`).join('\n\n---\n\n') || 'Nothing was said.');
  const open = (await api('pulls?state=open&per_page=100')).some(({ head }) => head.ref.startsWith('coach/'));
  return { work: said.length > 0 && !open };
}

export async function publish({ DEFAULT_BRANCH }) {
  const { change, summary } = result();
  if (!change) return console.log(`No change: ${line(summary)}`);
  const agents = readdirSync('.claude/skills');
  if (!agents.includes(change.agent) || change.agent === 'skill-coach') throw new Error('No such job description.');
  const path = `.claude/skills/${change.agent}/SKILL.md`;
  const skill = readFileSync(path, 'utf8');
  const reason = refuseEdit(skill, change);
  if (reason) throw new Error(reason);
  writeFileSync(path, skill.replace(change.old, () => change.new));
  const branch = `coach/${change.agent}-${process.env.GITHUB_RUN_ID}`;
  const run = (...args) => execFileSync('git', args, { stdio: 'inherit' });
  run('checkout', '-b', branch);
  run('add', path);
  run('-c', `user.name=${BOT}`, '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com', 'commit', '-m', `Coach: ${change.agent}`);
  run('push', 'origin', branch);
  await api('pulls', { title: `Skill Coach: one change for ${change.agent}`, head: branch, base: DEFAULT_BRANCH, body: `${marker('coach')}\n${block(summary)}` });
}

if (import.meta.main) {
  if (process.argv[2] === 'collect') output(await collect());
  else await publish(process.env);
}
