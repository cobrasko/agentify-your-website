import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { prompts } from '../scripts/make-prompts.mjs';

const script = 'plugins/agentify-your-website/skills/readiness-check/scripts/check.mjs';

async function check(routes) {
  const server = createServer((req, res) => {
    const route = routes[req.url];
    res.writeHead(route ? 200 : 404, { 'content-type': req.url.endsWith('.txt') ? 'text/plain' : 'text/html' });
    res.end(route ?? 'no');
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  try {
    const env = { ...process.env, NODE_USE_ENV_PROXY: '' };
    const { stdout } = await promisify(execFile)('node', [script, `http://127.0.0.1:${server.address().port}`], { env });
    return Object.fromEntries(JSON.parse(stdout).findings.map((f) => [f.rule, f]));
  } finally {
    server.close();
  }
}

const words = 'word '.repeat(40);
const page = (head, body) => `<!doctype html><html><head>${head}</head><body>${body}<p>${words}</p></body></html>`;

test('a sound page passes', async () => {
  const found = await check({
    '/': page('<title>Bakery in Kiel</title><meta name="description" content="Bread">', '<h1>Bread</h1><img src="a" alt=""><label>Mail <input></label><label for="n">Name</label><input id="n">'),
    '/robots.txt': 'User-agent: GPTBot\nDisallow: /\n\nUser-agent: *\nDisallow: /admin\n',
    '/sitemap.xml': '<urlset></urlset>',
  });
  for (const rule of ['F2', 'F3', 'F4', 'U1', 'U2', 'U4', 'A2', 'A3']) assert.equal(found[rule].result, 'passed', `${rule}: ${found[rule].seen}`);
  assert.equal(found.F1.result, 'failed', 'plain http');
  assert.equal(found.U5.result, 'not checked');
});

test('problems are found and hidden subpages are only asked about', async () => {
  const found = await check({
    '/': page('<title>Home</title>', '<a href="/privacy">p</a><img src="a"><input type="email">'),
    '/privacy': page('<meta name="robots" content="noindex"><title>Privacy</title>', '<h1>P</h1>'),
    '/robots.txt': 'User-agent: OAI-SearchBot\nDisallow: /\n',
  });
  for (const rule of ['F3', 'F4', 'U1', 'U2', 'U4', 'A2', 'A3']) assert.equal(found[rule].result, 'failed', rule);
  assert.equal(found.F2.result, 'ask');
});

test('a page built by JavaScript is not reported as passed', async () => {
  const found = await check({ '/': '<html><head><title>App</title><meta name="description" content="x"></head><body><div id="root"></div><script src="a.js"></script></body></html>' });
  for (const rule of ['U1', 'U4', 'A2', 'A3']) assert.notEqual(found[rule].result, 'passed', rule);
  assert.equal(found.U5.result, 'failed');
});

test('the prompts match the skills', () => {
  for (const [name, text] of Object.entries(prompts())) assert.equal(readFileSync(`prompts/${name}`, 'utf8'), text, name);
});
