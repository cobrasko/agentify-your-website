// Turns the measured results and the agent's review into one pull request comment.
// The agent only returns data. This script writes the comment and has the last word on the verdict.
// Usage: node comment.mjs <report.json> <private-terms.json> <comment.md> [<previous-comment.md>], with the review as JSON in REVIEW
// EXECUTION_LOG is the file with everything the agent did. Only its token counts are used here.
import { readFileSync, writeFileSync } from 'node:fs';

export const MARKER = '<!-- agentify-qa -->';
const VERDICTS = { ready: 'Ready', ready_with_notes: 'Ready with notes', do_not_merge: 'Do not merge' };
const RESULTS = { ok: '✅', issue: '❌', not_checked: '➖' };

/** What one run of the agent used, or null if it never got to work. The dollar value is Claude Code's own estimate at API prices. */
export function readUsage(messages, run) {
  const result = messages?.findLast(({ type, total_cost_usd: cost }) => type === 'result' && cost > 0);
  if (!result) return null;
  const tokens = Object.values(result.modelUsage ?? {})
    .reduce((sum, model) => sum + model.inputTokens + model.outputTokens + model.cacheReadInputTokens + model.cacheCreationInputTokens, 0);
  return { run, tokens, cost: result.total_cost_usd };
}

/** The runs noted in an earlier comment. Only the second line counts, because the text below it comes from the agent. */
export function usageIn(comment) {
  const note = comment?.split('\n')[1]?.match(/^<!-- agentify-usage (\[.*\]) -->\r?$/);
  return note ? JSON.parse(note[1]) : [];
}

export function describeUsage(usage, agent = 'QA') {
  const sum = (key) => usage.reduce((total, run) => total + run[key], 0);
  const cost = sum('cost').toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${agent} has used ${sum('tokens').toLocaleString('en')} tokens on this pull request in ${usage.length} ${usage.length === 1 ? 'run' : 'runs'}, about $${cost} at API prices. A subscription is not billed by token.`;
}

export function writeComment({ review, report, terms, commit = '', cause = '', model = '', usage = [] }) {
  const failed = report ? report.checks.filter(({ ok }) => !ok) : null;
  const blocked = !review || !failed || failed.length > 0 || terms?.hits.length > 0
    || review.findings.some(({ severity }) => severity === 'blocker');
  let verdict = blocked ? 'do_not_merge' : review.verdict;
  if (verdict === 'ready' && review.findings.length) verdict = 'ready_with_notes';

  // A run that broke off, for example at the usage limit, found nothing. It still gives no green light.
  const unread = !review && failed?.length === 0 && !terms?.hits.length;
  const lines = [MARKER, ...(usage.length ? [`<!-- agentify-usage ${JSON.stringify(usage)} -->`] : []), `## QA: ${unread ? 'Not checked yet' : VERDICTS[verdict]}`, ''];
  if (review) lines.push(review.summary, '');
  else lines.push('The agent could not review this pull request. Only the automatic checks are listed below.', '', cause ? `Error message: \`${cause.replaceAll('`', "'").trim()}\`` : 'The log of the run says why.', '');
  if (!failed) lines.push('**The automatic checks returned nothing.** So there is no green light.', '');

  if (terms?.hits.length) lines.push('### Private words found', '', ...terms.hits.map((place) => `- \`${place}\` contains a word from your private list.`), '');
  if (review?.findings.length) {
    lines.push('### Findings', '');
    for (const { severity, where, impact, suggestion } of review.findings) {
      lines.push(`- **${severity === 'blocker' ? 'Blocker' : 'Note'}: ${where}**`, `  Impact: ${impact}`, `  Suggestion: ${suggestion}`);
    }
    lines.push('');
  }
  if (review) lines.push('### Point by point', '', ...review.points.map(({ name, result, note }) => `- ${RESULTS[result]} **${name}:** ${note}`), '');
  if (report) {
    lines.push('<details><summary>Automatic checks</summary>', '');
    for (const { name, ok, details } of report.checks) {
      lines.push(`${ok ? '✅' : '❌'} ${name}`, '');
      if (details.length) lines.push('```text', ...details.slice(0, 40).map((detail) => detail.replaceAll('```', "'''")), '```', '');
    }
    lines.push('</details>', '');
  }
  if (!terms?.checked) lines.push('No list of private words is set up, so nothing was checked for them.', '');
  if (usage.length) lines.push(describeUsage(usage), '');
  // "claude-sonnet-5-6" reads as "Sonnet 5.6".
  const name = model.match(/^claude-(\w)(\w*)-(\d+)-(\d+)$/);
  if (name) lines.push(`Reviewed with ${name[1].toUpperCase()}${name[2]} ${name[3]}.${name[4]}.`, '');
  lines.push(`_Reviewed commit: ${commit.slice(0, 7)}. ✅ fine, ❌ finding, ➖ not checked._`);
  return { verdict, text: lines.join('\n') };
}

if (import.meta.main) {
  const [reportFile, termsFile, output, previousFile] = process.argv.slice(2);
  const read = (load) => { try { return load(); } catch { return null; } };
  // Every check rewrites the comment, so the earlier runs are carried over.
  const usage = read(() => usageIn(readFileSync(previousFile, 'utf8'))) ?? [];
  const current = read(() => readUsage(JSON.parse(readFileSync(process.env.EXECUTION_LOG, 'utf8')), process.env.RUN));
  const { verdict, text } = writeComment({
    review: read(() => JSON.parse(process.env.REVIEW)),
    report: read(() => JSON.parse(readFileSync(reportFile, 'utf8'))),
    terms: read(() => JSON.parse(readFileSync(termsFile, 'utf8'))),
    commit: process.env.COMMIT,
    cause: process.env.CAUSE,
    model: process.env.MODEL,
    usage: current ? [...usage, current] : usage,
  });
  writeFileSync(output, text);
  console.log(verdict);
}
