import fs from 'node:fs';
import path from 'node:path';

const WORKFLOWS_DIR = path.resolve(process.cwd(), 'n8n-workflows');

const ALLOWED_TYPES = new Set([
  'n8n-nodes-base.scheduleTrigger',
  'n8n-nodes-base.httpRequest',
  'n8n-nodes-base.supabase',
  'n8n-nodes-base.code',
  'n8n-nodes-base.webhook',
  'n8n-nodes-base.switch',
  '@n8n/n8n-nodes-langchain.openAi',
]);

const TRIGGER_TYPES = new Set([
  'n8n-nodes-base.scheduleTrigger',
  'n8n-nodes-base.webhook',
]);

const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function validateWorkflow(filePath) {
  const errors = [];
  const raw = fs.readFileSync(filePath, 'utf8');
  let data;

  try {
    data = JSON.parse(raw);
  } catch (err) {
    return [`Invalid JSON: ${err.message}`];
  }

  for (const key of ['name', 'nodes', 'connections', 'active', 'settings']) {
    if (!(key in data)) {
      errors.push(`Missing top-level key "${key}"`);
    }
  }

  if (data.active !== false) {
    errors.push(`Expected top-level "active": false`);
  }

  if (!data.settings || data.settings.executionOrder !== 'v1') {
    errors.push(`Expected "settings.executionOrder": "v1"`);
  }

  if (!Array.isArray(data.nodes) || data.nodes.length === 0) {
    errors.push(`"nodes" must be a non-empty array`);
    return errors;
  }

  const seenIds = new Set();
  const seenNames = new Set();
  const triggers = [];

  for (const node of data.nodes) {
    if (!node.id || !UUID_V4_REGEX.test(node.id)) {
      errors.push(`Node "${node.name ?? 'unknown'}" has invalid v4 UUID id: "${node.id}"`);
    } else if (seenIds.has(node.id)) {
      errors.push(`Duplicate node id: "${node.id}"`);
    } else {
      seenIds.add(node.id);
    }

    if (!node.name || typeof node.name !== 'string') {
      errors.push(`Node missing string "name"`);
    } else if (seenNames.has(node.name)) {
      errors.push(`Duplicate node name: "${node.name}"`);
    } else {
      seenNames.add(node.name);
    }

    if (!ALLOWED_TYPES.has(node.type)) {
      errors.push(`Node "${node.name}" uses disallowed type "${node.type}"`);
    }

    if (typeof node.typeVersion !== 'number') {
      errors.push(`Node "${node.name}" missing numeric "typeVersion"`);
    }

    if (
      !Array.isArray(node.position) ||
      node.position.length !== 2 ||
      typeof node.position[0] !== 'number' ||
      typeof node.position[1] !== 'number'
    ) {
      errors.push(`Node "${node.name}" must have "position": [x, y]`);
    }

    if (!node.parameters || typeof node.parameters !== 'object') {
      errors.push(`Node "${node.name}" missing "parameters" object`);
    }

    if (node.type === 'n8n-nodes-base.webhook') {
      if (!node.webhookId || !UUID_V4_REGEX.test(node.webhookId)) {
        errors.push(`Webhook node "${node.name}" missing valid v4 UUID "webhookId"`);
      }
    }

    if (TRIGGER_TYPES.has(node.type)) {
      triggers.push(node.name);
    }
  }

  if (triggers.length === 0) {
    errors.push(`Workflow must have at least one trigger node`);
  }

  if (!data.connections || typeof data.connections !== 'object') {
    errors.push(`"connections" must be an object`);
    return errors;
  }

  const reachable = new Set(triggers);
  const adjacency = new Map();

  for (const [sourceName, outputMap] of Object.entries(data.connections)) {
    if (!seenNames.has(sourceName)) {
      errors.push(`Connection source "${sourceName}" does not match any node name`);
    }
    if (!outputMap || !Array.isArray(outputMap.main)) {
      errors.push(`Connection "${sourceName}" missing "main" array`);
      continue;
    }

    const targets = [];
    for (const branch of outputMap.main) {
      if (!Array.isArray(branch)) {
        errors.push(`Connection branch in "${sourceName}" must be an array`);
        continue;
      }
      for (const edge of branch) {
        if (!edge || !seenNames.has(edge.node)) {
          errors.push(
            `Connection from "${sourceName}" targets unknown node "${edge?.node}"`
          );
        } else {
          if (edge.type !== 'main' || typeof edge.index !== 'number') {
            errors.push(
              `Connection from "${sourceName}" to "${edge.node}" must specify type: "main" and numeric index`
            );
          }
          targets.push(edge.node);
        }
      }
    }
    adjacency.set(sourceName, targets);
  }

  const queue = [...triggers];
  while (queue.length > 0) {
    const current = queue.shift();
    for (const next of adjacency.get(current) ?? []) {
      if (!reachable.has(next)) {
        reachable.add(next);
        queue.push(next);
      }
    }
  }

  for (const name of seenNames) {
    if (!reachable.has(name)) {
      errors.push(`Orphan node unreachable from trigger: "${name}"`);
    }
  }

  return errors;
}

const files = fs
  .readdirSync(WORKFLOWS_DIR)
  .filter((f) => f.endsWith('.json'))
  .sort();

if (files.length !== 4) {
  console.error(`Expected 4 workflow JSON files, found ${files.length}`);
  process.exit(1);
}

let totalErrors = 0;
for (const file of files) {
  const fullPath = path.join(WORKFLOWS_DIR, file);
  const errors = validateWorkflow(fullPath);
  if (errors.length === 0) {
    console.log(`PASS: ${file}`);
  } else {
    totalErrors += errors.length;
    console.error(`FAIL: ${file}`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
  }
}

if (totalErrors > 0) {
  process.exit(1);
}
console.log(`All ${files.length} n8n workflows validated successfully.`);
