import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../app.js';
import { createMemoryStore } from './memoryStore.js';

test('Campus Feed API', async t => {
  const store = createMemoryStore();
  const app = createApp({ store, jwtSecret: 'test-only-secret-not-used-in-production' });
  const server = app.listen(0);
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port + '/api';

  async function call(path, method = 'GET', body, token) {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = 'Bearer ' + token;
    const res = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: res.status, body: await res.json() };
  }

  const alice = { name: 'Alice', email: 'alice@example.test', password: 'ExamplePassword123' };
  const bob = { name: 'Bob', email: 'bob@example.test', password: 'ExamplePassword123' };
  let token, bobToken, postId;

  await t.test('health check and access control', async () => {
    assert.equal((await call('/health')).status, 200);
    assert.equal((await call('/posts')).status, 401);
    assert.equal((await call('/auth/me', 'GET', undefined, 'bad-token')).status, 401);
  });

  await t.test('invalid registration is rejected', async () => {
    assert.equal((await call('/auth/register', 'POST', { ...alice, password: 'short' })).status, 400);
  });

  await t.test('registration creates account without exposing password', async () => {
    const result = await call('/auth/register', 'POST', alice);
    assert.equal(result.status, 201);
    assert.equal(result.body.user.email, alice.email);
    assert.equal(result.body.user.passwordHash, undefined);
    const stored = await store.findUserByEmail(alice.email);
    assert.notEqual(stored.passwordHash, alice.password);
    token = result.body.token;
    const other = await call('/auth/register', 'POST', bob);
    assert.equal(other.status, 201);
    bobToken = other.body.token;
  });

  await t.test('duplicate emails and wrong passwords are rejected', async () => {
    assert.equal((await call('/auth/register', 'POST', { ...alice, email: 'ALICE@example.test' })).status, 409);
    assert.equal((await call('/auth/login', 'POST', { email: alice.email, password: 'wrong' })).status, 401);
  });

  await t.test('login and session restore work', async () => {
    const login = await call('/auth/login', 'POST', { email: alice.email, password: alice.password });
    assert.equal(login.status, 200);
    assert.equal((await call('/auth/me', 'GET', undefined, login.body.token)).body.name, 'Alice');
  });

  await t.test('valid post is shared, blank post rejected', async () => {
    assert.equal((await call('/posts', 'POST', { text: '  ' }, token)).status, 400);
    const result = await call('/posts', 'POST', { text: 'Hello campus!' }, token);
    assert.equal(result.status, 201);
    postId = result.body.id;
    const feed = await call('/posts', 'GET', undefined, bobToken);
    assert.equal(feed.body[0].text, 'Hello campus!');
    assert.equal(feed.body[0].author.name, 'Alice');
  });

  await t.test('like is unique per user and can be removed', async () => {
    const path = '/posts/' + postId + '/like';
    assert.equal((await call(path, 'PUT', { liked: true }, bobToken)).body.likes.length, 1);
    assert.equal((await call(path, 'PUT', { liked: true }, bobToken)).body.likes.length, 1);
    assert.equal((await call(path, 'PUT', { liked: true }, token)).body.likes.length, 2);
    assert.equal((await call(path, 'PUT', { liked: false }, bobToken)).body.likes.length, 1);
    assert.equal((await call(path, 'PUT', { liked: 'wrong' }, token)).status, 400);
  });

  await t.test('comments retain author and reject invalid input', async () => {
    const path = '/posts/' + postId + '/comments';
    assert.equal((await call(path, 'POST', { text: '' }, token)).status, 400);
    const result = await call(path, 'POST', { text: 'Nice update!' }, bobToken);
    assert.equal(result.status, 201);
    assert.equal(result.body.comments[0].author.name, 'Bob');
    assert.equal(result.body.comments[0].text, 'Nice update!');
    assert.equal((await call('/posts/missing/comments', 'POST', { text: 'Hi' }, token)).status, 404);
    assert.equal((await call('/posts', 'GET', undefined, token)).body[0].comments.length, 1);
  });
});
