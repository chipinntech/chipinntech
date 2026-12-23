import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleApi } from './api.js';
import { isAdminToken } from './auth.js';
import { readReport } from './report.js';

const algorithm = { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' };
const pair = await crypto.subtle.generateKey(algorithm, true, ['sign', 'verify']);
const other = await crypto.subtle.generateKey(algorithm, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', pair.publicKey)), kid: 'k1' };
const getKeys = async () => [jwk];
const now = 1_800_000_000;
const good = {
  aud: 'chipinntech', iss: 'https://securetoken.google.com/chipinntech', sub: 'u1',
  iat: now - 10, exp: now + 3600, email: 'silaskwarteng17@gmail.com', email_verified: true,
};
const b64 = (data) => Buffer.from(data).toString('base64url');
const sign = async (claims, header = { alg: 'RS256', kid: 'k1' }, key = pair.privateKey) => {
  const body = `${b64(JSON.stringify(header))}.${b64(JSON.stringify(claims))}`;
  return `${body}.${b64(new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, Buffer.from(body))))}`;
};
const check = (token) => isAdminToken(token, { getKeys, now });

test('accepts the admin and nobody else', async () => {
  assert.equal(await check(await sign(good)), true);
  const bad = {
    'another email': { ...good, email: 'silaskwarteng17@gmail.com.evil.com' },
    'unverified email': { ...good, email_verified: false },
    expired: { ...good, exp: now - 1 },
    'another project': { ...good, aud: 'other' },
    'another issuer': { ...good, iss: 'https://evil.com' },
    'issued in the future': { ...good, iat: now + 600 },
  };
  for (const [name, claims] of Object.entries(bad)) assert.equal(await check(await sign(claims)), false, name);
  assert.equal(await check(await sign(good, undefined, other.privateKey)), false, 'wrong signature');
  assert.equal(await check(await sign(good, { alg: 'none', kid: 'k1' })), false, 'no algorithm');
  assert.equal(await check(await sign(good, { alg: 'RS256', kid: 'k2' })), false, 'unknown key');
  for (const junk of ['', 'a.b.c', 'x', undefined]) assert.equal(await check(junk), false);
});

test('reports hold numbers only', () => {
  const metric = { key: 'revenue_today', label: 'Earned today', value: 12.5, unit: 'ghs' };
  assert.deepEqual(readReport({ metrics: [metric] }).metrics, [metric]);
  for (const bad of [
    { ...metric, value: 'Ama Mensah' }, { ...metric, value: null }, { ...metric, label: 'Call 0244000000' },
    { ...metric, key: 'Bad Key' }, { ...metric, unit: 'usd' }, null,
  ]) assert.ok(readReport({ metrics: [bad] }).error);
  assert.ok(readReport({ metrics: [metric, metric] }).error);
  assert.ok(readReport({ metrics: Array(9).fill(metric) }).error);
  assert.ok(readReport(null).error);
});

test('routes need the right key or sign-in', async () => {
  const saved = [];
  const store = {
    productForKey: async (key) => (key === 'chipinn_unity_ok' ? 'unity' : null),
    save: async (...args) => saved.push(args),
    list: async (products) => products,
    createKey: async (id) => `chipinn_${id}_new`,
    cancelKey: async () => {},
  };
  const call = async (method, path, token, body) =>
    handleApi(new Request(`https://x.com${path}`, { method, body, headers: token ? { Authorization: `Bearer ${token}` } : {} }),
      { store, isAdmin: async (t) => t === 'admin' });
  const report = JSON.stringify({ metrics: [{ key: 'users', label: 'Users', value: 3 }] });
  assert.equal((await call('POST', '/api/report', 'chipinn_unity_ok', report)).status, 200);
  assert.equal(saved[0][0], 'unity');
  assert.equal((await call('POST', '/api/report', 'chipinn_unity_bad', report)).status, 401);
  assert.equal((await call('POST', '/api/report', '', report)).status, 401);
  assert.equal((await call('POST', '/api/report', 'chipinn_unity_ok', '{')).status, 400);
  assert.equal((await call('POST', '/api/report', 'chipinn_unity_ok', 'x'.repeat(5000))).status, 413);
  assert.equal((await call('GET', '/api/ops/products', 'chipinn_unity_ok')).status, 401);
  assert.equal((await call('GET', '/api/ops/products', 'admin')).status, 200);
  assert.equal((await call('POST', '/api/ops/products/unity/key', '')).status, 401);
  assert.equal((await (await call('POST', '/api/ops/products/unity/key', 'admin')).json()).key, 'chipinn_unity_new');
  assert.equal((await call('POST', '/api/ops/products/nope/key', 'admin')).status, 404);
  assert.equal(saved.length, 1);
});
