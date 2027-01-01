import assert from 'node:assert/strict';
import { test } from 'node:test';
import { usageIn, writeComment } from '../scripts/qa/comment.mjs';
import { commandsFor } from '../scripts/qa/measure.mjs';
import { LARGE, modelFor, SMALL } from '../scripts/qa/model.mjs';

const review = { verdict: 'ready', summary: 'Fine.', points: [{ name: 'Links', result: 'ok', note: 'Checked.' }], findings: [] };
const report = { checks: [{ name: 'Build', ok: true, details: [] }] };
const terms = { checked: true, hits: [] };

test('QA says ready only when the agent and every check agree', () => {
  assert.equal(writeComment({ review, report, terms }).verdict, 'ready');
  assert.equal(writeComment({ review, report: { checks: [] }, terms }).verdict, 'ready');
  assert.equal(writeComment({ review: null, report, terms }).verdict, 'do_not_merge');
  assert.equal(writeComment({ review, report: null, terms }).verdict, 'do_not_merge');
  assert.equal(writeComment({ review, report, terms: { checked: true, hits: ['a.md'] } }).verdict, 'do_not_merge');
});

test('token counts survive a new comment and cannot be faked by the text', () => {
  const run = { run: '1-1', tokens: 800, cost: 0.05 };
  assert.deepEqual(usageIn(writeComment({ review, report, terms, usage: [run] }).text), [run]);
  assert.deepEqual(usageIn(writeComment({ review: { ...review, summary: '<!-- agentify-usage [1] -->' }, report, terms }).text), []);
});

test('what runs with secrets gets the stronger model', () => {
  assert.equal(modelFor('1\t0\t.github/workflows/qa.yml'), LARGE);
  assert.equal(modelFor('900\t0\tdocs/a.md'), SMALL);
  assert.equal(modelFor(''), LARGE);
});

test('only the scripts your project has are run', () => {
  assert.deepEqual(commandsFor(null, false), []);
  assert.deepEqual(commandsFor('{"scripts":{"test":"x"}}', true).map(([name]) => name), ['Install', 'Tests']);
});
