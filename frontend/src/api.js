// Small wrapper around fetch for the backend API.

async function request(path, options) {
  let response;
  try {
    response = await fetch(path, options);
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }

  if (!response.ok) {
    throw new Error(await readError(response));
  }
  return response.json();
}

// FastAPI returns errors as { detail: "..." } or { detail: [{ msg: "..." }] }.
async function readError(response) {
  try {
    const body = await response.json();
    if (typeof body.detail === 'string') return body.detail;
    if (Array.isArray(body.detail) && body.detail.length > 0) {
      return body.detail.map((item) => item.msg.replace(/^Value error, /, '')).join(' ');
    }
  } catch {
    // The body was not JSON, fall through to the generic message.
  }
  return `Request failed (${response.status}).`;
}

function postJson(path, data) {
  return request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export function fetchRules() {
  return request('/api/rules');
}

export function createRule(rule) {
  return postJson('/api/rules', rule);
}

export function processText(text) {
  return postJson('/api/process', { text });
}
