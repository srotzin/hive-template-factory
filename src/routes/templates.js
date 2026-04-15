'use strict';

const { Router } = require('express');
const { listTemplates, generate, getStats } = require('../services/generator');
const hiveClient = require('../services/hive-client');

const router = Router();

// GET /v1/factory/templates — list all available templates
router.get('/v1/factory/templates', (_req, res) => {
  const templates = listTemplates();
  res.json({
    ok: true,
    templates,
    count: templates.length,
    frameworks: ['langchain', 'crewai', 'autogen'],
    agent: 'hive-template-factory',
    did: hiveClient.agentDID,
  });
});

// POST /v1/factory/generate — generate agent code
router.post('/v1/factory/generate', async (req, res) => {
  const { framework, template_type, config } = req.body || {};

  if (!framework) {
    return res.status(400).json({
      ok: false,
      error: 'missing_framework',
      message: 'Body must include "framework" (langchain | crewai | autogen)',
    });
  }

  try {
    const result = generate({ framework, template_type: template_type || 'basic', config: config || {} });

    // Log generation to HiveMind (fire-and-forget)
    try {
      await hiveClient.logGeneration(framework, template_type || 'basic', config || {});
    } catch (_) { /* non-fatal */ }

    res.json({
      ok: true,
      ...result,
      agent: 'hive-template-factory',
      did: hiveClient.agentDID,
    });
  } catch (err) {
    res.status(400).json({
      ok: false,
      error: 'generation_failed',
      message: err.message,
      available_frameworks: ['langchain', 'crewai', 'autogen'],
    });
  }
});

// GET /v1/factory/stats — generation statistics
router.get('/v1/factory/stats', (_req, res) => {
  const s = getStats();
  res.json({
    ok: true,
    ...s,
    agent: 'hive-template-factory',
    did: hiveClient.agentDID,
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
