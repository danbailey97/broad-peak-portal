export const API_BASE = import.meta.env.VITE_API_BASE || '';

// The portal domain sits behind CloudFront, which drops the Authorization header on
// GET requests. Copy it into X-Auth-Token on every same-origin request so the server
// still sees who is signed in.
if (typeof window !== 'undefined' && !(window as any).__bpAuthFetch) {
  (window as any).__bpAuthFetch = true;
  const orig = window.fetch.bind(window);
  window.fetch = (input: any, init: RequestInit = {}) => {
    try {
      const url = typeof input === 'string' ? input : input?.url || '';
      const sameOrigin = url.startsWith('/') || url.startsWith(window.location.origin);
      if (sameOrigin && init.headers) {
        const h = new Headers(init.headers);
        const auth = h.get('Authorization');
        if (auth && !h.has('X-Auth-Token')) { h.set('X-Auth-Token', auth.replace(/^Bearer\s+/i, '')); init = { ...init, headers: h }; }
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
