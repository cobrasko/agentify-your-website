// Shared by all agents. Only the publish jobs write to GitHub, and they contain no AI.
import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

export const BOT = 'github-actions[bot]';
export const marker = (name) => `<!-- agentify-${name} -->`;

export async function api(path, body, method = body ? 'POST' : 'GET') {
  const { GITHUB_API_URL = 'https://api.github.com', GITHUB_REPOSITORY, GH_TOKEN } = process.env;
  const response = await fetch(`${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}/${path}`, {
    method,
    headers: { authorization: `Bearer ${GH_TOKEN}`, accept: 'application/vnd.github+json' },
    body: body && JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${method} ${path}: ${(await response.text()).slice(0, 200)}`);
  return response.status === 204 ? null : response.json();
}

export const owner = () => process.env.GITHUB_REPOSITORY.split('/')[0];

/** Texts by the owner and by our own agents reach an agent. What anybody else writes is left out. */
export const trusted = ({ user }) => user.login === owner() || user.login === BOT;

export const comments = async (number) => (await api(`issues/${number}/comments?per_page=100`)).filter(trusted);

/** One line, without HTML comments or mentions, so that nothing hides in it and nobody gets notified. */
export const line = (text, length = 300) => String(text ?? '').replace(/<!--|-->/g, '').replace(/@/g, '@\u200b').replace(/\s+/g, ' ').trim().slice(0, length);
export const block = (text, length = 4000) => String(text ?? '').split('\n').map((row) => line(row, 1000)).join('\n').trim().slice(0, length);

export function input(name, text) {
  mkdirSync('agent-input', { recursive: true });
  writeFileSync(`agent-input/${name}`, text);
}

export const output = (values) => appendFileSync(process.env.GITHUB_OUTPUT, Object.entries(values).map(([key, value]) => `${key}=${value}\n`).join(''));

export const result = () => JSON.parse(readFileSync('agent-output/result.json', 'utf8'));

export const git = (...args) => execFileSync('git', ['-C', 'site', ...args], { encoding: 'utf8' });

/** What only the owner changes: the agents, their checks, the rules and the tools. */
export const PROTECTED = /(^|\/)(\.github|\.claude|\.git|node_modules)\/|^scripts\/|(^|\/)(CLAUDE\.md|AGENTS\.md|package(-lock)?\.json|yarn\.lock|pnpm-lock\.yaml|\.npmrc|\.env[^/]*|\.gitmodules|\.gitattributes)$/i;

/**
 * Takes the output of `git diff --cached --raw --no-renames` and says why the change must not be handed over, or null.
 * `allowed` narrows the paths further.
 */
export function refuse(raw, allowed = () => true, most = 40) {
  const files = raw.split('\n').filter(Boolean).map((row) => {
    const [meta, path] = row.split('\t');
    return { mode: meta.split(' ')[1], path };
  });
  if (files.length > most) return `More than ${most} files changed.`;
  for (const { mode, path } of files) {
    // 000000 is a deleted file, 100644 and 100755 are ordinary ones. Links and submodules are refused.
    if (!['000000', '100644', '100755'].includes(mode)) return `${path} is not an ordinary file.`;
    if (PROTECTED.test(path) || !allowed(path)) return `The agent may not change ${path}.`;
  }
  return null;
}
