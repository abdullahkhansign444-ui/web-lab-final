// Runs every endpoint against the real Firestore database, then deletes what it made.
require('dotenv').config({ quiet: true });
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const app = require('../src/app');
const { tasks } = require('../src/config/firebase');

let server;
let base;
let id;
const valid = { title: 'API test task', description: 'Made by the test', priority: 'High', dueDate: '2026-12-31' };

async function call(method, path = '', body, headers = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  return { status: res.status, headers: res.headers, json: await res.json() };
}

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://localhost:${server.address().port}/api/tasks`;
});

after(async () => {
  if (id) await tasks.doc(id).delete();
  server.close();
});

test('POST creates a task (201)', async () => {
  const res = await call('POST', '', { ...valid, hacker: 'extra field' });
  assert.equal(res.status, 201);
  id = res.json.id;
  assert.equal(res.json.status, 'Pending');
  assert.equal(res.json.hacker, undefined);
});

test('POST rejects bad data (400)', async () => {
  for (const bad of [
    {},
    { ...valid, title: '   ' },
    { ...valid, title: 5 },
    { ...valid, description: '' },
    { ...valid, priority: 'Urgent' },
    { ...valid, dueDate: '2026-02-30' },
    { ...valid, status: 'Maybe' },
    '{broken json',
  ]) {
    const res = await call('POST', '', bad);
    assert.equal(res.status, 400, JSON.stringify(bad));
    assert.ok(res.json.message);
  }
});

test('GET returns the list and one task (200)', async () => {
  const list = await call('GET');
  assert.equal(list.status, 200);
  assert.ok(list.json.some((task) => task.id === id));
  const one = await call('GET', `/${id}`);
  assert.equal(one.status, 200);
  assert.equal(one.json.title, valid.title);
});

test('PUT and PATCH update a task (200, 400)', async () => {
  const put = await call('PUT', `/${id}`, { ...valid, title: 'Changed', status: 'Pending' });
  assert.equal(put.status, 200);
  assert.equal(put.json.title, 'Changed');
  const patch = await call('PATCH', `/${id}`, { status: 'Done' });
  assert.equal(patch.status, 200);
  assert.equal(patch.json.status, 'Done');
  assert.equal(patch.json.title, 'Changed');
  assert.equal((await call('PUT', `/${id}`, { title: 'Only title' })).status, 400);
  assert.equal((await call('PATCH', `/${id}`, { status: 'x' })).status, 400);
  assert.equal((await call('PATCH', `/${id}`, {})).status, 400);
});

test('Broken address returns 400, not 500', async () => {
  const res = await call('GET', '/%');
  assert.equal(res.status, 400);
  assert.ok(res.json.message);
});

test('Health check returns 200', async () => {
  const res = await fetch(base.replace('/tasks', '/health'));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'ok' });
});

test('Unknown id returns 404', async () => {
  const unknown = '/aaaaaaaaaaaaaaaaaaaa';
  assert.equal((await call('GET', unknown)).status, 404);
  assert.equal((await call('GET', '/no-such-id')).status, 404);
  assert.equal((await call('GET', '/__x__')).status, 404);
  assert.equal((await call('GET', '/a%2Fb')).status, 404);
  assert.equal((await call('PATCH', unknown, { status: 'Done' })).status, 404);
  assert.equal((await call('PUT', unknown, { ...valid, status: 'Done' })).status, 404);
  assert.equal((await call('DELETE', unknown)).status, 404);
});

test('Database failure returns 500', async (t) => {
  t.mock.method(console, 'error', () => {});
  t.mock.method(tasks, 'orderBy', () => { throw new Error('database is down'); });
  const res = await call('GET');
  assert.equal(res.status, 500);
  assert.equal(res.json.message, 'Internal server error');
});

test('CORS allows only the frontend', async () => {
  const good = await call('GET', '/no-such-id', undefined, { Origin: 'http://localhost:5173' });
  assert.equal(good.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  const bad = await call('GET', '/no-such-id', undefined, { Origin: 'https://evil.example' });
  assert.equal(bad.headers.get('access-control-allow-origin'), null);
});

test('DELETE removes the task (200, then 404)', async () => {
  assert.equal((await call('DELETE', `/${id}`)).status, 200);
  assert.equal((await call('GET', `/${id}`)).status, 404);
  id = null;
});
