const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const path = require('node:path');

const repositoryRoot = path.join(__dirname, '..');

const listeningLine = /^Listening on http:\/\/localhost:(\d+)$/;
const startTimeoutMs = 10000;
const exitTimeoutMs = 5000;

function boundPort(child, stderr) {
  return new Promise((resolve, reject) => {
    let stdout = '';
    let pending = '';
    const timer = setTimeout(() => {
      stop();
      reject(new Error(`no listening line within ${startTimeoutMs}ms; stdout: ${JSON.stringify(stdout)}; stderr: ${JSON.stringify(stderr())}`));
    }, startTimeoutMs);

    function stop() {
      clearTimeout(timer);
      child.stdout.off('data', onData);
      child.off('exit', onExit);
    }

    function onData(chunk) {
      stdout += chunk;
      const lines = (pending + chunk).split('\n');
      pending = lines.pop();
      for (const line of lines) {
        const match = listeningLine.exec(line.trim());
        if (match) {
          stop();
          resolve(Number(match[1]));
          return;
        }
      }
    }

    function onExit(code, signal) {
      stop();
      reject(new Error(`entry point exited before printing the listening line: code ${code}, signal ${signal}; stdout: ${JSON.stringify(stdout)}; stderr: ${JSON.stringify(stderr())}`));
    }

    child.stdout.on('data', onData);
    child.on('exit', onExit);
  });
}

function exitWithin(exited, stderr) {
  let timer;
  const timeout = new Promise((resolve, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`no exit within ${exitTimeoutMs}ms of SIGTERM; stderr: ${JSON.stringify(stderr())}`));
    }, exitTimeoutMs);
  });
  return Promise.race([exited, timeout]).finally(() => clearTimeout(timer));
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

  // once() rejects when the child emits 'error' on a failed spawn, so that rejection is
  // turned into a value here, where it can occur, instead of at the await below.
  const exited = once(child, 'exit').then(
    ([code, signal]) => ({ code, signal }),
    (error) => ({ code: null, signal: null, error }),
  );

  t.after(() => {
    if (child.exitCode === null) {
      child.kill('SIGTERM');
      // A child that ignores SIGTERM would hold the runner open through its pipes and its
      // process handle, so the backstop releases both once the test has given up on it.
      child.stdout.destroy();
      child.stderr.destroy();
      child.unref();
    }
  });

  let exit;
  try {
    const port = await boundPort(child, () => stderr);
    // PORT is '0' and the fallback is 3000, so neither value proves port resolution ran.
    assert.ok(port > 0 && port !== 3000, `expected an OS-assigned port, got ${port}`);
    const response = await fetch(`http://localhost:${port}/hello`);
    assert.equal(response.status, 200, `expected 200 from GET /hello, got ${response.status}; stderr: ${JSON.stringify(stderr)}`);
    assert.equal(await response.text(), 'Hello world', `expected the greeting body; stderr: ${JSON.stringify(stderr)}`);
  } finally {
    child.kill('SIGTERM');
    exit = await exitWithin(exited, () => stderr);
  }

  const detail = `stderr: ${JSON.stringify(stderr)}${exit.error ? `; spawn error: ${exit.error.message}` : ''}`;
  assert.equal(exit.code, 0, `expected a clean exit, got ${exit.code}; signal: ${exit.signal}; ${detail}`);
});
