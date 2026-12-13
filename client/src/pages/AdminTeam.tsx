import { useState, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch, getAdminToken, adminLogin, setAdminToken } from '../lib/api';
import { Loader2, Mail, Pencil, Check, X, Send, Plus, Trash2, Upload, ChevronDown, ChevronUp, Lock } from 'lucide-react';

const inputCls = 'bg-[#f9fafb] border border-[#e5e7eb] rounded-[10px] px-3 py-2 text-sm text-[#1f2937] placeholder-[#9ca3af] focus:outline-none focus:border-[#4494D1] w-full';
const fmt = (t: string | null) => t ? new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—';

// ── Team sign-in ──
export function AdminLogin({ onDone, onBack }: { onDone: () => void; onBack: () => void }) {
  const [pwd, setPwd] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setBusy(true);
    try { const r = await adminLogin(pwd); setAdminToken(r.token); onDone(); }
    catch (e: any) { setErr(e.message || 'Sign-in failed'); }
    setBusy(false);
  }
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f0f2f5] px-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-white rounded-2xl border border-[#e5e7eb] shadow-[0_8px_24px_rgba(0,0,0,0.08)] p-6 flex flex-col gap-4" data-testid="admin-login-form">
        <img src="/logo-black-text.jpg" alt="Broad Peak Cyber" className="h-9 object-contain self-start" />
        <div>
          <h1 className="text-lg font-bold text-[#1f2937]">Team admin sign-in</h1>
          <p className="text-xs text-[#6b7280] mt-1">For Broad Peak staff. Use the team admin password.</p>
        </div>
        <div className="relative">
          <Lock className="w-4 h-4 text-[#9ca3af] absolute left-3 top-1/2 -translate-y-1/2" />
          <input type="password" autoFocus value={pwd} onChange={e => setPwd(e.target.value)} placeholder="Admin password" data-testid="input-admin-password" className={`${inputCls} pl-9 py-2.5`} />
        </div>
        {err && <p className="text-xs text-[#dc2626]">{err}</p>}
        <button disabled={!pwd || busy} data-testid="button-admin-signin" className="gradient-cta text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-40 flex items-center justify-center gap-2">
          {busy && <Loader2 className="w-4 h-4 animate-spin" />} Sign in
        </button>
        <button type="button" onClick={onBack} className="text-xs text-[#6b7280] hover:text-[#1f2937]">Back to customer sign-in</button>
      </form>
    </div>
  );
}

// ── Customers: every account, its contacts, where the invite goes ──
function ContactRow({ c, onMsg }: { c: any; onMsg: (m: string, ok?: boolean) => void }) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(c.sendTo);
  const [busy, setBusy] = useState<'' | 'save' | 'invite' | 'reset'>('');
  async function save() {
    setBusy('save');
    const r = await apiFetch('/api/admin/customers/contact', { method: 'PUT', body: JSON.stringify({ email: c.email, sendTo: val }) });
    const j = await r.json(); setBusy('');
    if (!r.ok) return onMsg(j.error || 'Could not save', false);
    setEditing(false); onMsg(`Emails for ${c.name || c.email} will go to ${j.sendTo}.`);
    qc.invalidateQueries({ queryKey: ['/api/admin/customers'] });
  }
  async function send(kind: 'invite' | 'reset') {
    const what = kind === 'invite' ? 'a portal login email' : 'a password reset email';
    if (!confirm(`Send ${what} to ${c.sendTo}?\n\nIt includes a link to set a password for ${c.email}. The link works for 7 days.`)) return;
    setBusy(kind);
    const r = await apiFetch('/api/admin/customers/send-invite', { method: 'POST', body: JSON.stringify({ email: c.email, kind }) });
    const j = await r.json(); setBusy('');
    onMsg(r.ok ? `${kind === 'invite' ? 'Login' : 'Reset'} email sent to ${j.sentTo}.` : (j.error || 'Email failed'), r.ok);
    qc.invalidateQueries({ queryKey: ['/api/admin/customers'] });
  }
  return (
    <tr className="border-b border-[#f3f4f6] align-top" data-testid={`row-contact-${c.email}`}>
      <td className="py-2 pr-3">
        <div className="font-medium text-[#1f2937]">{c.name || '—'}</div>
        <div className="text-xs text-[#6b7280]">Signs in as {c.email}</div>
      </td>
      <td className="py-2 pr-3 min-w-[220px]">
        {editing ? (
          <div className="flex items-center gap-1">
            <input value={val} onChange={e => setVal(e.target.value)} className={inputCls} data-testid={`input-sendto-${c.email}`} />
            <button onClick={save} disabled={busy === 'save'} className="p-1.5 text-[#166534] hover:bg-[#f0fdf4] rounded" title="Save"><Check className="w-4 h-4" /></button>
            <button onClick={() => { setEditing(false); setVal(c.sendTo); }} className="p-1.5 text-[#6b7280] hover:bg-[#f3f4f6] rounded" title="Cancel"><X className="w-4 h-4" /></button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-[#9ca3af] flex-shrink-0" />
            <span className={c.overridden ? 'text-[#a8407a] font-medium' : 'text-[#374151]'}>{c.sendTo}</span>
            <button onClick={() => setEditing(true)} className="p-1 text-[#9ca3af] hover:text-[#4494D1]" title="Change email address" data-testid={`button-edit-sendto-${c.email}`}><Pencil className="w-3.5 h-3.5" /></button>
          </div>
        )}
        {c.overridden && !editing && <div className="text-[11px] text-[#9ca3af] mt-0.5">Changed from the Salesforce address</div>}
      </td>
      <td className="py-2 pr-3 text-xs text-[#4b5563] whitespace-nowrap">
        <div>Password: {c.passwordSet ? <span className="text-[#166534]">Set</span> : <span className="text-[#9ca3af]">Not set</span>}{c.twoFactor ? ' · 2FA' : ''}</div>
        <div>Last login: {fmt(c.lastLogin)}</div>
        {c.lastInvite && <div>Last email: {c.lastInvite.kind === 'invite' ? 'login' : 'reset'} {fmt(c.lastInvite.sent_at)}{c.lastInvite.status === 'failed' ? ' (failed)' : ''}</div>}
      </td>
      <td className="py-2 text-right whitespace-nowrap">
        <div className="flex flex-col items-end gap-1">
          <button onClick={() => send('invite')} disabled={!!busy} data-testid={`button-invite-${c.email}`} className="text-xs font-semibold text-white gradient-cta px-2.5 py-1.5 rounded-lg flex items-center gap-1 disabled:opacity-40">
            {busy === 'invite' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />} Send login email
          </button>
          <button onClick={() => send('reset')} disabled={!!busy} data-testid={`button-resetmail-${c.email}`} className="text-xs font-medium text-[#C65793] hover:underline disabled:opacity-40">
            {busy === 'reset' ? 'Sending…' : 'Send password reset'}
          </button>
        </div>
      </td>
    </tr>
  );
}

export function Customers() {
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState<{ t: string; ok: boolean } | null>(null);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const { data = [], isLoading } = useQuery<any[]>({ queryKey: ['/api/admin/customers'], queryFn: () => apiFetch('/api/admin/customers').then(r => r.json()) });
  const list = data.filter(a => !q || `${a.accountName} ${a.domain} ${a.contacts.map((c: any) => `${c.name} ${c.email} ${c.sendTo}`).join(' ')}`.toLowerCase().includes(q.toLowerCase()));
  const totalContacts = data.reduce((n, a) => n + a.contacts.length, 0);
  return (
    <div className="pt-4 flex flex-col gap-3">
      <p className="text-xs text-[#6b7280]">{data.length} customer accounts · {totalContacts} contacts with portal access. Login emails contain a link to set a password (valid 7 days). Change the address an email goes to with the pencil; the person still signs in with their Salesforce email.</p>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search account, name or email" className={inputCls} data-testid="input-customer-search" />
      {msg && <p className={`text-xs ${msg.ok ? 'text-[#166534]' : 'text-[#dc2626]'}`} data-testid="text-customer-msg">{msg.t}</p>}
      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
        <div className="flex flex-col gap-2">
          {list.map(a => {
            const isOpen = open[a.domain] ?? !!q;
            return (
              <div key={a.domain} className="border border-[#e5e7eb] rounded-xl overflow-hidden" data-testid={`customer-${a.domain}`}>
                <button onClick={() => setOpen(o => ({ ...o, [a.domain]: !isOpen }))} className="w-full flex items-center gap-3 px-4 py-2.5 bg-[#f9fafb] hover:bg-[#f3f4f6] text-left">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-[#1f2937] truncate">{a.accountName}</div>
                    <div className="text-xs text-[#6b7280] truncate">{a.domain}{a.accountOwner ? ` · ${a.accountOwner}` : ''} · {a.activeServices} active services</div>
                  </div>
                  <span className="text-xs text-[#6b7280] whitespace-nowrap">{a.contacts.length} contact{a.contacts.length === 1 ? '' : 's'}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-[#9ca3af]" /> : <ChevronDown className="w-4 h-4 text-[#9ca3af]" />}
                </button>
                {isOpen && (
                  <div className="px-4 pb-2 overflow-x-auto">
                    {a.contacts.length === 0 ? <p className="text-xs text-[#9ca3af] py-3">No contacts with an email on this Salesforce account yet.</p> : (
                      <table className="w-full text-sm">
                        <thead><tr className="text-left text-xs text-[#6b7280] border-b border-[#e5e7eb]">
                          <th className="py-2 pr-3">Contact</th><th className="py-2 pr-3">Emails go to</th><th className="py-2 pr-3">Status</th><th className="py-2"></th></tr></thead>
                        <tbody>{a.contacts.map((c: any) => <ContactRow key={c.email} c={c} onMsg={(t, ok = true) => setMsg({ t, ok })} />)}</tbody>
                      </table>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          {list.length === 0 && <p className="text-xs text-[#9ca3af] py-3">No customers found.</p>}
        </div>
      )}
    </div>
  );
}

// ── Active Projects editor (demo account only for now) ──
const STAGES = ['POC', 'Commercial Approval', 'Renewal'];
const empty = { id: '', name: '', stage: 'POC', close_date: '', project_text: '', proposal_link: '', docusign_link: '', vidyard_link: '', renewal_products: '', renewal_expires: '' };

export function ProjectsEditor({ domain, accountName }: { domain: string; accountName: string }) {
  const qc = useQueryClient();
  const key = ['/api/admin/projects', domain];
  const { data = [], isLoading } = useQuery<any[]>({ queryKey: key, queryFn: () => apiFetch(`/api/admin/projects?domain=${encodeURIComponent(domain)}`).then(r => r.json()) });
  const [form, setForm] = useState<any>(null);
  const [file, setFile] = useState<File | null>(null);
  const [removeFile, setRemoveFile] = useState(false);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function edit(p: any) {
    setErr(''); setFile(null); setRemoveFile(false);
    setForm(p ? {
      id: p.id, name: p.name, stage: p.stage, close_date: p.closeDate || '', project_text: p.projectText || '', proposal_link: p.proposalLink || '',
      docusign_link: p.docusignLink || '', vidyard_link: p.vidyardLink || '', renewal_products: (p.renewalProducts || []).map((x: any) => x.name).join(', '),
      renewal_expires: p.renewalExpires || '', _file: p.proposalFileName,
    } : { ...empty });
  }
  async function save() {
    setSaving(true); setErr('');
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => { if (!k.startsWith('_')) fd.append(k, String(v ?? '')); });
    fd.append('domain', domain);
    if (file) fd.append('proposal', file);
    if (removeFile) fd.append('remove_proposal_file', '1');
    const r = await fetch('/api/admin/projects', { method: 'POST', body: fd, headers: { Authorization: `Bearer ${getAdminToken()}` } });
    const j = await r.json(); setSaving(false);
    if (!r.ok) return setErr(j.error || 'Could not save');
    setForm(null); qc.invalidateQueries({ queryKey: key }); qc.invalidateQueries({ queryKey: ['/api/projects'] });
  }
  async function del(p: any) {
    if (!confirm(`Delete "${p.name}"?`)) return;
    await apiFetch(`/api/admin/projects/${p.id}`, { method: 'DELETE' });
    qc.invalidateQueries({ queryKey: key });
  }
  const F = (k: string) => ({ value: form?.[k] ?? '', onChange: (e: any) => setForm((f: any) => ({ ...f, [k]: e.target.value })) });
  return (
    <div className="pt-4 flex flex-col gap-3">
      <p className="text-xs text-[#6b7280]">Open opportunities in POC, Commercial Approval and Renewal appear in the customer's Active Projects tab. This is only switched on for <strong>{accountName}</strong> (demo mode) until it's rolled out. Once Salesforce is reconnected, the Customer Portal Project Text, Proposal Link, Docusign Link and Vidyard Link fields will sync in, and any proposal you upload here is kept.</p>
      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
        <div className="flex flex-col gap-2">
          {data.map(p => (
            <div key={p.id} className="flex items-center gap-3 p-3 bg-[#f9fafb] rounded-xl border border-[#e5e7eb]" data-testid={`admin-project-${p.id}`}>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-[#1f2937] truncate">{p.name}</div>
                <div className="text-xs text-[#6b7280] truncate">{p.stage} · {p.closeDate || 'no date'} · {[p.proposalFileName ? 'proposal uploaded' : p.proposalLink ? 'proposal link' : null, p.docusignLink ? 'DocuSign' : null, p.vidyardLink ? 'Vidyard' : null].filter(Boolean).join(' · ') || 'no documents'}</div>
              </div>
              <button onClick={() => edit(p)} className="text-xs font-medium text-[#4494D1] hover:underline">Edit</button>
              <button onClick={() => del(p)} className="text-[#dc2626] hover:text-[#991b1b] p-1"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      )}
      {!form && <button onClick={() => edit(null)} className="self-start flex items-center gap-2 px-4 py-2 gradient-cta text-white rounded-xl text-sm font-medium"><Plus className="w-4 h-4" /> Add project</button>}
      {form && (
        <div className="border border-[#e5e7eb] rounded-xl p-4 flex flex-col gap-3 bg-white" data-testid="project-form">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input className={`${inputCls} sm:col-span-2`} placeholder="Project / opportunity name" {...F('name')} data-testid="input-project-name" />
            <select className={inputCls} {...F('stage')} data-testid="select-project-stage">{STAGES.map(s => <option key={s}>{s}</option>)}</select>
          </div>
          <label className="text-xs text-[#6b7280]">{form.stage === 'Renewal' ? 'Renewal due date' : 'Target / close date'}
            <input type="date" className={`${inputCls} mt-1`} {...F('close_date')} /></label>
          <span className="text-xs font-medium text-[#374151] -mb-2">Customer Portal Project Text</span>
          <textarea className={`${inputCls} min-h-[90px]`} placeholder="Customer Portal Project Text — what the customer should know about this project" {...F('project_text')} data-testid="input-project-text" />
          {form.stage === 'Renewal' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input className={inputCls} placeholder="Products renewing (comma separated)" {...F('renewal_products')} />
              <label className="text-xs text-[#6b7280]">Current subscription ends<input type="date" className={`${inputCls} mt-1`} {...F('renewal_expires')} /></label>
            </div>
          )}
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[#374151]">Proposal</span>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center gap-2 px-3 py-2 bg-[#f9fafb] text-[#6b7280] rounded-[10px] text-sm border border-[#e5e7eb] hover:bg-[#f3f4f6]">
                <Upload className="w-4 h-4" /> {file ? file.name : form._file && !removeFile ? `Replace ${form._file}` : 'Upload latest proposal (PDF best)'}
              </button>
              <input ref={fileRef} type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.docx,.pptx" className="hidden" onChange={e => { setFile(e.target.files?.[0] || null); setRemoveFile(false); }} data-testid="input-proposal-file" />
              {form._file && !file && !removeFile && <button type="button" onClick={() => setRemoveFile(true)} className="text-xs text-[#dc2626] hover:underline">Remove uploaded file</button>}
            </div>
            <input className={inputCls} placeholder="…or Proposal Link (https://)" {...F('proposal_link')} aria-label="Proposal Link" />
            <span className="text-[11px] text-[#9ca3af]">An uploaded PDF shows its first page as the thumbnail. If both are set, the uploaded file is used.</span>
          </div>
          <label className="text-xs font-medium text-[#374151] flex flex-col gap-1">Docusign Link (statement of works)
            <input className={`${inputCls} font-normal`} placeholder="https://" {...F('docusign_link')} data-testid="input-docusign" /></label>
          <label className="text-xs font-medium text-[#374151] flex flex-col gap-1">Vidyard Link (optional; not shown to the customer if empty)
            <input className={`${inputCls} font-normal`} placeholder="https://share.vidyard.com/watch/…" {...F('vidyard_link')} data-testid="input-vidyard" /></label>
          {err && <p className="text-xs text-[#dc2626]">{err}</p>}
          <div className="flex gap-2">
            <button onClick={save} disabled={saving || !form.name} className="flex items-center gap-2 px-4 py-2 gradient-cta text-white rounded-xl text-sm font-medium disabled:opacity-40" data-testid="button-save-project">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save project
            </button>
            <button onClick={() => setForm(null)} className="px-4 py-2 text-sm text-[#6b7280] hover:text-[#1f2937]">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
