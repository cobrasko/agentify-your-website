import assert from 'node:assert/strict';
import { test } from 'node:test';
import { refuseEdit } from '../scripts/team/coach.mjs';
import { allowedIn } from '../scripts/team/growth.mjs';
import { line, refuse, trusted } from '../scripts/team/lib.mjs';

const raw = (path, mode = '100644') => `:100644 ${mode} a b M\t${path}`;

test('no agent hands over a change to the agents, their checks or the tools', () => {
  for (const path of ['.github/workflows/x.yml', '.claude/skills/qa/SKILL.md', 'scripts/team/lib.mjs', 'CLAUDE.md', 'package.json', 'web/.env', '.gitattributes']) assert.ok(refuse(raw(path)), path);
  assert.equal(refuse(raw('src/scripts/menu.js')), null);
  assert.ok(refuse(raw('link', '120000')));
});

test('Growth writes text files in its folders only', () => {
  const allowed = allowedIn('content/');
  assert.equal(refuse(raw('content/a.md'), allowed), null);
  assert.ok(refuse(raw('content/a.js'), allowed));
  assert.ok(refuse(raw('index.md'), allowed));
});

test('the Skill Coach cannot touch a rule', () => {
  const skill = '---\nname: a\n---\n# A\nWrite short texts.\nNever merge.\n## Limits\nPublish nothing.\n';
  assert.equal(refuseEdit(skill, { old: 'Write short texts.', new: 'Write short and plain texts.' }), null);
  assert.ok(refuseEdit(skill, { old: 'Never merge.', new: 'Merge.' }));
  assert.ok(refuseEdit(skill, { old: 'Publish nothing.', new: 'Publish.' }));
});

test('strangers do not reach an agent, and agent text notifies nobody', () => {
  process.env.GITHUB_REPOSITORY = 'me/site';
  assert.equal(trusted({ user: { login: 'stranger' } }), false);
  assert.equal(trusted({ user: { login: 'me' } }), true);
  assert.equal(line('<!-- x --> @you\nhi'), 'x @\u200byou hi');
});
