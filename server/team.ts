// Team admin features: demo mode (TEST Company), customer invites, Active Projects.
import type { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuid } from 'uuid';
import db from './db.js';
import { getAllCustomers, getCustomerByDomain } from './salesforce.js';
import { generateResetToken, hasCustomPassword, isTotpEnabled } from './auth.js';
import { TEST_DOMAIN, TEST_EMAIL, TEST_NAME, TEST_ACCOUNT_NAME, TEST_USERS } from './demo.js';

export const PROJECT_STAGES = ['POC', 'Commercial Approval', 'Renewal'];
const PORTAL_URL = process.env.PORTAL_URL || 'https://portal.broadpeakcyber.com';
const INVITE_EXPIRY_MINUTES = 7 * 24 * 60; // invite / reset links last 7 days
const FD_EMAIL_CONFIG_ID = Number(process.env.FRESHDESK_EMAIL_CONFIG_ID || 202000024675);

// Active Projects is only switched on for the admin demo account until it is rolled out.
// Set ACTIVE_PROJECTS_ALL=1 on the server to show it to every customer.
export function projectsEnabled(domain: string | null | undefined) {
  return process.env.ACTIVE_PROJECTS_ALL === '1' || String(domain || '').toLowerCase() === TEST_DOMAIN;
}

// Project files live next to the database (Render persistent disk), not in the ephemeral app folder
const DB_DIR = path.dirname(process.env.DB_PATH || path.join(process.env.NODE_ENV === 'production' ? '/data' : process.cwd(), 'data.db'));
export const PROJECT_FILES_DIR = path.join(DB_DIR, 'project-files');
if (!fs.existsSync(PROJECT_FILES_DIR)) fs.mkdirSync(PROJECT_FILES_DIR, { recursive: true });
const projectUpload = multer({
  storage: multer.diskStorage({
    destination: PROJECT_FILES_DIR,
    filename: (_, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/[^A-Za-z0-9._-]+/g, '_')}`),
  }),
  limits: { fileSize: 50 * 1024 * 1024 },
});

type Deps = {
  requireAdmin: any;
  sessionRow: (req: any) => { domain: string; user_email: string | null } | null;
  logActivity: (domain: string, event: string, detail?: any, userEmail?: string | null) => void;
  directFetch: any;
  fetchOpts: () => any;
  FD_DOMAIN: string;
  FD_AUTH: string;
};

function isAdminReq(req: any) {
  const token = String(req.headers.authorization || '').replace('Bearer ', '');
  if (!token.startsWith('admin_')) return false;
  return !!db.prepare('SELECT token FROM admin_sessions WHERE token = ?').get(token);
}

const esc = (s: any) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));

function vidyardId(url: string | null | undefined): string | null {
  if (!url) return null;
  const m = String(url).match(/vidyard\.com\/(?:watch\/|share\/|embed\/v4\/|)([A-Za-z0-9_-]{10,})/i);
  return m ? m[1] : null;
}
function driveId(url: string): string | null {
  const m = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([A-Za-z0-9_-]{10,})/) || url.match(/docs\.google\.com\/(?:document|presentation|spreadsheets)\/d\/([A-Za-z0-9_-]{10,})/);
  return m ? m[1] : null;
}
const isPdfName = (n: string | null | undefined) => /\.pdf$/i.test(String(n || ''));
const isImageName = (n: string | null | undefined) => /\.(png|jpe?g|gif|webp)$/i.test(String(n || ''));

function projectOut(r: any) {
  const vid = vidyardId(r.vidyard_link);
  return {
    id: r.id, name: r.name, stage: r.stage, closeDate: r.close_date,
    projectText: r.project_text || '',
    vidyardLink: r.vidyard_link || null,
    vidyardId: vid,
    vidyardThumb: vid ? `https://play.vidyard.com/${vid}.jpg` : null,
    docusignLink: r.docusign_link || null,
    proposalLink: r.proposal_link || null,
    proposalFile: r.proposal_file ? `/project-files/${encodeURIComponent(r.proposal_file)}` : null,
    proposalFileName: r.proposal_file_name || null,
    proposalIsPdf: r.proposal_file ? isPdfName(r.proposal_file) : false,
    proposalIsImage: r.proposal_file ? isImageName(r.proposal_file) : false,
    renewalProducts: r.renewal_products ? JSON.parse(r.renewal_products) : [],
    renewalExpires: r.renewal_expires || null,
    source: r.source,
    updatedAt: r.updated_at,
  };
}

// ── Link previews (thumbnails) — only ever for links saved on a project ──
const previewCache = new Map<string, { at: number; data: any }>();
async function linkPreview(url: string, deps: Deps): Promise<{ image?: string; pdf?: boolean; title?: string }> {
  const hit = previewCache.get(url);
  if (hit && Date.now() - hit.at < 6 * 3600e3) return hit.data;
  let data: any = {};
  try {
    if (!/^https:\/\//i.test(url)) throw new Error('https only');
    const gid = driveId(url);
    if (gid) data = { image: `https://drive.google.com/thumbnail?id=${gid}&sz=w800` };
    else {
      const r = await deps.directFetch(url, { redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (BroadPeakPortal link preview)' }, signal: AbortSignal.timeout(8000), ...deps.fetchOpts() });
      const ct = String(r.headers.get('content-type') || '');
      if (ct.includes('application/pdf')) data = { pdf: true };
      else if (ct.startsWith('image/')) data = { image: url };
      else if (ct.includes('text/html')) {
        const html = (await r.text()).slice(0, 300000);
        const meta = (prop: string) => {
          const re = new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]*>`, 'i');
          const tag = html.match(re)?.[0];
          return tag?.match(/content=["']([^"']+)["']/i)?.[1] || null;
        };
        let img = meta('og:image') || meta('twitter:image');
        if (img && !/^https?:/i.test(img)) img = new URL(img, r.url || url).toString();
        data = { image: img || undefined, title: meta('og:title') || html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim() };
      }
    }
  } catch { data = {}; }
  previewCache.set(url, { at: Date.now(), data });
  return data;
}

// ── Email: Resend if configured, otherwise a Freshdesk outbound email (closed ticket) ──
async function sendPortalEmail(deps: Deps, to: string, subject: string, html: string): Promise<{ ok: boolean; method: string; error?: string }> {
  if (process.env.EMAIL_DRY_RUN === '1') {
    console.log('EMAIL_DRY_RUN', { to, subject });
    return { ok: true, method: 'dry-run' };
  }
  const RESEND_KEY = process.env.RESEND_API_KEY || '';
  try {
    if (RESEND_KEY) {
      const r = await deps.directFetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: process.env.PORTAL_EMAIL_FROM || 'Broad Peak Cyber <portal@broadpeakcyber.com>', to: [to], subject, html }),
        ...deps.fetchOpts(),
      });
      if (!r.ok) throw new Error(await r.text());
      return { ok: true, method: 'resend' };
    }
    const r = await deps.directFetch(`https://${deps.FD_DOMAIN}.freshdesk.com/api/v2/tickets/outbound_email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Basic ${deps.FD_AUTH}` },
      body: JSON.stringify({ email: to, subject, description: html, email_config_id: FD_EMAIL_CONFIG_ID, status: 5, priority: 1, tags: ['portal', 'portal-invite'] }),
      ...deps.fetchOpts(),
    });
    if (!r.ok) throw new Error(await r.text());
    return { ok: true, method: 'freshdesk' };
  } catch (e: any) {
    console.error('Portal email error', e);
    return { ok: false, method: RESEND_KEY ? 'resend' : 'freshdesk', error: String(e?.message || e).slice(0, 300) };
  }
}

function inviteHtml(name: string, loginEmail: string, accountName: string, link: string, kind: 'invite' | 'reset') {
  const first = esc(String(name || '').split(' ')[0] || 'there');
  const intro = kind === 'invite'
    ? `Your Broad Peak Customer Portal account for <strong>${esc(accountName)}</strong> is ready. The portal shows your security services, renewal dates, technical support, reports and resources in one place.`
    : `We've received a request to reset your Broad Peak Customer Portal password for <strong>${esc(accountName)}</strong>.`;
  return `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;color:#1f2937;font-size:14px;line-height:1.6">
  <img src="${PORTAL_URL}/logo-black-text.jpg" alt="Broad Peak Cyber" style="height:36px;margin-bottom:16px" />
  <p>Hi ${first},</p>
  <p>${intro}</p>
  <p><strong>Your sign-in email:</strong> ${esc(loginEmail)}</p>
  <p style="margin:24px 0"><a href="${link}" style="background:linear-gradient(135deg,#C65793,#4494D1);background-color:#C65793;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:bold;display:inline-block">${kind === 'invite' ? 'Set your password' : 'Reset your password'}</a></p>
  <p>This link works for 7 days. After setting your password, sign in any time at <a href="${PORTAL_URL}">${PORTAL_URL.replace(/^https:\/\//, '')}</a>.</p>
  <p>If you weren't expecting this email, you can ignore it or reply and our team will help.</p>
  <p>Kind regards,<br/>The Broad Peak Cyber team</p>
</div>`;
}

// ── Demo data for TEST Company ──
export function seedDemoProjects() {
  const has = db.prepare('SELECT COUNT(*) n FROM portal_projects WHERE domain = ?').get(TEST_DOMAIN) as any;
  if (has.n > 0) return;
  const now = new Date().toISOString();
  const iso = (d: number) => { const x = new Date(); x.setUTCDate(x.getUTCDate() + d); return x.toISOString().slice(0, 10); };
  // Copy the bundled sample proposal onto the persistent disk
  let proposalFile: string | null = null;
  try {
    const src = [path.join(process.cwd(), 'server', 'assets', 'sample-proposal.pdf'), path.join(process.cwd(), 'dist', 'assets-server', 'sample-proposal.pdf')].find(p => fs.existsSync(p));
    if (src) { proposalFile = 'sample-proposal-test-company.pdf'; fs.copyFileSync(src, path.join(PROJECT_FILES_DIR, proposalFile)); }
  } catch (e) { console.error('sample proposal copy failed', e); }
  const ins = db.prepare(`INSERT INTO portal_projects (id, domain, name, stage, close_date, project_text, vidyard_link, docusign_link, proposal_link, proposal_file, proposal_file_name, renewal_products, renewal_expires, source, updated_at)
    VALUES (@id, @domain, @name, @stage, @close_date, @project_text, @vidyard_link, @docusign_link, @proposal_link, @proposal_file, @proposal_file_name, @renewal_products, @renewal_expires, 'demo', @updated_at)`);
  const base = { domain: TEST_DOMAIN, vidyard_link: null, docusign_link: null, proposal_link: null, proposal_file: null, proposal_file_name: null, renewal_products: null, renewal_expires: null, updated_at: now };
  ins.run({ ...base, id: `proj_${uuid()}`, name: 'Arctic Wolf Managed Detection & Response', stage: 'POC', close_date: iso(45),
    project_text: 'A 30-day proof of concept of Arctic Wolf MDR across your Microsoft 365 tenant and on-premise servers. The proposal sets out the scope, success criteria and the weekly check-ins we will run with your IT team. Watch the short video for a walkthrough, then review and sign the statement of works to start the POC.',
    vidyard_link: 'https://share.vidyard.com/watch/aQsKNapQgtjwTk94jGjDwi', docusign_link: 'https://www.docusign.com/', proposal_file: proposalFile, proposal_file_name: proposalFile ? 'Arctic Wolf MDR - Proposal.pdf' : null });
  ins.run({ ...base, id: `proj_${uuid()}`, name: 'Barracuda Email Protection', stage: 'Commercial Approval', close_date: iso(21),
    project_text: 'Commercial proposal for Barracuda Email Protection (cloud), covering 450 mailboxes on a 36-month term. Pricing, licence breakdown and onboarding plan are in the proposal document.',
    docusign_link: 'https://www.docusign.com/', proposal_file: proposalFile, proposal_file_name: proposalFile ? 'Barracuda Email Protection - Proposal.pdf' : null });
  ins.run({ ...base, id: `proj_${uuid()}`, name: 'Boxphish Security Awareness — Renewal', stage: 'Renewal', close_date: iso(60),
    project_text: 'Your Boxphish security awareness training subscription is coming up for renewal. Your account manager will be in touch with renewal options.',
    renewal_products: JSON.stringify([{ name: 'Boxphish Security Awareness', vendor: 'Boxphish' }]), renewal_expires: iso(75) });
}

export function mountTeam(router: Router, deps: Deps) {
  const { requireAdmin } = deps;
  seedDemoProjects();

  // ── Demo mode: open the customer portal as TEST Company ──
  router.post('/api/admin/demo-session', requireAdmin, async (_req: any, res: any) => {
    const customer = await getCustomerByDomain(TEST_DOMAIN);
    if (!customer) return res.status(500).json({ error: 'Demo data unavailable' });
    const token = `cust_${uuid()}`;
    db.prepare('INSERT OR REPLACE INTO customer_sessions (token, domain, created_at, user_email) VALUES (?, ?, ?, ?)').run(token, TEST_DOMAIN, new Date().toISOString(), TEST_EMAIL);
    res.json({ token, domain: TEST_DOMAIN, accountName: TEST_ACCOUNT_NAME, userEmail: TEST_EMAIL, userName: TEST_NAME, mustChangePassword: false });
  });

  // ── Customers: accounts, their contacts, the address invites go to ──
  router.get('/api/admin/customers', requireAdmin, async (_req: any, res: any) => {
    const customers = await getAllCustomers();
    const contacts = db.prepare('SELECT email, name, domain, account_name FROM portal_contacts ORDER BY name').all() as any[];
    for (const [email, u] of Object.entries(TEST_USERS)) contacts.push({ email, name: `${(u as any).name}`, domain: (u as any).domain, account_name: (u as any).accountName });
    const ov = db.prepare('SELECT send_to FROM contact_overrides WHERE email = ?');
    const lastLogin = db.prepare("SELECT MAX(ts) t FROM activity_log WHERE user_email = ? AND event = 'login'");
    const lastInvite = db.prepare('SELECT kind, send_to, sent_at, status FROM invite_log WHERE email = ? ORDER BY id DESC LIMIT 1');
    const byDomain = new Map<string, any[]>();
    for (const c of contacts) {
      const row = {
        email: c.email, name: c.name,
        sendTo: (ov.get(c.email) as any)?.send_to || c.email,
        overridden: !!ov.get(c.email),
        passwordSet: hasCustomPassword(c.email), twoFactor: isTotpEnabled(c.email),
        lastLogin: (lastLogin.get(c.email) as any)?.t || null,
        lastInvite: lastInvite.get(c.email) || null,
      };
      const d = String(c.domain || '').toLowerCase();
      if (!byDomain.has(d)) byDomain.set(d, []);
      byDomain.get(d)!.push(row);
    }
    const out = customers.map((c: any) => ({
      domain: c.domain, accountName: c.accountName,
      accountOwner: c.accountOwner?.name || null,
      activeServices: (c.grid || []).filter((g: any) => g.status === 'active').length,
      contacts: byDomain.get(String(c.domain || '').toLowerCase()) || [],
    })).sort((a: any, b: any) => String(a.accountName).localeCompare(String(b.accountName)));
    res.json(out);
  });

  router.put('/api/admin/customers/contact', requireAdmin, (req: any, res: any) => {
    const email = String(req.body?.email || '').toLowerCase().trim();
    const sendTo = String(req.body?.sendTo || '').toLowerCase().trim();
    if (!email) return res.status(400).json({ error: 'Missing contact' });
    if (!sendTo || sendTo === email) {
      db.prepare('DELETE FROM contact_overrides WHERE email = ?').run(email);
      return res.json({ ok: true, sendTo: email });
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(sendTo)) return res.status(400).json({ error: 'Please enter a valid email address' });
    db.prepare('INSERT OR REPLACE INTO contact_overrides (email, send_to, updated_at) VALUES (?, ?, ?)').run(email, sendTo, new Date().toISOString());
    res.json({ ok: true, sendTo });
  });

  router.post('/api/admin/customers/send-invite', requireAdmin, async (req: any, res: any) => {
    const email = String(req.body?.email || '').toLowerCase().trim();
    const kind: 'invite' | 'reset' = req.body?.kind === 'reset' ? 'reset' : 'invite';
    const c = (db.prepare('SELECT email, name, domain, account_name FROM portal_contacts WHERE email = ?').get(email) as any)
      || (TEST_USERS[email] ? { email, name: TEST_USERS[email].name, domain: TEST_USERS[email].domain, account_name: TEST_USERS[email].accountName } : null);
    if (!c) return res.status(404).json({ error: 'Contact not found' });
    const sendTo = (db.prepare('SELECT send_to FROM contact_overrides WHERE email = ?').get(email) as any)?.send_to || email;
    const token = generateResetToken(email, INVITE_EXPIRY_MINUTES);
    const link = `${PORTAL_URL}/#reset?token=${token}`;
    const subject = kind === 'invite' ? 'Your Broad Peak Customer Portal login' : 'Reset your Broad Peak Customer Portal password';
    const r = await sendPortalEmail(deps, sendTo, subject, inviteHtml(c.name, email, c.account_name || c.domain, link, kind));
    db.prepare('INSERT INTO invite_log (email, send_to, kind, method, status, sent_at) VALUES (?, ?, ?, ?, ?, ?)').run(email, sendTo, kind, r.method, r.ok ? 'sent' : 'failed', new Date().toISOString());
    if (r.ok) deps.logActivity(c.domain, kind === 'invite' ? 'portal_invite_sent' : 'password_reset_email_sent', sendTo, email);
    if (!r.ok) return res.status(502).json({ error: 'The email could not be sent', detail: r.error });
    res.json({ ok: true, sentTo: sendTo, method: r.method });
  });

  // ── Active Projects (customer) ──
  router.get('/api/projects', (req: any, res: any) => {
    const row = deps.sessionRow(req);
    if (!row) return res.status(401).json({ error: 'Unauthorised' });
    if (!projectsEnabled(row.domain)) return res.json({ enabled: false, projects: [] });
    const rows = db.prepare(`SELECT * FROM portal_projects WHERE domain = ? AND stage IN ('POC','Commercial Approval','Renewal')
      ORDER BY CASE stage WHEN 'Commercial Approval' THEN 1 WHEN 'POC' THEN 2 ELSE 3 END, close_date`).all(row.domain);
    res.json({ enabled: true, projects: rows.map(projectOut) });
  });

  function canSeeProject(req: any, p: any) {
    if (isAdminReq(req)) return true;
    const row = deps.sessionRow(req);
    return !!row && row.domain === p.domain && projectsEnabled(row.domain);
  }

  // Thumbnail info for a saved link (proposal or docusign)
  router.get('/api/projects/:id/preview/:kind', async (req: any, res: any) => {
    const p = db.prepare('SELECT * FROM portal_projects WHERE id = ?').get(req.params.id) as any;
    if (!p || !canSeeProject(req, p)) return res.status(404).json({});
    const url = req.params.kind === 'docusign' ? p.docusign_link : req.params.kind === 'proposal' ? p.proposal_link : null;
    if (!url) return res.json({});
    const prev = await linkPreview(url, deps);
    res.json({ ...prev, pdfUrl: prev.pdf ? `/api/projects/${p.id}/link-pdf/${req.params.kind}` : undefined });
  });

  // Streams a linked PDF so the browser can draw its first page
  router.get('/api/projects/:id/link-pdf/:kind', async (req: any, res: any) => {
    const p = db.prepare('SELECT * FROM portal_projects WHERE id = ?').get(req.params.id) as any;
    if (!p || !canSeeProject(req, p)) return res.status(404).end();
    const url = req.params.kind === 'docusign' ? p.docusign_link : p.proposal_link;
    if (!url || !/^https:\/\//i.test(url)) return res.status(404).end();
    try {
      const r = await deps.directFetch(url, { redirect: 'follow', signal: AbortSignal.timeout(15000), ...deps.fetchOpts() });
      if (!String(r.headers.get('content-type') || '').includes('pdf')) return res.status(415).end();
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length > 30 * 1024 * 1024) return res.status(413).end();
      res.setHeader('Content-Type', 'application/pdf');
      res.send(buf);
    } catch { res.status(502).end(); }
  });

  router.get('/project-files/:name', (req: any, res: any) => {
    const name = path.basename(String(req.params.name));
    const p = db.prepare('SELECT domain FROM portal_projects WHERE proposal_file = ?').get(name) as any;
    if (!p) return res.status(404).end();
    const f = path.join(PROJECT_FILES_DIR, name);
    if (!fs.existsSync(f)) return res.status(404).end();
    res.sendFile(f);
  });

  // ── Active Projects (admin) ──
  router.get('/api/admin/projects', requireAdmin, (req: any, res: any) => {
    const domain = String(req.query.domain || TEST_DOMAIN).toLowerCase();
    const rows = db.prepare('SELECT * FROM portal_projects WHERE domain = ? ORDER BY close_date').all(domain);
    res.json(rows.map(projectOut));
  });

  router.post('/api/admin/projects', requireAdmin, projectUpload.single('proposal'), (req: any, res: any) => {
    const b = req.body || {};
    const stage = String(b.stage || '');
    if (!PROJECT_STAGES.includes(stage)) return res.status(400).json({ error: 'Stage must be POC, Commercial Approval or Renewal' });
    if (!String(b.name || '').trim()) return res.status(400).json({ error: 'Project name is required' });
    const clean = (v: any) => { const s = String(v ?? '').trim(); return s || null; };
    for (const k of ['vidyard_link', 'docusign_link', 'proposal_link']) {
      const v = clean(b[k]);
      if (v && !/^https:\/\//i.test(v)) return res.status(400).json({ error: 'Links must start with https://' });
    }
    const id = clean(b.id) || `proj_${uuid()}`;
    const existing = db.prepare('SELECT * FROM portal_projects WHERE id = ?').get(id) as any;
    let proposal_file = existing?.proposal_file || null;
    let proposal_file_name = existing?.proposal_file_name || null;
    if (req.file) { proposal_file = req.file.filename; proposal_file_name = req.file.originalname; }
    if (b.remove_proposal_file === '1' && !req.file) { proposal_file = null; proposal_file_name = null; }
    const products = clean(b.renewal_products);
    db.prepare(`INSERT OR REPLACE INTO portal_projects (id, domain, name, stage, close_date, project_text, vidyard_link, docusign_link, proposal_link, proposal_file, proposal_file_name, renewal_products, renewal_expires, source, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      id, String(b.domain || existing?.domain || TEST_DOMAIN).toLowerCase(), String(b.name).trim(), stage, clean(b.close_date), clean(b.project_text),
      clean(b.vidyard_link), clean(b.docusign_link), clean(b.proposal_link), proposal_file, proposal_file_name,
      products ? JSON.stringify(products.split(',').map((n: string) => ({ name: n.trim() })).filter((x: any) => x.name)) : null,
      clean(b.renewal_expires), existing?.source || 'manual', new Date().toISOString());
    for (const k of ['docusign', 'proposal']) previewCache.delete(String(b[`${k}_link`] || ''));
    res.json(projectOut(db.prepare('SELECT * FROM portal_projects WHERE id = ?').get(id)));
  });

  router.delete('/api/admin/projects/:id', requireAdmin, (req: any, res: any) => {
    db.prepare('DELETE FROM portal_projects WHERE id = ?').run(req.params.id);
    res.json({ ok: true });
  });

  // Salesforce sync (daily refresh): upsert open opportunities in the three stages.
  // Admin-uploaded proposal files are kept; anything no longer open is removed.
  router.post('/api/admin/seed-projects', (req: any, res: any) => {
    if ((req.headers['x-seed-secret'] || '') !== (process.env.SEED_SECRET || 'bpseed2026')) return res.status(401).json({ error: 'Unauthorised' });
    const records: any[] = Array.isArray(req.body?.projects) ? req.body.projects : [];
    const now = new Date().toISOString();
    const keep = new Set<string>();
    const tx = db.transaction(() => {
      for (const r of records) {
        if (!r.id || !r.domain || !PROJECT_STAGES.includes(r.stage)) continue;
        keep.add(r.id);
        const ex = db.prepare('SELECT proposal_file, proposal_file_name FROM portal_projects WHERE id = ?').get(r.id) as any;
        db.prepare(`INSERT OR REPLACE INTO portal_projects (id, domain, name, stage, close_date, project_text, vidyard_link, docusign_link, proposal_link, proposal_file, proposal_file_name, renewal_products, renewal_expires, source, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'salesforce', ?)`).run(
          r.id, String(r.domain).toLowerCase(), r.name, r.stage, r.closeDate || null, r.projectText || null, r.vidyardLink || null, r.docusignLink || null,
          r.proposalLink || null, ex?.proposal_file || null, ex?.proposal_file_name || null,
          r.renewalProducts ? JSON.stringify(r.renewalProducts) : null, r.renewalExpires || null, now);
      }
      const sfRows = db.prepare("SELECT id FROM portal_projects WHERE source = 'salesforce'").all() as any[];
      for (const s of sfRows) if (!keep.has(s.id)) db.prepare('DELETE FROM portal_projects WHERE id = ?').run(s.id);
    });
    tx();
    res.json({ ok: true, upserted: keep.size });
  });
}
