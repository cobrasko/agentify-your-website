// Picks the model for QA's review, without AI. Sonnet reads texts and small changes, Opus reads code and large changes.
// Usage: git diff --numstat --no-renames base...head | node model.mjs
import { readFileSync } from 'node:fs';

export const SMALL = 'claude-sonnet-5-6';
export const LARGE = 'claude-opus-5-6';
/** More changed lines of code than this are no longer a small change. */
export const MOST_LINES = 40;
/** Adjust both lists to your repository. What runs with secrets, takes input from strangers or steers the agents. A mistake here is expensive, however short it is. */
const SENSITIVE = /^(\.github\/|\.claude\/|CLAUDE\.md$|scripts\/|functions\/|api\/|server\/|package(-lock)?\.json$|wrangler\.|[^/]*\.config\.)/;
/** Words for readers, and numbers a script writes. */
const TEXT = /^(content\/|src\/content\/|docs\/|README\.md$)/;

/** Takes the output of `git diff --numstat`: added lines, removed lines and path, one file per line. */
export function modelFor(numstat) {
  const files = numstat.split('\n').filter(Boolean).map((line) => line.split('\t'));
  // Without a list of changes nobody knows what this is.
  if (!files.length) return LARGE;
  if (files.some(([, , path]) => SENSITIVE.test(path))) return LARGE;
  // Pictures and other binary files have no lines, git writes "-" for them.
  const lines = files.filter(([, , path]) => !TEXT.test(path)).reduce((sum, [added, removed]) => sum + (Number(added) || 0) + (Number(removed) || 0), 0);
  return lines > MOST_LINES ? LARGE : SMALL;
}

if (import.meta.main) console.log(modelFor(readFileSync(0, 'utf8')));
