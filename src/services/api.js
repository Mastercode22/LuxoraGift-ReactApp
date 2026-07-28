/**
 * LuxoraGift REST API Client
 * Connects to PHP + MySQL backend via XAMPP or PHP built-in server
 */

// ── Ordered list of backend candidates ──────────────────────────────────────
// The app tries each URL in order until one responds. XAMPP paths first
// since Database.php connects to 127.0.0.1 MySQL (XAMPP).
const API_CANDIDATES = [
  'http://localhost/luxoraGift/backend/index.php',
  'http://localhost/LuxoraGift/backend/index.php',
  'http://localhost/luxoragift/backend/index.php',
  'http://localhost:8000/index.php',
  'http://127.0.0.1/luxoraGift/backend/index.php',
];

let resolvedBase = null;
let resolving = false;
let resolveWaiters = [];

// ── Probe a single candidate with a 4-second timeout ────────────────────────
async function probe(base) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4000);
  try {
    const res = await fetch(`${base}?route=health`, {
      method: 'GET',
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    // Any non-network response (even 404 from our PHP) means the server is there
    if (res.status < 600) return base;
  } catch {
    clearTimeout(timer);
  }
  return null;
}

// ── Resolve the working backend URL (cached after first call) ─────────────────
async function resolveBase() {
  if (resolvedBase) return resolvedBase;

  // Deduplicate concurrent callers — queue them until resolution finishes
  if (resolving) {
    return new Promise((resolve) => resolveWaiters.push(resolve));
  }

  resolving = true;

  for (const candidate of API_CANDIDATES) {
    const result = await probe(candidate);
    if (result) {
      resolvedBase = result;
      console.log("[Luxora API] Resolved base URL to:", resolvedBase);
      break;
    } else {
      console.warn("[Luxora API] Candidate failed or timed out:", candidate);
    }
  }

  if (!resolvedBase) {
    resolvedBase = API_CANDIDATES[0];
    console.error("[Luxora API] All candidates failed. Falling back to default:", resolvedBase);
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

  // Browser sets Content-Type + boundary automatically for FormData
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
