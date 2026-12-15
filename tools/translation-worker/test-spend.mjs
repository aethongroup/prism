#!/usr/bin/env node
/* The spend route and the row it writes.
 *
 * Why this exists: the per-product spend rows are the only thing that can say which product spent the
 * account's shared Workers AI allowance, and the account's own dataset cannot answer it. A row that is
 * silently not written looks exactly like a product that spent nothing, so the shape of the datapoint -
 * index and blob1 the product, blob2 the model, blob3 the route, double1 the neurons - is asserted here
 * rather than described in a README.
 *
 * The ways this goes wrong are all covered: a route that refuses POST, a deploy that loses the
 * SPEND_ANALYTICS binding (which must not fail the caller and must not pretend it wrote anything), and
 * since 2026-12-15 the two refusals that keep the dataset honest - a caller with no credential and a
 * body that names no product. Both were open once: a stranger could fill the dataset every per-product
 * quota report reads, and a row could be booked under nothing.
 *
 * Usage: node tools/translation-worker/test-spend.mjs
 * Exit: 0 the rows are written as specified, 1 they are not.
 */
import worker from './worker.js';

const fails = [];
const ok = (name, cond, detail) => {
  if (cond) { console.log('  ok  ' + name); } else { console.log('  FAIL ' + name + (detail ? ': ' + detail : '')); fails.push(name); }
};

const TOKEN = 'test-spend-token';

function envWithSink() {
  const rows = [];
  return { rows, env: { SPEND_TOKEN: TOKEN, SPEND_ANALYTICS: { writeDataPoint: (d) => rows.push(d) } } };
}

// token defaults to the deployment's own; pass null to send no header, or a string to send a wrong one.
const post = (path, body, method = 'POST', token = TOKEN) => {
  const headers = { 'content-type': 'application/json' };
  if (token) headers['x-spend-token'] = token;
  return new Request('https://datum-tr.example' + path, {
    method,
    headers,
    body: method === 'POST' ? JSON.stringify(body) : undefined,
  });
};

// 1. a spend POST writes one row, in the shape the dataset reads
{
  const { rows, env } = envWithSink();
  const res = await worker.fetch(post('/spend', { product: 'CORTEX', model: '@cf/meta/m2m100-1.2b', route: 'translate', neurons: 1.6767 }), env);
  const body = await res.json();
  ok('POST /spend answers 200 and ok:true', res.status === 200 && body.ok === true, JSON.stringify(body));
  ok('exactly one row is written', rows.length === 1, 'rows=' + rows.length);
  const d = rows[0] || {};
  ok('the product is the index and blob1, lowercased', JSON.stringify(d.indexes) === '["cortex"]' && d.blobs && d.blobs[0] === 'cortex', JSON.stringify(d.indexes) + ' ' + JSON.stringify(d.blobs));
  ok('the model is blob2', d.blobs && d.blobs[1] === '@cf/meta/m2m100-1.2b', JSON.stringify(d.blobs));
  ok('the route is blob3', d.blobs && d.blobs[2] === 'translate', JSON.stringify(d.blobs));
  ok('the neurons are double1, as given', d.doubles && d.doubles[0] === 1.6767, JSON.stringify(d.doubles));
}

// 2. a caller that names no product is refused, and writes nothing.
//    This used to be booked as "unknown" - a row no per-product report can attribute, which is the state
//    the route exists to end. A row with no product in it is worse than no row: it looks like spend.
{
  const { rows, env } = envWithSink();
  const res = await worker.fetch(post('/spend', { model: 'x', route: 'translate', neurons: 1 }), env);
  const body = await res.json();
  ok('a body that names no product is refused with 400 product_required', res.status === 400 && body.error === 'product_required', JSON.stringify(body));
  ok('a refused body writes no row', rows.length === 0, 'rows=' + rows.length);
}

// 2b. and a caller with no credential is refused before anything is read.
{
  const { rows, env } = envWithSink();
  const noHeader = await worker.fetch(post('/spend', { product: 'cortex', model: 'x', route: 'translate', neurons: 1 }, 'POST', null), env);
  const noBody = await noHeader.json();
  ok('no x-spend-token is 401 unauthorized', noHeader.status === 401 && noBody.error === 'unauthorized', JSON.stringify(noBody));
  const wrong = await worker.fetch(post('/spend', { product: 'cortex', model: 'x', route: 'translate', neurons: 1 }, 'POST', 'not-the-token'), env);
  ok('a wrong x-spend-token is 401', wrong.status === 401, 'status=' + wrong.status);
  ok('a refused caller writes no row', rows.length === 0, 'rows=' + rows.length);
}

// 2c. a deployment with no SPEND_TOKEN configured refuses rather than falling open.
{
  const rows = [];
  const res = await worker.fetch(post('/spend', { product: 'cortex', model: 'x', route: 'translate', neurons: 1 }), { SPEND_ANALYTICS: { writeDataPoint: (d) => rows.push(d) } });
  ok('with no token configured the route refuses (401), it does not accept anyone', res.status === 401 && rows.length === 0, 'status=' + res.status + ' rows=' + rows.length);
}

// 3. GET is refused, and says which method to use
{
  const { rows, env } = envWithSink();
  const res = await worker.fetch(post('/spend', {}, 'GET'), env);
  const body = await res.json();
  ok('GET /spend is 405 naming POST', res.status === 405 && body.use === 'POST /spend', JSON.stringify(body));
  ok('a refused GET writes no row', rows.length === 0, 'rows=' + rows.length);
}

// 4. a deploy that lost the binding must not fail the caller
{
  const res = await worker.fetch(post('/spend', { product: 'cortex', model: 'x', route: 'translate', neurons: 1 }), { SPEND_TOKEN: TOKEN });
  const body = await res.json();
  ok('with no SPEND_ANALYTICS binding the route still answers ok', res.status === 200 && body.ok === true, JSON.stringify(body));
}

// 5. the row is written for a real translate call too, with the product the caller named.
//    The AI binding is faked here: what is under test is that the row is written after the model answers,
//    not the model.
{
  const { rows, env } = envWithSink();
  env.AI = { run: async () => ({ translated_text: 'hola', usage: { neurons: 0.33 } }) };
  const res = await worker.fetch(post('/translate', { product: 'prism', source: 'en', target: 'es', strings: ['hello world ' + Math.random()] }), env);
  const body = await res.json();
  ok('a translate call answers 200', res.status === 200, JSON.stringify(body).slice(0, 160));
  const spent = rows.find((d) => d.blobs && d.blobs[2] === 'translate');
  ok('the translate call wrote a spend row for the product that called', !!spent && spent.blobs[0] === 'prism', JSON.stringify(rows));
  ok('the translate row carries the neurons the model reported', !!spent && spent.doubles[0] === 0.33, JSON.stringify(spent && spent.doubles));
}

if (fails.length) {
  console.log('VERDICT FAIL [spend]: ' + fails.length + ' case(s) wrong: ' + fails.join(', '));
  process.exit(1);
}
console.log('VERDICT PASS [spend]: the row names the product, the model and the route, and no deploy loses the caller');
