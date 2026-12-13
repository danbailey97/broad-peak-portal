import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch, getToken } from '../lib/api';
import { FileText, PenLine, Play, X, Calendar, RefreshCw, Rocket, Loader2, ExternalLink, Mail } from 'lucide-react';

export type Project = {
  id: string; name: string; stage: 'POC' | 'Commercial Approval' | 'Renewal'; closeDate: string | null;
  projectText: string; vidyardLink: string | null; vidyardId: string | null; vidyardThumb: string | null;
  docusignLink: string | null; proposalLink: string | null; proposalFile: string | null; proposalFileName: string | null;
  proposalIsPdf: boolean; proposalIsImage: boolean;
  renewalProducts: { name: string; vendor?: string }[]; renewalExpires: string | null;
};

const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const STAGE_STYLE: Record<string, string> = {
  'POC': 'bg-[#eef6fc] text-[#2f78b5] border-[#cfe3f5]',
  'Commercial Approval': 'bg-[#fbeef5] text-[#a8407a] border-[#f1cfe2]',
  'Renewal': 'bg-[#f3f4f6] text-[#374151] border-[#e5e7eb]',
};
const STAGE_LABEL: Record<string, string> = { 'POC': 'Proof of concept', 'Commercial Approval': 'Commercial approval', 'Renewal': 'Renewal' };

// Draws the first page of a PDF into an image (pdf.js, loaded on demand)
const pdfCache = new Map<string, string>();
function usePdfFirstPage(url: string | null, auth = false) {
  const [img, setImg] = useState<string | null>(url ? pdfCache.get(url) || null : null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!url || pdfCache.has(url)) return;
    let cancelled = false;
    (async () => {
      try {
        const pdfjs: any = await import('pdfjs-dist');
        const worker: any = await import('pdfjs-dist/build/pdf.worker.min.js?url');
        pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
        const src = auth
          ? { data: new Uint8Array(await (await fetch(url, { headers: { Authorization: `Bearer ${getToken()}` } })).arrayBuffer()) }
          : { url };
        const doc = await pdfjs.getDocument(src).promise;
        const page = await doc.getPage(1);
        const vp0 = page.getViewport({ scale: 1 });
        const vp = page.getViewport({ scale: 560 / vp0.width });
        const canvas = document.createElement('canvas');
        canvas.width = vp.width; canvas.height = vp.height;
        await page.render({ canvasContext: canvas.getContext('2d')!, viewport: vp }).promise;
        const data = canvas.toDataURL('image/jpeg', 0.85);
        pdfCache.set(url, data);
        if (!cancelled) setImg(data);
      } catch { if (!cancelled) setFailed(true); }
    })();
    return () => { cancelled = true; };
  }, [url]);
  return { img, failed };
}

function Tile({ label, sub, href, onClick, children, testId }: { label: string; sub: string; href?: string; onClick?: () => void; children: React.ReactNode; testId: string }) {
  const inner = (
    <>
      <div className="relative aspect-[4/3] bg-[#f3f4f6] overflow-hidden border-b border-[#e5e7eb]">{children}</div>
      <div className="px-3 py-2.5 flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-[#1f2937] truncate">{label}</div>
          <div className="text-xs text-[#6b7280] truncate">{sub}</div>
        </div>
        <ExternalLink className="w-3.5 h-3.5 text-[#9ca3af] flex-shrink-0" />
      </div>
    </>
  );
  const cls = 'block text-left bg-white rounded-xl border border-[#e5e7eb] overflow-hidden hover:shadow-[0_6px_18px_rgba(0,0,0,0.10)] hover:-translate-y-0.5 transition-all w-full';
  return href
    ? <a href={href} target="_blank" rel="noopener noreferrer" className={cls} data-testid={testId}>{inner}</a>
    : <button type="button" onClick={onClick} className={cls} data-testid={testId}>{inner}</button>;
}

function DocFallback({ icon: Icon, title, tone }: { icon: any; title: string; tone: 'pink' | 'blue' | 'gold' }) {
  const bg = tone === 'pink' ? 'linear-gradient(160deg,#fbeef5,#f6f8fc)' : tone === 'blue' ? 'linear-gradient(160deg,#eef6fc,#f8f9fb)' : 'linear-gradient(160deg,#fff7e0,#f8f9fb)';
  const fg = tone === 'pink' ? '#C65793' : tone === 'blue' ? '#4494D1' : '#b7860b';
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4" style={{ background: bg }}>
      <div className="w-[46%] aspect-[3/4] bg-white rounded-md shadow-[0_4px_14px_rgba(0,0,0,0.12)] flex flex-col items-center justify-center gap-2 p-3">
        <Icon className="w-7 h-7" style={{ color: fg }} />
        <div className="w-full space-y-1">
          <div className="h-1.5 rounded bg-[#e5e7eb] w-full" /><div className="h-1.5 rounded bg-[#e5e7eb] w-4/5" /><div className="h-1.5 rounded bg-[#e5e7eb] w-3/5" />
        </div>
      </div>
      <div className="text-[11px] font-medium text-[#6b7280] text-center line-clamp-1">{title}</div>
    </div>
  );
}

function ProposalTile({ p }: { p: Project }) {
  const fileUrl = p.proposalFile;
  const hasLink = !!p.proposalLink;
  const { data: prev } = useQuery<any>({
    queryKey: ['/api/projects/preview', p.id, 'proposal', p.proposalLink],
    queryFn: () => apiFetch(`/api/projects/${p.id}/preview/proposal`).then(r => r.json()),
    enabled: !fileUrl && hasLink,
    staleTime: 3600e3,
  });
  const pdfUrl = fileUrl && p.proposalIsPdf ? fileUrl : (!fileUrl && prev?.pdfUrl ? prev.pdfUrl : null);
  const { img, failed } = usePdfFirstPage(pdfUrl, !!(pdfUrl && pdfUrl.startsWith('/api/')));
  const href = fileUrl || p.proposalLink || undefined;
  const imageUrl = fileUrl && p.proposalIsImage ? fileUrl : (!fileUrl ? prev?.image : null);
  return (
    <Tile label="Proposal" sub={p.proposalFileName || prev?.title || 'View the latest proposal'} href={href} testId={`tile-proposal-${p.id}`}>
      {img ? <img src={img} alt="Proposal first page" className="absolute inset-0 w-full h-full object-cover object-top" />
        : imageUrl ? <img src={imageUrl} alt="Proposal preview" className="absolute inset-0 w-full h-full object-cover object-top" />
        : pdfUrl && !failed ? <div className="absolute inset-0 flex items-center justify-center"><Loader2 className="w-5 h-5 text-[#C65793] animate-spin" /></div>
        : <DocFallback icon={FileText} title={p.proposalFileName || 'Proposal document'} tone="pink" />}
    </Tile>
  );
}

function DocusignTile({ p }: { p: Project }) {
  return (
    <Tile label="Statement of works" sub="Review and sign with DocuSign" href={p.docusignLink!} testId={`tile-docusign-${p.id}`}>
      <DocFallback icon={PenLine} title="Ready for signature" tone="gold" />
      <span className="absolute top-2 left-2 text-[10px] font-bold tracking-wide uppercase bg-white/90 text-[#1f2937] px-2 py-0.5 rounded-full border border-[#e5e7eb]">DocuSign</span>
    </Tile>
  );
}

function VideoTile({ p, onPlay }: { p: Project; onPlay: () => void }) {
  return (
    <Tile label="Proposal walkthrough" sub="Video from your account team" onClick={onPlay} testId={`tile-video-${p.id}`}>
      {p.vidyardThumb
        ? <img src={p.vidyardThumb} alt="Video thumbnail" className="absolute inset-0 w-full h-full object-cover" />
        : <DocFallback icon={Play} title="Video" tone="blue" />}
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="w-12 h-12 rounded-full bg-white/90 shadow-lg flex items-center justify-center"><Play className="w-5 h-5 text-[#C65793] ml-0.5" fill="#C65793" /></span>
      </span>
    </Tile>
  );
}

function VideoModal({ p, onClose }: { p: Project; onClose: () => void }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-3xl" onClick={e => e.stopPropagation()}>
        <div className="flex justify-end mb-2"><button onClick={onClose} className="text-white/80 hover:text-white flex items-center gap-1 text-sm"><X className="w-4 h-4" /> Close</button></div>
        <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black">
          {p.vidyardId
            ? <iframe src={`https://play.vidyard.com/${p.vidyardId}?autoplay=1`} title="Proposal walkthrough" allow="autoplay; fullscreen" allowFullScreen className="absolute inset-0 w-full h-full border-0" />
            : <a href={p.vidyardLink!} target="_blank" rel="noopener noreferrer" className="absolute inset-0 flex items-center justify-center text-white underline">Open video</a>}
        </div>
      </div>
    </div>
  );
}

function NewProjectCard({ p }: { p: Project }) {
  const [playing, setPlaying] = useState(false);
  const hasProposal = !!(p.proposalFile || p.proposalLink);
  const tiles = [hasProposal, !!p.docusignLink, !!p.vidyardLink].filter(Boolean).length;
  return (
    <div className="bg-white border border-[#e5e7eb] rounded-2xl shadow-[0_1px_4px_rgba(0,0,0,0.06)] p-4 sm:p-5" data-testid={`project-${p.id}`}>
      <div className="flex flex-wrap items-start gap-2 justify-between">
        <div className="min-w-0">
          <h3 className="text-base sm:text-lg font-bold text-[#1f2937]">{p.name}</h3>
          {p.closeDate && <p className="text-xs text-[#6b7280] mt-0.5 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Target date {fmtDate(p.closeDate)}</p>}
        </div>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${STAGE_STYLE[p.stage]}`}>{STAGE_LABEL[p.stage]}</span>
      </div>
      {p.projectText && <p className="text-sm text-[#374151] mt-3 leading-relaxed whitespace-pre-line">{p.projectText}</p>}
      {tiles > 0 && (
        <div className="mt-4 grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-4xl">
          {hasProposal && <ProposalTile p={p} />}
          {p.docusignLink && <DocusignTile p={p} />}
          {p.vidyardLink && <VideoTile p={p} onPlay={() => setPlaying(true)} />}
        </div>
      )}
      {playing && <VideoModal p={p} onClose={() => setPlaying(false)} />}
    </div>
  );
}

function RenewalCard({ p, owner }: { p: Project; owner?: { name?: string; email?: string } | null }) {
  const days = p.renewalExpires ? Math.ceil((new Date(p.renewalExpires).getTime() - Date.now()) / 864e5) : null;
  return (
    <div className="bg-white border border-[#e5e7eb] rounded-2xl shadow-[0_1px_4px_rgba(0,0,0,0.06)] p-4 sm:p-5 flex flex-col gap-3" data-testid={`project-${p.id}`}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-base font-bold text-[#1f2937]">{p.name}</h3>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border whitespace-nowrap ${STAGE_STYLE.Renewal}`}>Renewal</span>
      </div>
      {p.renewalProducts.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {p.renewalProducts.map(x => <span key={x.name} className="text-xs bg-[#f9fafb] border border-[#e5e7eb] text-[#374151] px-2 py-0.5 rounded-md">{x.name}</span>)}
        </div>
      )}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="bg-[#f9fafb] rounded-lg p-2.5"><div className="text-[#6b7280]">Current subscription ends</div><div className="font-semibold text-[#1f2937] mt-0.5">{fmtDate(p.renewalExpires)}{days != null && days >= 0 ? ` · ${days} days` : ''}</div></div>
        <div className="bg-[#f9fafb] rounded-lg p-2.5"><div className="text-[#6b7280]">Renewal due</div><div className="font-semibold text-[#1f2937] mt-0.5">{fmtDate(p.closeDate)}</div></div>
      </div>
      {p.projectText && <p className="text-sm text-[#374151] leading-relaxed whitespace-pre-line">{p.projectText}</p>}
      {(p.proposalFile || p.proposalLink || p.docusignLink) && (
        <div className="flex flex-wrap gap-2">
          {(p.proposalFile || p.proposalLink) && <a href={(p.proposalFile || p.proposalLink)!} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-[#C65793] hover:underline flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> Renewal quote</a>}
          {p.docusignLink && <a href={p.docusignLink} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-[#C65793] hover:underline flex items-center gap-1"><PenLine className="w-3.5 h-3.5" /> Sign renewal</a>}
        </div>
      )}
      {owner?.email && (
        <a href={`mailto:${owner.email}?subject=${encodeURIComponent('Renewal: ' + p.name)}`} className="mt-auto self-start text-xs font-semibold text-white gradient-cta px-3 py-2 rounded-lg flex items-center gap-1.5">
          <Mail className="w-3.5 h-3.5" /> Talk to {owner.name?.split(' ')[0] || 'your account manager'}
        </a>
      )}
    </div>
  );
}

export default function ActiveProjectsTab({ accountOwner }: { accountOwner?: { name?: string; email?: string } | null }) {
  const { data, isLoading } = useQuery<{ enabled: boolean; projects: Project[] }>({
    queryKey: ['/api/projects'],
    queryFn: () => apiFetch('/api/projects').then(r => r.json()),
  });
  if (isLoading) return <div className="flex justify-center py-16"><Loader2 className="w-7 h-7 text-[#C65793] animate-spin" /></div>;
  const projects = data?.projects || [];
  const fresh = projects.filter(p => p.stage !== 'Renewal');
  const renewals = projects.filter(p => p.stage === 'Renewal');
  return (
    <div className="space-y-6" data-testid="active-projects-tab">
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-[#1f2937]">Active Projects</h2>
        <p className="text-sm text-[#6b7280] mt-1">New projects we're working on with you, and subscriptions coming up for renewal.</p>
      </div>
      {projects.length === 0 && (
        <div className="bg-white border border-[#e5e7eb] rounded-2xl p-8 text-center text-sm text-[#6b7280]">There are no active projects at the moment. Your account manager will add new proposals here.</div>
      )}
      {fresh.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wide text-[#6b7280] flex items-center gap-2"><Rocket className="w-4 h-4 text-[#C65793]" /> New projects</h3>
          {fresh.map(p => <NewProjectCard key={p.id} p={p} />)}
        </section>
      )}
      {renewals.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wide text-[#6b7280] flex items-center gap-2"><RefreshCw className="w-4 h-4 text-[#4494D1]" /> Upcoming renewals</h3>
          <div className="grid gap-3 grid-cols-1 md:grid-cols-2">{renewals.map(p => <RenewalCard key={p.id} p={p} owner={accountOwner} />)}</div>
        </section>
      )}
    </div>
  );
}
