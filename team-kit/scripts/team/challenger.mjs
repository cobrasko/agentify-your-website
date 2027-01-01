// node challenger.mjs collect | publish
import { api, block, comments, input, line, marker, output, result, trusted } from './lib.mjs';

const RECOMMENDATIONS = { build: 'Build it', smaller: 'Build a smaller version', leave: 'Leave it' };

export async function collect() {
  const open = (await api('issues?state=open&labels=proposal&per_page=20')).filter(trusted);
  const waiting = [];
  for (const issue of open) {
    if (!(await comments(issue.number)).some(({ body }) => body.startsWith(marker('challenger')))) waiting.push(issue);
  }
  input('proposals.md', waiting.map(({ number, title, body }) => `## ${number}: ${title}\n\n${body ?? ''}`).join('\n\n'));
  return { work: waiting.length > 0, numbers: waiting.map(({ number }) => number).join(',') };
}

export async function publish({ NUMBERS }) {
  const asked = new Set(NUMBERS.split(',').map(Number));
  for (const { number, recommendation, verdict, objections = [], smaller } of result().reviews ?? []) {
    // Only the proposals it was asked about, and each once.
    if (!asked.delete(number) || !RECOMMENDATIONS[recommendation]) continue;
    await api(`issues/${number}/comments`, {
      body: [marker('challenger'), `## Challenger: ${RECOMMENDATIONS[recommendation]}`, block(verdict),
        objections.slice(0, 3).map((objection) => `- ${line(objection, 600)}`).join('\n'),
        recommendation === 'smaller' && smaller ? `### Smaller version\n\n${block(smaller)}` : '',
      ].filter(Boolean).join('\n\n'),
    });
  }
}

if (import.meta.main) {
  if (process.argv[2] === 'collect') output(await collect());
  else await publish(process.env);
}
