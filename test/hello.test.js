const test = require('node:test');
const assert = require('node:assert/strict');

const app = require('../src/app');

let server;
let baseUrl;

// Port 0 asks the OS for a free port, so the suite never collides with another listener.
test.before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://localhost:${server.address().port}`;
});

test.after(() => new Promise((resolve, reject) => {
  server.close((error) => (error ? reject(error) : resolve()));
}));

test('GET /hello returns 200 with the exact greeting headers and body', async () => {
  const response = await fetch(`${baseUrl}/hello`);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'text/plain; charset=utf-8');
  assert.equal(response.headers.get('content-length'), '11');
  assert.equal(await response.text(), 'Hello world');
});

test('GET /nope/deep returns 404 with the JSON error body', async () => {
  const response = await fetch(`${baseUrl}/nope/deep`);
  assert.equal(response.status, 404);
  assert.equal(await response.text(), '{"error":"Not Found"}');
});

test('POST /hello returns 404 with the JSON error body', async () => {
  const response = await fetch(`${baseUrl}/hello`, { method: 'POST' });
  assert.equal(response.status, 404);
  assert.equal(await response.text(), '{"error":"Not Found"}');
});
