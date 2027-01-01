// node manager.mjs collect | publish
import { existsSync, readFileSync } from 'node:fs';
import { api, block, comments, input, line, marker, output, result, trusted } from './lib.mjs';

/** More open proposals than this mean you are behind with deciding, so the agent waits. */
export const MOST_OPEN = 4;

export async function collect() {
  const all = (await api('issues?state=all&labels=proposal&per_page=50')).filter(trusted);
  const open = all.filter(({ state }) => state === 'open');
  const past = [];
  for (const issue of all) {
    const said = (await comments(issue.number)).map(({ body }) => body.slice(0, 600));
    past.push(`## ${issue.number}: ${issue.title} (${issue.state}${issue.state_reason === 'not_planned' ? ', declined' : ''})\n\n${said.join('\n\n')}`);
  }
  input('proposals.md', past.join('\n\n') || 'No proposals yet.');
  input('numbers.md', existsSync('site/numbers.md') ? readFileSync('site/numbers.md', 'utf8') : 'No numbers. There is no numbers.md in the repository. Say so, and base proposals on what you can see.');
  return { work: open.length < MOST_OPEN, most: Math.min(2, MOST_OPEN - open.length) };
}

export async function publish() {
  const { proposals = [] } = result();
  for (const { title, goal, reason, evidence, limits, done } of proposals.slice(0, 2)) {
    await api('issues', {
      title: line(title, 100),
      labels: ['proposal'],
      body: [marker('proposal'), ['Goal', goal], ['Reason', reason], ['Evidence', evidence], ['Limits', limits], ['Done when', done]]
        .map((part) => (Array.isArray(part) ? `### ${part[0]}\n\n${block(part[1])}` : part)).join('\n\n')
        + '\n\n---\nTo have it built, set the label `approved`. To decline, close the issue as "not planned".',
    });
  }
}

if (import.meta.main) {
  if (process.argv[2] === 'collect') output(await collect());
  else await publish();
}
