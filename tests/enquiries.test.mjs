import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { app } from '../app.mjs';
import { validate } from '../enquiries.mjs';
const input = {
  name: 'Alex Demo',
  email: 'alex@example.com',
  service: 'Full renovation',
  message: 'A synthetic bathroom renovation enquiry.'
};
async function setup(run, failure = false) {
  const dir = await mkdtemp(join(tmpdir(), 'alder-test-'));
  const data = failure ? join(dir, 'file') : join(dir, 'data');
  if (failure) await writeFile(data, 'not a directory');
  const server = app(data);
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port;
  const post = (body = input, headers = {}) => fetch(base + '/api/enquiries', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...headers
    },
    body: typeof body === 'string' ? body : JSON.stringify(body)
  });
  try {
    await run({
      post,
      dir: data,
      base
    });
  } finally {
    await new Promise(r => server.close(r));
    await rm(dir, {
      recursive: true,
      force: true
    });
  }
}
test('validation rejects invalid types, enum and bounded fields', () => {
  assert.equal(Object.keys(validate(input).errors).length, 0);
  assert.ok(validate({
    ...input,
    service: 'Unknown'
  }).errors.service);
  assert.ok(validate({
    ...input,
    name: 42
  }).errors.name);
  assert.ok(validate({
    ...input,
    message: 'x'.repeat(1001)
  }).errors.message);
  assert.ok(validate(null).errors.form);
});
test('acknowledges persisted enquiries; concurrent requests survive', () => setup(async ({
  post,
  dir
}) => {
  const r = await Promise.all(Array.from({
    length: 5
  }, () => post()));
  assert.ok(r.every(r => r.status === 201));
  const lines = (await readFile(join(dir, 'enquiries.jsonl'), 'utf8')).trim().split('\n').map(JSON.parse);
  assert.equal(lines.length, 5);
  assert.equal(new Set(lines.map(x => x.id)).size, 5);
  assert.equal(lines[0].email, input.email);
}));
test('rejects malformed JSON, foreign origin, media type and oversized input', () => setup(async ({
  post
}) => {
  assert.equal((await post('{')).status, 400);
  assert.equal((await post({
    ...input,
    email: 'invalid'
  })).status, 422);
  assert.equal((await post(input, {
    Origin: 'https://foreign.example'
  })).status, 403);
  assert.equal((await post(input, {
    'Content-Type': 'text/plain'
  })).status, 415);
  assert.equal((await post('x'.repeat(9000))).status, 413);
}));
test('returns failure rather than success when storage is unwritable', () => setup(async ({
  post
}) => {
  assert.equal((await post()).status, 503);
}, true));
