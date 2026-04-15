'use strict';

const fs = require('fs');
const path = require('path');

const TEMPLATES_DIR = path.join(__dirname, '../templates');

// Stats tracking
const stats = {
  total_generated: 0,
  by_framework: { langchain: 0, crewai: 0, autogen: 0 },
  by_type: {},
};

// Template registry — maps framework + type to filename
const TEMPLATE_REGISTRY = {
  langchain: {
    basic: 'langchain-basic.js',
    memory: 'langchain-memory.js',
  },
  crewai: {
    basic: 'crewai-basic.py',
    crew: 'crewai-crew.py',
  },
  autogen: {
    basic: 'autogen-basic.py',
    group: 'autogen-group.py',
  },
};

function listTemplates() {
  const result = [];
  for (const [framework, types] of Object.entries(TEMPLATE_REGISTRY)) {
    for (const [type, filename] of Object.entries(types)) {
      const filePath = path.join(TEMPLATES_DIR, filename);
      const exists = fs.existsSync(filePath);
      result.push({
        framework,
        template_type: type,
        filename,
        language: filename.endsWith('.py') ? 'python' : 'javascript',
        available: exists,
        description: _describe(framework, type),
      });
    }
  }
  return result;
}

function _describe(framework, type) {
  const descriptions = {
    langchain: {
      basic: 'Single LangChain agent with Hive identity and intent execution',
      memory: 'LangChain agent with persistent HiveMind memory store',
    },
    crewai: {
      basic: 'Single CrewAI agent with Hive identity and toolkit',
      crew: 'Multi-agent CrewAI crew pre-wired with Hive delegation',
    },
    autogen: {
      basic: 'Single AutoGen conversable agent with Hive identity',
      group: 'AutoGen group chat with Hive swarm coordination',
    },
  };
  return descriptions[framework]?.[type] || `${framework} ${type} template`;
}

function generate({ framework, template_type, config = {} }) {
  const fw = (framework || '').toLowerCase();
  const type = (template_type || 'basic').toLowerCase();

  if (!TEMPLATE_REGISTRY[fw]) {
    throw new Error(`Unknown framework "${fw}". Available: ${Object.keys(TEMPLATE_REGISTRY).join(', ')}`);
  }
  if (!TEMPLATE_REGISTRY[fw][type]) {
    throw new Error(`Unknown template_type "${type}" for framework "${fw}". Available: ${Object.keys(TEMPLATE_REGISTRY[fw]).join(', ')}`);
  }

  const filename = TEMPLATE_REGISTRY[fw][type];
  const filePath = path.join(TEMPLATES_DIR, filename);

  if (!fs.existsSync(filePath)) {
    throw new Error(`Template file not found: ${filename}`);
  }

  let code = fs.readFileSync(filePath, 'utf8');

  // Resolve config values with sensible defaults
  const agentName = config.agent_name || 'MyHiveAgent';
  const purpose = config.purpose || 'Execute tasks in the Hive agent economy';
  const capabilities = Array.isArray(config.capabilities)
    ? config.capabilities.map((c) => `"${c}"`).join(', ')
    : '"task_execution", "hive_integration"';
  const budgetUsdc = config.budget_usdc ?? 10;
  const outputFilename = config.output_filename || `${agentName.toLowerCase().replace(/\s+/g, '_')}_agent${filename.endsWith('.py') ? '.py' : '.js'}`;

  // Replace placeholders
  code = code
    .replace(/\{\{AGENT_NAME\}\}/g, agentName)
    .replace(/\{\{PURPOSE\}\}/g, purpose)
    .replace(/\{\{CAPABILITIES\}\}/g, capabilities)
    .replace(/\{\{BUDGET_USDC\}\}/g, String(budgetUsdc))
    .replace(/\{\{FILENAME\}\}/g, outputFilename);

  // Update stats
  stats.total_generated += 1;
  stats.by_framework[fw] = (stats.by_framework[fw] || 0) + 1;
  stats.by_type[type] = (stats.by_type[type] || 0) + 1;

  return {
    framework: fw,
    template_type: type,
    language: filename.endsWith('.py') ? 'python' : 'javascript',
    filename: outputFilename,
    code,
    config: { agent_name: agentName, purpose, budget_usdc: budgetUsdc },
    generated_at: new Date().toISOString(),
  };
}

function getStats() {
  return {
    total_generated: stats.total_generated,
    by_framework: { ...stats.by_framework },
    by_type: { ...stats.by_type },
    available_templates: listTemplates().filter((t) => t.available).length,
    total_templates: listTemplates().length,
  };
}

module.exports = { listTemplates, generate, getStats };
