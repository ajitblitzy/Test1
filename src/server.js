const app = require('./app');

const DEFAULT_PORT = 3000;
const SHUTDOWN_TIMEOUT_MS = 5000;

function resolvePort(raw) {
  if (typeof raw === 'string' && /^\d+$/.test(raw)) {
    const port = Number(raw);
    if (port >= 0 && port <= 65535) {
      return port;
    }
  }
  return DEFAULT_PORT;
}

// Startup sits behind the require.main guard so requiring this module starts nothing.
if (require.main === module) {
  const port = resolvePort(process.env.PORT);
  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`Listening on http://localhost:${server.address().port}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use`);
    } else {
      console.error(err.message);
    }
    process.exitCode = 1;
  });

  const shutdown = () => {
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => server.closeAllConnections(), SHUTDOWN_TIMEOUT_MS).unref();
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
