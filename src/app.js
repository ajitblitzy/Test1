const express = require('express');

const app = express();

// res.send() of a String body defaults Content-Type to text/html, so the type is set explicitly.
app.get('/hello', (req, res) => {
  res.type('text/plain').send('Hello world');
});

// Terminal catch-all: registered last, so it answers only requests no route matched.
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// Builds the app only: binds no port, prints nothing, reads no environment variable.
// src/server.js owns process startup.
module.exports = app;
