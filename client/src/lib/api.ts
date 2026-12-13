export const API_BASE = import.meta.env.VITE_API_BASE || '';

// The portal domain sits behind CloudFront, which strips the Authorization header,
// custom headers and query strings from GET requests. Signed-in same-origin GETs to
// /api/* are relayed as POST /api/_get { path, token }, which the server re-dispatches.
if (typeof window !== 'undefined' && !(window as any).__bpAuthFetch) {
  (window as any).__bpAuthFetch = true;
  const orig = window.fetch.bind(window);
  window.fetch = (input: any, init: RequestInit = {}) => {
    try {
      let url = typeof input === 'string' ? input : input?.url || '';
      if (url.startsWith(window.location.origin)) url = url.slice(window.location.origin.length);
      const method = String(init.method || (typeof input !== 'string' && input?.method) || 'GET').toUpperCase();
      if (url.startsWith('/api/') && method === 'GET' && init.headers) {
        const h = new Headers(init.headers);
        const auth = h.get('Authorization');
        if (auth) {
          return orig('/api/_get', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: auth },
            body: JSON.stringify({ path: url, token: auth.replace(/^Bearer\s+/i, '') }), signal: init.signal });
        }
      }
    } catch { /* fall through */ }
    return orig(input, init);
  };
}
// In-memory auth store (works in all environments including sandboxed iframes)
let _token = '';
let _adminToken = (() => { try { return sessionStorage.getItem('bp_admin') || ''; } catch { return ''; } })();

export function setToken(t: string) { _token = t; }
export function getToken() { return _token; }
export function setAdminToken(t: string) { _adminToken = t; try { t ? sessionStorage.setItem('bp_admin', t) : sessionStorage.removeItem('bp_admin'); } catch { /* sandboxed */ } }
export function getAdminToken() { return _adminToken; }
export function clearTokens() { _token = ''; setAdminToken(''); }

export async function apiFetch(path: string, opts: RequestInit = {}) {
  const token = getToken() || getAdminToken();
  const headers: any = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...opts, headers });
  return res;
}

export async function login(domain: string, password: string, totpCode?: string) {
  const res = await fetch(`${API_BASE}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: domain, password, ...(totpCode ? { totpCode } : {}) }),
  });
  if (res.status === 202) throw new Error('requires2FA');
  if (!res.ok) throw new Error((await res.json()).error);
  return res.json();
}

export async function adminLogin(password: string) {
  const res = await fetch(`${API_BASE}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  if (!res.ok) throw new Error((await res.json()).error);
  return res.json();
}

// Fire-and-forget portal activity event (tab views, resource opens etc.)
export function track(event: string, detail: string = '') {
  if (!getToken()) return;
  apiFetch('/api/activity', { method: 'POST', body: JSON.stringify({ event, detail }) }).catch(() => {});
}
