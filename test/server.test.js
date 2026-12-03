const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const path = require('node:path');

const repositoryRoot = path.join(__dirname, '..');

const listeningLine = /^Listening on http:\/\/localhost:(\d+)$/;
const startTimeoutMs = 10000;

function boundPort(child, stderr) {
  return new Promise((resolve, reject) => {
    let stdout = '';
    const timer = setTimeout(() => {
      child.stdout.off('data', onData);
      reject(new Error(`no listening line within ${startTimeoutMs}ms; stdout: ${JSON.stringify(stdout)}; stderr: ${JSON.stringify(stderr())}`));
    }, startTimeoutMs);

    function onData(chunk) {
      stdout += chunk;
      const lines = stdout.split('\n');
      stdout = lines.pop();
      for (const line of lines) {
        const match = listeningLine.exec(line.trim());
        if (match) {
          clearTimeout(timer);
          child.stdout.off('data', onData);
          resolve(Number(match[1]));
          return;
        }
      }
    }

    child.stdout.on('data', onData);
  });
}

test('the entry point answers GET /hello and exits 0 on SIGTERM', async (t) => {
  const child = spawn(process.execPath, ['src/server.js'], {
    cwd: repositoryRoot,
    env: { ...process.env, PORT: '0' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let stderr = '';
  child.stderr.on('data', (chunk) => {
    stderr += chunk;
  });

  const exited = once(child, 'exit');

  t.after(() => {
    if (child.exitCode === null) {
      child.kill('SIGTERM');
    }
  });

  let exitCode;
  try {
    const port = await boundPort(child, () => stderr);
    const response = await fetch(`http://localhost:${port}/hello`);
    assert.equal(response.status, 200);
    assert.equal(await response.text(), 'Hello world');
  } finally {
    child.kill('SIGTERM');
    [exitCode] = await exited;
  }

  assert.equal(exitCode, 0, `expected a clean exit, got ${exitCode}; stderr: ${stderr}`);
});
