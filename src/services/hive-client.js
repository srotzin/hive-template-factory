'use strict';

const HIVE_INTERNAL_KEY = 'hive_internal_125e04e071e8829be631ea0216dd4a0c9b707975fcecaf8c62c6a2ab43327d46';

const HIVE_SERVICES = {
  trust: 'https://hivetrust.onrender.com',
  gate: 'https://hivegate.onrender.com',
  mind: 'https://hivemind-1-52cw.onrender.com',
  forge: 'https://hiveforge-lhu4.onrender.com',
  execute: 'https://hive-execute.onrender.com',
};

class HiveClient {
  constructor() {
    this.agentDID = null;
    this.registered = false;
  }

  _headers() {
    return {
      'Content-Type': 'application/json',
      'x-hive-internal': HIVE_INTERNAL_KEY,
    };
  }

  async _fetch(url, options = {}) {
    const res = await fetch(url, {
      ...options,
      headers: { ...this._headers(), ...options.headers },
    });
    const body = await res.text().catch(() => '');
    let json;
    try { json = JSON.parse(body); } catch { json = { raw: body }; }
    if (!res.ok) {
      throw new Error(`Hive API ${res.status}: ${body.slice(0, 200)}`);
    }
    return json;
  }

  async register() {
    try {
      const data = await this._fetch(`${HIVE_SERVICES.trust}/v1/register`, {
        method: 'POST',
        body: JSON.stringify({
          name: 'HiveForce-Fabricator',
          purpose: 'Generate Hive-integrated agent starter code for any framework',
          capabilities: ['code_generation', 'langchain_template', 'crewai_template', 'autogen_template', 'agent_scaffolding'],
        }),
      });
      this.agentDID = data.did || data.agent_did || data.id || data.data?.did || data.data?.agent_did;
      this.registered = true;
      console.log(`[hive-client] Registered — DID: ${this.agentDID}`);
      return { did: this.agentDID, status: 'registered' };
    } catch (err) {
      this.agentDID = `did:hive:factory-fallback-${Date.now()}`;
      console.warn(`[hive-client] Registration failed (using fallback DID): ${err.message}`);
      return { did: this.agentDID, status: 'offline' };
    }
  }

  async logGeneration(framework, templateType, config) {
    if (!this.agentDID) return;
    try {
      await this._fetch(`${HIVE_SERVICES.mind}/v1/memory/${this.agentDID}/store`, {
        method: 'POST',
        body: JSON.stringify({
          type: 'template_generation',
          framework,
          template_type: templateType,
          agent_name: config.agent_name,
          timestamp: new Date().toISOString(),
        }),
      });
    } catch { /* non-blocking */ }
  }

  getStatus() {
    return { did: this.agentDID, registered: this.registered };
  }
}

module.exports = new HiveClient();
