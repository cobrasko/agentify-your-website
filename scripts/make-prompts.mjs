// Makes the copyable prompts from the skills, so both say the same. Run: node scripts/make-prompts.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const skills = join(root, 'plugins/agentify-your-website/skills');
const file = (path) => readFileSync(join(skills, path), 'utf8');
const body = (name) => file(`${name}/SKILL.md`).replace(/^---\n[\s\S]*?\n---\n\n/, '');
const swap = (text, from, to) => {
  if (!(typeof from === 'string' ? text.includes(from) : from.test(text))) throw new Error(`not found: ${from}`);
  return text.replace(from, to);
};
const head = 'Copy everything below into Claude. No plugin needed.\n\n';

export function prompts() {
  let check = body('readiness-check');
  check = swap(check, /2\. Run .*\n/, '2. Open the home page, /robots.txt, the sitemap and up to seven pages from the menu. If you cannot open pages, say so first and ask for the text.\n');
  check = swap(check, 'in the current folder', 'as one text');
  check = swap(check, 'the skill `readiness-fix` for a finding, `readiness-decide` for the recommendation', 'the prompt "fix" for a finding, "decide" for the recommendation');
  check = swap(check, 'are in [rules.md](rules.md)', 'follow below');
  let fix = body('readiness-fix');
  fix = swap(fix, 'Read `readiness-report.md` if it exists, else ask', 'Ask for the report of the check, else ask');
  fix = swap(fix, 'with the skill `readiness-check`', 'with the check prompt');
  let decide = body('readiness-decide');
  decide = swap(decide, 'Read `readiness-report.md` if it exists, else run the skill `readiness-check` first or ask', 'Ask for the report of the check, else ask');
  decide = swap(decide, 'the skill `agentify-your-website`', 'the prompt "agentify"');
  decide = swap(decide, 'the skill `build-website`', 'the prompt "build"');
  decide = swap(decide, 'from [tools.md](tools.md)', 'from the list below');
  let build = body('build-website');
  build = swap(build, 'Go on with the skill `readiness-check`.', 'Go on with the prompt "check".');
  build = swap(build, 'Use `readiness-check` and `readiness-fix`.', 'Use the prompts "check" and "fix".');
  build = swap(build, 'Then run `readiness-check`.', 'Then use the prompt "check".');
  build = swap(build, 'Offer the skill `agentify-your-website`.', 'Offer the prompt "agentify".');
  build = swap(build, 'are in [tools.md](tools.md)', 'follow below');
  return {
    'build.md': `${head}${build}\n${file('build-website/tools.md')}`,
    'check.md': `${head}${check}\n${file('readiness-check/rules.md')}`,
    'fix.md': head + fix,
    'decide.md': `${head}${decide}\n${file('readiness-decide/tools.md')}`,
    'agentify.md': `${head}# Agentify your website\n\nSet up the agents of https://github.com/cobrasko/agentify-your-website in my website's repository. Read its docs/setup-qa.md and docs/setup-team.md first. Start with QA alone, work on a new branch and open a pull request, never merge. Never ask me to type a key into this chat. Tell me each setting I have to make myself, one at a time, and what you saw run and what you did not.\n`,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [name, text] of Object.entries(prompts())) writeFileSync(join(root, 'prompts', name), text);
}
