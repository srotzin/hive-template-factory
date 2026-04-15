'use strict';

const express = require('express');
const cors = require('cors');
const healthRouter = require('./routes/health');
const templatesRouter = require('./routes/templates');
const hiveClient = require('./services/hive-client');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// ── Routes ─────────────────────────────────────────────────────────────────
app.use('/', healthRouter);
app.use('/', templatesRouter);

// ── Root discovery ──────────────────────────────────────────────────────────
app.get('/', (_req, res) => {
  res.json({
    service: 'hive-template-factory',
    version: '1.0.0',
    description: 'Generates Hive-integrated agent starter code for LangChain, CrewAI, and AutoGen',
    endpoints: {
      templates: 'GET /v1/factory/templates',
      generate: 'POST /v1/factory/generate',
      stats: 'GET /v1/factory/stats',
      health: 'GET /health',
      pulse: 'GET /.well-known/hive-pulse.json',
      ai: 'GET /.well-known/ai.json',
    },
  });
});

// ── Start ───────────────────────────────────────────────────────────────────
app.listen(PORT, async () => {
  console.log(`[template-factory] Listening on port ${PORT}`);
  try {
    await hiveClient.register();
  } catch (err) {
    console.error(`[template-factory] Startup registration failed: ${err.message}`);
  }
});

module.exports = app;
