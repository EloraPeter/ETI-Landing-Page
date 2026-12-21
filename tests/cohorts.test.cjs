const test = require('node:test');
const assert = require('node:assert/strict');
const handler = require('../api/cohorts.js');

function response() {
  return {
    code: 200, headers: {}, body: null,
    status(code) { this.code = code; return this; },
    setHeader(key, value) { this.headers[key] = value; },
    json(body) { this.body = body; return this; }
  };
}

test('returns published cohorts from the cohort service', async () => {
  const original = global.fetch;
  global.fetch = async () => ({ ok: true, json: async () => ({ cohorts: [{ id: 'one', title: 'January' }] }) });
  try {
    const res = response();
    await handler({ method: 'GET' }, res);
    assert.equal(res.code, 200);
    assert.equal(res.body.cohorts[0].title, 'January');
    assert.equal(res.headers['Cache-Control'], 'no-store');
  } finally { global.fetch = original; }
});

test('reports an unavailable cohort service', async () => {
  const original = global.fetch;
  global.fetch = async () => { throw new Error('unavailable'); };
  try {
    const res = response();
    await handler({ method: 'GET' }, res);
    assert.equal(res.code, 503);
  } finally { global.fetch = original; }
});
