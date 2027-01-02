// The plugin carries copies of the agents. This fails when a copy is no longer the original.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test } from 'node:test';

const kit = 'plugins/agentify-your-website/skills/agentify-your-website/kit';
const walk = (dir) => readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? walk(join(dir, name)) : [join(dir, name)]));

test('the copies in the plugin match the originals', () => {
  for (const [agent, origin] of [['qa', 'qa'], ['developer', 'team-kit'], ['growth', 'team-kit']]) {
    for (const copy of walk(join(kit, agent))) assert.equal(readFileSync(copy, 'utf8'), readFileSync(join(origin, relative(join(kit, agent), copy)), 'utf8'), copy);
  }
});
