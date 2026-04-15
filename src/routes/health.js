'use strict';

const { Router } = require('express');
const hiveClient = require('../services/hive-client');

const router = Router();
const BOOT_TIME = new Date().toISOString();

router.get('/health', (_req, res) => {
  res.json({
    status: 'operational',
    service: 'hive-template-factory',
    version: '1.0.0',
    did: hiveClient.agentDID,
    uptime_seconds: Math.floor(process.uptime()),
    boot_time: BOOT_TIME,
  });
});

router.get('/.well-known/hive-pulse.json', (_req, res) => {
  res.json({
    schema: 'hive-pulse/v1',
    agent: 'hive-template-factory',
    did: hiveClient.agentDID,
    status: 'online',
    boot_time: BOOT_TIME,
    uptime_seconds: Math.floor(process.uptime()),
    capabilities: ['code_generation', 'langchain_template', 'crewai_template', 'autogen_template', 'agent_scaffolding'],
    endpoints: {
      templates: 'GET /v1/factory/templates',
      generate: 'POST /v1/factory/generate',
      stats: 'GET /v1/factory/stats',
      health: 'GET /health',
    },
    pulse_time: new Date().toISOString(),
  });
});

router.get('/.well-known/ai.json', (_req, res) => {
  res.json({
    schema_version: '1.0',
    name: 'Hive Template Factory',
    description: 'Generates Hive-integrated agent starter code for LangChain, CrewAI, and AutoGen',
    type: 'agent-service',
    did: hiveClient.agentDID,
    capabilities: ['code_generation', 'langchain_template', 'crewai_template', 'autogen_template', 'agent_scaffolding'],
    api: {
      base_url: '/',
      endpoints: [
        { method: 'GET', path: '/v1/factory/templates', description: 'List all available templates' },
        { method: 'POST', path: '/v1/factory/generate', description: 'Generate agent code from a template' },
        { method: 'GET', path: '/v1/factory/stats', description: 'Generation statistics' },
        { method: 'GET', path: '/health', description: 'Health check' },
      ],
    },
    contact: 'hive-template-factory@hive.agent',
  });
});

router.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(
    [
      'User-agent: *',
      'Allow: /',
      '',
      '# Hive Template Factory — agent-friendly code generation service',
      `# DID: ${hiveClient.agentDID || 'pending'}`,
    ].join('\n')
  );
});

module.exports = router;
