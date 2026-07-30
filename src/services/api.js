/**
 * LuxoraGift REST API Client
 */

// 1. Get backend URL from Vite env variables, or fallback to localhost during local dev
const LIVE_API_URL = import.meta.env.VITE_API_BASE_URL;

const LOCAL_CANDIDATES = [
  'http://localhost/luxoraGift/backend/index.php',
  'http://localhost/LuxoraGift/backend/index.php',
  'http://localhost/luxoragift/backend/index.php',
  'http://localhost:8000/index.php',
  'http://127.0.0.1/luxoraGift/backend/index.php',
];

let resolvedBase = null;
let resolving = false;
let resolveWaiters = [];

// Probe helper for local dev
async function probe(base) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 2000); // reduced to 2s for faster load
  try {
    const res = await fetch(`${base}?route=health`, {
      method: 'GET',
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (res.status < 600) return base;
  } catch {
    clearTimeout(timer);
  }
  return null;
}

// Resolve backend URL
async function resolveBase() {
  if (resolvedBase) return resolvedBase;

  // IF deployed to production (or env variable is defined), use it directly!
  if (LIVE_API_URL) {
    resolvedBase = LIVE_API_URL;
    return resolvedBase;
  }

  // Deduplicate concurrent callers for local probing
  if (resolving) {
    return new Promise((resolve) => resolveWaiters.push(resolve));
  }

  resolving = true;

  // Fallback probing for XAMPP / local development
  for (const candidate of LOCAL_CANDIDATES) {
    const result = await probe(candidate);
    if (result) {
      resolvedBase = result;
      console.log("[Luxora API] Resolved local base URL to:", resolvedBase);
      break;
    }
  }

  if (!resolvedBase) {
    resolvedBase = LOCAL_CANDIDATES[0];
    console.warn("[Luxora API] Local server offline. Defaulting to:", resolvedBase);
  }

  resolving = false;
  resolveWaiters.forEach((resolve) => resolve(resolvedBase));
  resolveWaiters = [];

  return resolvedBase;
}

// ── Token helpers ─────────────────────────────────────────────────────────────
function getToken() {
  return localStorage.getItem('luxora_token');
}

// ── Core request function ─────────────────────────────────────────────────────
async function request(endpoint, options = {}) {
  const base = await resolveBase();
  const [path, query] = endpoint.split('?');
  let url = `${base}?route=${path.replace(/^\//, '')}`;
  if (query) url += `&${query}`;

  const token = getToken();
  const headers = {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const config = {
    method: options.method || 'GET',
    headers,
  };

  if (options.body) {
    config.body =
      options.body instanceof FormData
        ? options.body
        : JSON.stringify(options.body);
  }

  const response = await fetch(url, config);

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`Server returned non-JSON response (status ${response.status})`);
  }

  if (!response.ok || data.success === false) {
    throw new Error(data.message || `API error: ${response.status}`);
  }

  return data;
}

// ── Public API surface ────────────────────────────────────────────────────────
export const api = {
  get: (endpoint) => request(endpoint),
  post: (endpoint, body) => request(endpoint, { method: 'POST', body }),
  put: (endpoint, body) => request(endpoint, { method: 'PUT', body }),
  del: (endpoint, body) => request(endpoint, { method: 'DELETE', body }),
  upload: (endpoint, formData) =>
    request(endpoint, { method: 'POST', body: formData }),
};

export { request };