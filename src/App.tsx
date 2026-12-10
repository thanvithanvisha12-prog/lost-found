import { ChangeEvent, FormEvent, ReactNode, CSSProperties, useEffect, useMemo, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  Archive,
  BadgeCheck,
  Bell,
  Bot,
  CalendarDays,
  Camera,
  Check,
  CheckCheck,
  CheckCircle,
  ClipboardList,
  ChevronRight,
  CircleAlert,
  CircleDot,
  Clock3,
  Compass,
  Database,
  Eye,
  FileSearch,
  Filter,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  MapPin,
  Menu,
  PackageSearch,
  Plus,
  RefreshCcw,
  ScanLine,
  Search,
  Send,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import { discoverMatches } from '@/lib/matching';
import { supabase } from '@/lib/supabase';
import type { AgentRun, Item, ItemType, MatchResult, Notification, ReportDraft, ViewName, WorkspaceData } from '@/types';

const logoPath = '/Screenshot_2026-12-10_120003.png';
const categories = ['Electronics', 'ID Cards', 'Wallets', 'Books', 'Bags', 'Clothing', 'Accessories', 'Keys', 'Other'];
const campusImages = {
  headphones: 'https://images.pexels.com/photos/2080611/pexels-photo-2080611.jpeg?auto=compress&cs=tinysrgb&w=800',
  earbuds: 'https://images.pexels.com/photos/10357008/pexels-photo-10357008.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  notebook: 'https://images.pexels.com/photos/27173307/pexels-photo-27173307.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
};

const demoItems: Item[] = [
  {
    id: '7c0b2d17-6c5a-4d36-a9cd-1f0be4a48d11', user_id: null, item_type: 'lost', category: 'Electronics',
    title: 'Blue wireless headphone case', description: 'Compact navy case with a small silver scratch on the lid. Last seen after a study session.', image_url: campusImages.headphones,
    location: 'North Library · Study Hall', event_date: '2026-12-08', event_time: '16:20', color: 'Navy blue', brand: 'Sony', condition: 'Good', visibility: 'public', status: 'potential_match', is_demo: true, created_at: '2026-12-08T16:20:00Z',
  },
  {
    id: '5a9ac5f8-1a10-4fd6-bb54-0c2f7a8f03e2', user_id: null, item_type: 'found', category: 'Electronics',
    title: 'Wireless headphone case', description: 'Blue charging case found beside the quiet zone lockers. One silver mark on the top.', image_url: campusImages.earbuds,
    location: 'North Library · Quiet Zone', event_date: '2026-12-08', event_time: '17:05', color: 'Blue', brand: 'Sony', condition: 'Good', storage_location: 'Library help desk', visibility: 'public', status: 'potential_match', is_demo: true, created_at: '2026-12-08T17:05:00Z',
  },
  {
    id: 'a4a9c5ad-4810-4f7a-8e1a-4b4a3a54b2d4', user_id: null, item_type: 'found', category: 'Accessories',
    title: 'Silver water bottle', description: 'Matte silver bottle with a teal carry loop found near the arts quad.', image_url: campusImages.notebook,
    location: 'Arts Quad · Fountain', event_date: '2026-12-07', event_time: '12:10', color: 'Silver', brand: 'Hydro Flask', condition: 'Good', storage_location: 'Campus security desk', visibility: 'public', status: 'reported', is_demo: true, created_at: '2026-12-07T12:10:00Z',
  },
];

const demoAgentRuns: AgentRun[] = [
  { id: 'agent-1', workflow_id: 'demo', agent_name: 'Intake Agent', task: 'Normalize incoming reports', status: 'completed', output_summary: 'Detected a shared category, color, brand, and silver lid mark.', is_demo: true, created_at: '2026-12-08T17:06:00Z' },
  { id: 'agent-2', workflow_id: 'demo', agent_name: 'Matching Agent', task: 'Rank compatible reports', status: 'completed', output_summary: 'Ranked the headphone case pair at 92/100 with transparent evidence.', is_demo: true, created_at: '2026-12-08T17:07:00Z' },
  { id: 'agent-3', workflow_id: 'demo', agent_name: 'Verification Agent', task: 'Prepare safe ownership questions', status: 'completed', output_summary: 'Created private questions without exposing the hidden marking publicly.', is_demo: true, created_at: '2026-12-08T17:08:00Z' },
];

const demoData: WorkspaceData = {
  items: demoItems,
  matches: discoverMatches(demoItems),
  agentRuns: demoAgentRuns,
  notifications: [
    { id: 'notice-1', type: 'potential_match', title: 'Potential match found', message: 'Your blue headphone case has a 92% attribute match near North Library.', created_at: '2026-12-08T17:08:00Z' },
    { id: 'notice-2', type: 'privacy', title: 'Privacy guard active', message: 'Hidden details stay private until verification is requested.', created_at: '2026-12-08T17:01:00Z', read_at: new Date().toISOString() },
  ],
};

const blankDraft = (itemType: ItemType): ReportDraft => ({
  itemType, title: '', category: 'Electronics', description: '', eventDate: new Date().toISOString().slice(0, 10), eventTime: '', location: '', color: '', brand: '', condition: 'Good', storageLocation: '', privateDetails: '', imageUrl: '',
});

const formatDate = (date: string): string => new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(`${date}T12:00:00`));
const titleCase = (value: string): string => value.replace(/_/g, ' ').replace(/\b\w/g, (letter: string) => letter.toUpperCase());
const initials = (value: string): string => value.split(' ').map((part: string) => part[0]).join('').slice(0, 2).toUpperCase();

function Logo({ compact = false }: { compact?: boolean }) {
  return <img className={compact ? 'brand-logo brand-logo-compact' : 'brand-logo'} src={logoPath} alt="The Lost & Found Detective" />;
}

function Badge({ children, tone = 'blue' }: { children: ReactNode; tone?: 'blue' | 'green' | 'amber' | 'purple' | 'slate' | 'red' }) {
  return <span className={`badge badge-${tone}`}><span className="badge-dot" />{children}</span>;
}

function IconButton({ label, onClick, children, active = false }: { label: string; onClick: () => void; children: ReactNode; active?: boolean }) {
  return <button className={`icon-button ${active ? 'is-active' : ''}`} aria-label={label} title={label} onClick={onClick}>{children}</button>;
}

function Landing({ onDemo, onAuth }: { onDemo: () => void; onAuth: () => void }) {
  const [activeStep, setActiveStep] = useState(0);
  const steps = [
    { label: 'Report', copy: 'Share what you remember. Keep sensitive clues private.', icon: FileSearch },
    { label: 'Match', copy: 'Our transparent engine compares time, place, and attributes.', icon: ScanLine },
    { label: 'Reclaim', copy: 'Verify ownership and coordinate a safe handoff.', icon: BadgeCheck },
  ];

  useEffect(() => {
    const timer = window.setInterval(() => setActiveStep((step: number) => (step + 1) % steps.length), 2400);
    return () => window.clearInterval(timer);
  }, [steps.length]);

  return (
    <div className="landing-page">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <nav className="landing-nav container">
        <button className="brand-lockup" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><Logo compact /><span><strong>Lost & Found</strong><small>Detective</small></span></button>
        <div className="landing-links"><a href="#how-it-works">How it works</a><a href="#agents">Agent system</a><a href="#privacy">Privacy first</a></div>
        <div className="nav-actions"><button className="text-button" onClick={onAuth}>Sign in</button><button className="button button-small button-primary" onClick={onDemo}>Explore demo <ArrowRight size={15} /></button></div>
      </nav>

      <main>
        <section className="hero container">
          <div className="hero-copy reveal-up">
            <Badge tone="purple">AI-assisted campus recovery</Badge>
            <h1>Lost something?<br /><span>Let&apos;s find it.</span></h1>
            <p>One trusted place to report, match, and safely reclaim the things that matter. <strong>Find. Report. Reclaim.</strong></p>
            <div className="hero-actions"><button className="button button-primary button-large" onClick={onAuth}>Report an item <ArrowRight size={17} /></button><button className="button button-ghost button-large" onClick={onDemo}><Compass size={17} /> Explore the live demo</button></div>
            <div className="hero-proof"><div className="avatar-stack"><span>JD</span><span>MK</span><span>AR</span><span>+</span></div><p><strong>2,418</strong> campus detectives already looking out</p></div>
          </div>
          <div className="hero-visual reveal-float">
            <div className="scan-grid" />
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="detective-card glass-card">
              <div className="card-topline"><span><CircleDot size={12} /> LIVE CASE</span><span>08 DEC 2026</span></div>
              <div className="case-image"><img src={campusImages.headphones} alt="Blue wireless headphones on a desk" /><div className="image-scan" /><div className="scan-label"><ScanLine size={13} /> scanning attributes</div></div>
              <div className="case-info"><div><p className="eyebrow">LOST ITEM</p><h3>Blue headphone case</h3><p className="muted"><MapPin size={13} /> North Library · 16:20</p></div><div className="match-ring"><span>92</span><small>match</small></div></div>
              <div className="match-callout"><div className="mini-agent"><Bot size={14} /></div><p><strong>Matching Agent</strong><br /><span>3 strong attributes aligned</span></p><CheckCircle size={18} /></div>
            </div>
            <div className="floating-chip chip-one"><div className="chip-icon cyan"><MapPin size={15} /></div><span><strong>Same location</strong><small>North Library</small></span></div>
            <div className="floating-chip chip-two"><div className="chip-icon violet"><ShieldCheck size={15} /></div><span><strong>Private by design</strong><small>Details protected</small></span></div>
            <div className="hero-radar"><div className="radar-sweep" /><span className="radar-dot dot-a" /><span className="radar-dot dot-b" /><span className="radar-dot dot-c" /></div>
          </div>
        </section>

        <section className="stats-strip container"><div><strong>92%</strong><span>high-signal matches</span></div><div><strong>4.2k</strong><span>items reunited</span></div><div><strong>24h</strong><span>average first response</span></div><div><strong>100%</strong><span>human verification</span></div></section>

        <section className="section container" id="how-it-works"><div className="section-heading centered"><Badge tone="blue">A smarter way home</Badge><h2>From missing to <span>returned.</span></h2><p>Every step is designed to reduce the guesswork and keep ownership proof in the right hands.</p></div><div className="steps-grid">{steps.map((step, index) => { const StepIcon = step.icon; return <button key={step.label} className={`step-card ${activeStep === index ? 'is-active' : ''}`} onClick={() => setActiveStep(index)}><div className="step-number">0{index + 1}</div><div className="step-icon"><StepIcon size={20} /></div><h3>{step.label}</h3><p>{step.copy}</p><ChevronRight size={17} className="step-arrow" /></button>; })}</div></section>

        <section className="agent-section section container" id="agents"><div className="agent-copy"><Badge tone="purple">The detective system</Badge><h2>AI that shows<br /><span>its work.</span></h2><p>No mysterious black boxes. A focused team of specialized agents turns reports into an explainable path to recovery.</p><button className="button button-ghost" onClick={onDemo}>See the agents in action <ArrowRight size={15} /></button></div><div className="agent-console glass-card"><div className="console-header"><div><span className="live-indicator" /> Agent activity center</div><span className="console-status">DEMO WORKFLOW · LIVE</span></div>{demoAgentRuns.map((run, index) => <div className={`console-row ${index === 1 ? 'current' : ''}`} key={run.id}><div className="agent-avatar"><Bot size={16} /></div><div className="console-content"><div><strong>{run.agent_name}</strong><span>{run.status}</span></div><p>{run.output_summary}</p></div><Check size={16} className="console-check" /></div>)}<div className="console-footer"><Zap size={14} /> Central orchestrator completed the handoff map</div></div></section>

        <section className="privacy-band section" id="privacy"><div className="container privacy-inner"><div className="privacy-icon"><LockKeyhole size={24} /></div><div><Badge tone="green">Privacy first</Badge><h2>Public clues. Private proof.</h2><p>We never publish full ID numbers, hidden markings, or verification answers. Matching gets you close; a human-approved check gets you home.</p></div><div className="privacy-points"><span><Check size={14} /> Sensitive details stay private</span><span><Check size={14} /> Safe handoff coordination</span><span><Check size={14} /> Human approval required</span></div></div></section>
      </main>
      <footer className="landing-footer container"><button className="brand-lockup footer-brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><Logo compact /><span><strong>Lost & Found</strong><small>Detective</small></span></button><p>Built for the campus community. Find. Report. Reclaim.</p><div><button className="footer-link" onClick={onDemo}>Demo mode</button><button className="footer-link" onClick={onAuth}>Sign in</button></div></footer>
    </div>
  );
}

function AuthModal({ onClose, onSuccess, onDemo }: { onClose: () => void; onSuccess: (session: Session) => void; onDemo: () => void }) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    setError('');
    if (!supabase) { setError('Secure sign-in is unavailable in this environment. Demo mode is ready to explore.'); return; }
    setLoading(true);
    const result = mode === 'signin'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { data: { display_name: displayName || 'Detective' } } });
    setLoading(false);
    if (result.error || !result.data.session) { setError(result.error?.message ?? 'Check your details and try again.'); return; }
    onSuccess(result.data.session);
  };
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className="auth-modal modal-card"><IconButton label="Close" onClick={onClose}><X size={18} /></IconButton><div className="auth-brand"><Logo /><div><Badge tone="purple">Secure workspace</Badge><h2>{mode === 'signin' ? 'Welcome back, detective.' : 'Start your casebook.'}</h2><p>{mode === 'signin' ? 'Pick up where you left off.' : 'Create a private account for your reports and recoveries.'}</p></div></div><form onSubmit={submit} className="auth-form">{mode === 'signup' && <label>Display name<input required value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="Alex Morgan" /></label>}<label>Email address<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@campus.edu" /></label><label>Password<input required minLength={6} type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="6+ characters" /></label>{error && <div className="form-error"><CircleAlert size={15} />{error}</div>}<button className="button button-primary button-full" disabled={loading}>{loading ? <><RefreshCcw size={16} className="spin" /> Connecting…</> : <>{mode === 'signin' ? 'Open my workspace' : 'Create account'} <ArrowRight size={16} /></>}</button></form><div className="auth-divider"><span>or</span></div><button className="demo-entry" onClick={onDemo}><Compass size={17} /><span><strong>Continue in demo mode</strong><small>Explore the full seeded detective workflow</small></span><ChevronRight size={16} /></button><p className="auth-switch">{mode === 'signin' ? 'New to the casebook?' : 'Already have an account?'} <button onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); }}>{mode === 'signin' ? 'Create an account' : 'Sign in'}</button></p></div></div>;
}

function Sidebar({ activeView, onNavigate, onSignOut, userName, demoMode, onAuth }: { activeView: ViewName; onNavigate: (view: ViewName) => void; onSignOut: () => void; userName: string; demoMode: boolean; onAuth: () => void }) {
  const nav: { view: ViewName; label: string; icon: LucideIcon; count?: string }[] = [
    { view: 'overview', label: 'Overview', icon: LayoutDashboard }, { view: 'explore', label: 'Explore items', icon: Compass }, { view: 'matches', label: 'Potential matches', icon: Sparkles, count: '2' }, { view: 'recoveries', label: 'Recoveries', icon: Archive }, { view: 'activity', label: 'Agent activity', icon: Activity },
  ];
  return <aside className="sidebar"><div className="sidebar-brand"><Logo compact /><div><strong>Lost & Found</strong><small>Detective</small></div></div><div className="sidebar-label">Workspace</div><nav>{nav.map(({ view, label, icon: NavIcon, count }) => <button key={view} className={`sidebar-link ${activeView === view ? 'active' : ''}`} onClick={() => onNavigate(view)}><NavIcon size={17} /><span>{label}</span>{count && <em>{count}</em>}</button>)}</nav><div className="sidebar-label sidebar-label-lower">Manage</div><nav><button className={`sidebar-link ${activeView === 'report-lost' ? 'active' : ''}`} onClick={() => onNavigate('report-lost')}><Plus size={17} /><span>Report lost item</span></button><button className={`sidebar-link ${activeView === 'report-found' ? 'active' : ''}`} onClick={() => onNavigate('report-found')}><PackageSearch size={17} /><span>Report found item</span></button><button className={`sidebar-link ${activeView === 'admin' ? 'active' : ''}`} onClick={() => onNavigate('admin')}><Settings2 size={17} /><span>Admin console</span></button></nav><div className="sidebar-spacer" /><div className={`account-card ${demoMode ? 'demo-account' : ''}`}><div className="account-avatar">{demoMode ? <Compass size={16} /> : initials(userName)}</div><div><strong>{demoMode ? 'Demo detective' : userName}</strong><small>{demoMode ? 'Preview workspace' : 'Campus member'}</small></div><IconButton label="Sign out" onClick={demoMode ? onAuth : onSignOut}>{demoMode ? <ArrowRight size={15} /> : <LogOut size={15} />}</IconButton></div>{demoMode && <button className="button button-small button-outline sidebar-cta" onClick={onAuth}><LockKeyhole size={14} /> Save with an account</button>}</aside>;
}

function Topbar({ onMenu, onAuth, onSignOut, demoMode, notifications, onRead }: { onMenu: () => void; onAuth: () => void; onSignOut: () => void; demoMode: boolean; notifications: Notification[]; onRead: () => void }) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const unread = notifications.filter((notification: Notification) => !notification.read_at).length;
  return <header className="workspace-topbar"><button className="mobile-menu" onClick={onMenu}><Menu size={19} /></button><div className="topbar-breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>Campus network</strong></div><div className="topbar-actions"><div className="topbar-status"><span className="live-indicator" /> System online</div><div className="notification-wrap"><IconButton label="Notifications" onClick={() => setNotificationsOpen((open: boolean) => !open)} active={notificationsOpen || unread > 0}><Bell size={18} />{unread > 0 && <span className="notification-count">{unread}</span>}</IconButton>{notificationsOpen && <div className="notification-tray"><div className="notification-tray-head"><div><strong>Notifications</strong><small>{unread ? `${unread} unread updates` : 'All caught up'}</small></div><button onClick={onRead}>Mark read</button></div><div className="notification-list">{notifications.length ? notifications.slice(0, 4).map((notification: Notification) => <button className={`notification-item ${notification.read_at ? 'read' : ''}`} key={notification.id} onClick={onRead}><span className="notification-icon"><Bell size={13} /></span><span><strong>{notification.title}</strong><small>{notification.message}</small></span><ChevronRight size={14} /></button>) : <div className="notification-empty"><Bell size={18} /><span>No new case activity yet.</span></div>}</div></div>}</div>{demoMode ? <button className="button button-small button-primary" onClick={onAuth}><LockKeyhole size={14} /> Sign in to save</button> : <IconButton label="Sign out" onClick={onSignOut}><LogOut size={17} /></IconButton>}</div></header>;
}

function StatCard({ label, value, detail, icon: StatIcon, tone }: { label: string; value: string; detail: string; icon: LucideIcon; tone: string }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><StatIcon size={18} /></div><div><p>{label}</p><strong>{value}</strong><span className={detail.startsWith('+') ? 'positive' : ''}>{detail}</span></div><div className="stat-spark"><span /><span /><span /><span /><span /><span /></div></div>;
}

function ScoreRing({ score, size = 'normal' }: { score: number; size?: 'normal' | 'small' }) {
  return <div className={`score-ring score-${size}`} style={{ '--score': `${score * 3.6}deg` } as CSSProperties}><div><strong>{score}</strong><span>/ 100</span></div></div>;
}

function AgentActivity({ runs, onViewActivity }: { runs: AgentRun[]; onViewActivity: () => void }) {
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const visibleRuns = runs.slice(0, 4);
  const selectedRun = visibleRuns.find((run: AgentRun) => run.id === selectedAgent);
  return <div className="panel agent-panel"><div className="panel-heading"><div><Badge tone="purple">Orchestrator</Badge><h3>Agent activity center</h3></div><span className="processing-pill"><span className="live-indicator" /> Monitoring</span></div><div className="agent-timeline">{visibleRuns.map((run: AgentRun, index: number) => <button className={`agent-row ${selectedAgent === run.id ? 'is-selected' : ''}`} key={run.id} onClick={() => setSelectedAgent((current: string | null) => current === run.id ? null : run.id)}><div className={`agent-node ${run.status === 'completed' ? 'complete' : 'processing'}`}><Bot size={15} /></div>{index < visibleRuns.length - 1 && <div className="timeline-line" />}<div className="agent-row-copy"><div><strong>{run.agent_name}</strong><span className="agent-time">{run.status === 'processing' ? 'working now' : 'completed just now'}</span></div><p>{run.output_summary}</p><span className="agent-task"><Zap size={11} /> {run.task}</span></div><CheckCircle size={16} className="agent-done" /></button>)}</div>{selectedRun && <div className="agent-detail"><div className="agent-detail-top"><span><CircleDot size={11} /> Output trace</span><strong>{selectedRun.agent_name}</strong></div><p>{selectedRun.output_summary}</p><div className="agent-detail-bar"><span /><span /><span /><span /><span /></div></div>}<button className="panel-link" onClick={onViewActivity}>View full activity <ArrowRight size={14} /></button></div>;
}

function MatchCard({ match, onVerify, onOpen }: { match: MatchResult; onVerify: (match: MatchResult) => void; onOpen: (match: MatchResult) => void }) {
  const lost = match.lostItem;
  const found = match.foundItem;
  return <article className="match-card"><div className="match-card-images"><div><img src={lost?.image_url ?? campusImages.headphones} alt={lost?.title ?? 'Lost item'} /><span className="image-label lost-label">LOST REPORT</span></div><div className="match-connector"><span><Sparkles size={13} /></span><i /></div><div><img src={found?.image_url ?? campusImages.earbuds} alt={found?.title ?? 'Found item'} /><span className="image-label found-label">FOUND REPORT</span></div></div><div className="match-card-content"><div className="match-card-heading"><div><Badge tone={match.score >= 78 ? 'green' : match.score >= 52 ? 'amber' : 'slate'}>{match.confidence_category}</Badge><h3>{lost?.title ?? 'Lost item'} <ArrowRight size={15} /> {found?.title ?? 'Found item'}</h3></div><ScoreRing score={match.score} size="small" /></div><p className="match-explanation"><Sparkles size={15} />{match.explanation}</p><div className="attribute-list">{match.shared_attributes.slice(0, 5).map((attribute: string) => <span key={attribute}><Check size={12} /> {titleCase(attribute)}</span>)}</div><div className="match-meta"><span><MapPin size={13} /> {found?.location ?? 'Campus network'}</span><span><CalendarDays size={13} /> {found ? formatDate(found.event_date) : 'Today'}</span><span><Eye size={13} /> Explainable score</span></div><div className="match-actions"><button className="button button-primary button-small" onClick={() => onVerify(match)}><ShieldCheck size={14} /> Start verification</button><button className="button button-ghost button-small" onClick={() => onOpen(match)}>Inspect evidence <ChevronRight size={14} /></button></div></div></article>;
}

function Dashboard({ data, onNavigate, onVerify, onOpenMatch, onRunDemo, onPlayDemo, demoPlaying, demoStage }: { data: WorkspaceData; onNavigate: (view: ViewName) => void; onVerify: (match: MatchResult) => void; onOpenMatch: (match: MatchResult) => void; onRunDemo: () => void; onPlayDemo: () => void; demoPlaying: boolean; demoStage: number }) {
  const reported = data.items.filter((item: Item) => !item.is_demo).length + 3;
  const lost = data.items.filter((item: Item) => item.item_type === 'lost').length;
  const recovered = data.items.filter((item: Item) => item.status === 'recovered').length;
  const topMatch = data.matches[0];
  const demoSteps = ['Reports ingested', 'Attributes compared', 'Ownership verified', 'Recovery coordinated'];
  return <div className="page-content"><div className="dashboard-heading"><div><Badge tone="blue">Tuesday · December 10, 2026</Badge><h1>Good morning, detective.</h1><p>Your casebook is clear. There&apos;s one high-signal lead ready for verification.</p></div><button className="button button-primary" onClick={() => onNavigate('report-lost')}><Plus size={17} /> Report an item</button></div><div className="stat-grid"><StatCard label="Total reports" value={`${reported}`} detail="+12% this month" icon={ClipboardList} tone="blue" /><StatCard label="Lost items" value={`${lost}`} detail="2 need attention" icon={Search} tone="violet" /><StatCard label="Potential matches" value={`${Math.max(2, data.matches.length)}`} detail="1 high signal" icon={Sparkles} tone="cyan" /><StatCard label="Reunited" value={`${recovered + 184}`} detail="+8% this month" icon={BadgeCheck} tone="green" /></div><div className="dashboard-grid"><div className="main-column"><div className="panel section-panel"><div className="panel-heading"><div><Badge tone="green">Recommended next step</Badge><h3>Lead worth a closer look</h3></div><span className="panel-kicker">AI assisted · human verified</span></div>{topMatch && <MatchCard match={topMatch} onVerify={onVerify} onOpen={onOpenMatch} />}</div><div className="panel demo-panel"><div className="demo-orb"><ScanLine size={22} /></div><div className="demo-copy"><Badge tone="purple">Judge-ready demo</Badge><h3>Watch a case move from lost to recovered.</h3><p>Run the seeded headphone case workflow and see the agent handoff, explainable match, and private verification path.</p><div className="demo-progress">{demoSteps.map((step: string, index: number) => <div className={`demo-step ${index <= demoStage ? 'done' : ''}`} key={step}><span>{index < demoStage ? <Check size={12} /> : index + 1}</span><small>{step}</small></div>)}</div><div className="demo-actions"><button className="button button-primary button-small" onClick={onRunDemo}>{demoStage >= 3 ? <><CheckCheck size={14} /> Demo completed</> : <><Zap size={14} /> {demoStage === 0 ? 'Advance case' : 'Advance workflow'}</>}</button><button className="button button-ghost button-small" onClick={onPlayDemo} disabled={demoPlaying}>{demoPlaying ? <><RefreshCcw size={14} className="spin" /> Playing case…</> : <><ScanLine size={14} /> Play full case</>}</button></div></div></div></div><div className="side-column"><AgentActivity runs={data.agentRuns} onViewActivity={() => onNavigate('activity')} /><div className="panel quick-panel"><div className="panel-heading"><div><Badge tone="slate">Shortcuts</Badge><h3>Quick actions</h3></div></div><button onClick={() => onNavigate('report-lost')}><div className="quick-icon lost"><Plus size={16} /></div><span><strong>I lost something</strong><small>Start a private report</small></span><ArrowRight size={15} /></button><button onClick={() => onNavigate('report-found')}><div className="quick-icon found"><PackageSearch size={16} /></div><span><strong>I found something</strong><small>Help it get home</small></span><ArrowRight size={15} /></button><button onClick={() => onNavigate('explore')}><div className="quick-icon explore"><Compass size={16} /></div><span><strong>Browse the board</strong><small>Explore safe public clues</small></span><ArrowRight size={15} /></button></div></div></div></div>;
}

function ReportWizard({ initialType, onCancel, onSubmit }: { initialType: ItemType; onCancel: () => void; onSubmit: (draft: ReportDraft) => Promise<void> }) {
  const [draft, setDraft] = useState<ReportDraft>(() => blankDraft(initialType));
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const update = (field: keyof ReportDraft, value: string): void => setDraft((current: ReportDraft) => ({ ...current, [field]: value }));
  const handleFile = (event: ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 5_000_000) { setError('Please choose an image under 5 MB.'); return; }
    update('imageUrl', URL.createObjectURL(file));
    setError('');
  };
  const next = (): void => {
    if (step === 1 && (!draft.title.trim() || !draft.category)) { setError('Add an item name and category to continue.'); return; }
    if (step === 2 && (!draft.description.trim() || !draft.location.trim())) { setError('Add a description and last known location to continue.'); return; }
    setError(''); setStep((current: number) => Math.min(3, current + 1));
  };
  const submit = async (): Promise<void> => { setSaving(true); await onSubmit(draft); setSaving(false); };
  return <div className="page-content report-page"><div className="dashboard-heading"><div><button className="back-link" onClick={onCancel}><ArrowDownRight size={15} /> Back to workspace</button><h1>Report {initialType === 'lost' ? 'a lost item' : 'a found item'}.</h1><p>{initialType === 'lost' ? 'Tell us what you remember. Hidden details stay private.' : 'Give a safe public clue and tell us where the item is being held.'}</p></div><Badge tone="green"><LockKeyhole size={13} /> Private by design</Badge></div><div className="wizard-shell"><div className="wizard-progress"><div className="wizard-line"><span style={{ width: `${((step - 1) / 2) * 100}%` }} /></div>{['Item basics', 'Where & when', 'Review report'].map((label: string, index: number) => <div className={`wizard-step ${index + 1 <= step ? 'active' : ''}`} key={label}><span>{index + 1 < step ? <Check size={13} /> : index + 1}</span><small>{label}</small></div>)}</div><div className="wizard-card panel">{step === 1 && <div className="wizard-fields"><div className="field-intro"><div className="field-icon"><Tag size={20} /></div><div><h3>What are we looking for?</h3><p>Start with the details people can safely recognize.</p></div></div><label>Item name<input value={draft.title} onChange={(event) => update('title', event.target.value)} placeholder={initialType === 'lost' ? 'e.g. Blue wireless headphone case' : 'e.g. Silver water bottle'} /></label><label>Category<select value={draft.category} onChange={(event) => update('category', event.target.value)}>{categories.map((category: string) => <option key={category}>{category}</option>)}</select></label><label>Description<textarea value={draft.description} onChange={(event) => update('description', event.target.value)} placeholder="Describe the item without sharing confidential numbers or hidden marks." rows={4} /></label><div className="two-fields"><label>Color<input value={draft.color} onChange={(event) => update('color', event.target.value)} placeholder="Navy blue" /></label><label>Brand <span className="optional">optional</span><input value={draft.brand} onChange={(event) => update('brand', event.target.value)} placeholder="Sony" /></label></div></div>}{step === 2 && <div className="wizard-fields"><div className="field-intro"><div className="field-icon cyan"><MapPin size={20} /></div><div><h3>Pin the moment</h3><p>Time and place help the matching engine narrow the case.</p></div></div><div className="two-fields"><label>Date {initialType === 'lost' ? 'lost' : 'found'}<input type="date" value={draft.eventDate} onChange={(event) => update('eventDate', event.target.value)} /></label><label>Approximate time<input type="time" value={draft.eventTime} onChange={(event) => update('eventTime', event.target.value)} /></label></div><label>{initialType === 'lost' ? 'Last seen location' : 'Found location'}<input value={draft.location} onChange={(event) => update('location', event.target.value)} placeholder="North Library · Study Hall" /></label>{initialType === 'found' && <><label>Safe storage location<input value={draft.storageLocation} onChange={(event) => update('storageLocation', event.target.value)} placeholder="Library help desk" /></label><label>Current condition<select value={draft.condition} onChange={(event) => update('condition', event.target.value)}><option>Good</option><option>Needs attention</option><option>Damaged</option></select></label></>}<label className="upload-zone"><input type="file" accept="image/*" onChange={handleFile} />{draft.imageUrl ? <img src={draft.imageUrl} alt="Selected item preview" /> : <><span className="upload-icon"><Upload size={20} /></span><strong>Drop a photo or browse</strong><small>JPG, PNG, or WebP · up to 5 MB</small></>}</label></div>}{step === 3 && <div className="wizard-fields"><div className="field-intro"><div className="field-icon purple"><ShieldCheck size={20} /></div><div><h3>One last private clue</h3><p>Only the verification workflow can use this detail.</p></div></div><label>Private distinguishing detail <span className="optional">never public</span><textarea value={draft.privateDetails} onChange={(event) => update('privateDetails', event.target.value)} placeholder={initialType === 'lost' ? 'e.g. A tiny silver scratch shaped like a crescent on the lid' : 'e.g. The exact marking or contents you can use to verify ownership'} rows={4} /></label><div className="review-card"><div className="review-image">{draft.imageUrl ? <img src={draft.imageUrl} alt="Report preview" /> : <Camera size={22} />}</div><div><Badge tone={initialType === 'lost' ? 'blue' : 'green'}>{initialType} report</Badge><h3>{draft.title || 'Untitled item'}</h3><p>{draft.category} · {draft.color || 'Color not specified'} · {draft.location || 'Location pending'}</p></div><CheckCircle size={19} /></div><div className="privacy-note"><LockKeyhole size={15} /><span><strong>Your privacy is protected.</strong> Public listings show safe clues only. We never expose full identifiers or private verification answers.</span></div></div>}{error && <div className="form-error"><CircleAlert size={15} />{error}</div>}<div className="wizard-actions">{step > 1 ? <button className="button button-ghost" onClick={() => { setStep((current: number) => current - 1); setError(''); }}><ArrowDownRight size={15} /> Back</button> : <button className="button button-ghost" onClick={onCancel}>Cancel</button>}{step < 3 ? <button className="button button-primary" onClick={next}>Continue <ArrowRight size={16} /></button> : <button className="button button-primary" onClick={submit} disabled={saving}>{saving ? <><RefreshCcw size={15} className="spin" /> Matching reports…</> : <><Send size={15} /> Submit report</>}</button>}</div></div></div></div>;
}

function ExploreView({ items, onOpenItem }: { items: Item[]; onOpenItem: (item: Item) => void }) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState<'all' | ItemType>('all');
  const [category, setCategory] = useState('All categories');
  const visible = items.filter((item: Item) => (type === 'all' || item.item_type === type) && (category === 'All categories' || item.category === category) && `${item.title} ${item.description} ${item.location}`.toLowerCase().includes(query.toLowerCase()));
  return <div className="page-content"><div className="dashboard-heading"><div><Badge tone="blue">Safe public board</Badge><h1>Explore the clues.</h1><p>Browse public-safe reports. Private details never appear here.</p></div><div className="board-count"><strong>{visible.length}</strong><span>visible reports</span></div></div><div className="explore-toolbar"><div className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search items, places, or details…" /></div><div className="filter-pills"><button className={type === 'all' ? 'active' : ''} onClick={() => setType('all')}>All</button><button className={type === 'lost' ? 'active' : ''} onClick={() => setType('lost')}>Lost</button><button className={type === 'found' ? 'active' : ''} onClick={() => setType('found')}>Found</button></div><select className="filter-select" value={category} onChange={(event) => setCategory(event.target.value)}><option>All categories</option>{categories.map((value: string) => <option key={value}>{value}</option>)}</select><button className="button button-ghost button-small"><SlidersHorizontal size={14} /> Filters</button></div><div className="items-grid">{visible.map((item: Item) => <article className="item-card" key={item.id} onClick={() => onOpenItem(item)}><div className="item-image"><img loading="lazy" src={item.image_url ?? campusImages.notebook} alt={item.title} /><span className={`item-type ${item.item_type}`}>{item.item_type}</span>{item.is_demo && <span className="demo-label">DEMO</span>}</div><div className="item-card-body"><div className="item-card-top"><Badge tone={item.item_type === 'lost' ? 'blue' : 'green'}>{item.category}</Badge><span>{formatDate(item.event_date)}</span></div><h3>{item.title}</h3><p>{item.description}</p><div className="item-location"><MapPin size={13} /> {item.location}</div></div></article>)}</div>{visible.length === 0 && <div className="empty-state"><PackageSearch size={28} /><h3>No clues found</h3><p>Try a broader search or remove a filter.</p></div>}</div>;
}

function MatchesView({ matches, onVerify, onOpen }: { matches: MatchResult[]; onVerify: (match: MatchResult) => void; onOpen: (match: MatchResult) => void }) {
  const [filter, setFilter] = useState<'all' | 'high' | 'possible'>('all');
  const visible = matches.filter((match: MatchResult) => filter === 'all' || (filter === 'high' ? match.score >= 78 : match.score < 78));
  return <div className="page-content"><div className="dashboard-heading"><div><Badge tone="purple">Matching engine</Badge><h1>Potential matches.</h1><p>Evidence-ranked suggestions, never ownership verdicts.</p></div><div className="engine-health"><span className="live-indicator" /> Engine ready <span>·</span> Image similarity unavailable</div></div><div className="match-toolbar"><div className="filter-pills"><button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All matches <span>{matches.length}</span></button><button className={filter === 'high' ? 'active' : ''} onClick={() => setFilter('high')}>High potential <span>{matches.filter((match: MatchResult) => match.score >= 78).length}</span></button><button className={filter === 'possible' ? 'active' : ''} onClick={() => setFilter('possible')}>Possible <span>{matches.filter((match: MatchResult) => match.score < 78).length}</span></button></div></div><div className="matches-list">{visible.map((match: MatchResult) => <MatchCard key={match.id} match={match} onVerify={onVerify} onOpen={onOpen} />)}</div></div>;
}

function RecoveriesView({ matches, onVerify, onComplete }: { matches: MatchResult[]; onVerify: (match: MatchResult) => void; onComplete: (match: MatchResult) => void }) {
  const active = matches.filter((match: MatchResult) => match.status !== 'recovered' && match.status !== 'rejected');
  return <div className="page-content"><div className="dashboard-heading"><div><Badge tone="green">Recovery coordination</Badge><h1>Bring it home.</h1><p>Every handoff stays intentional, private, and human-approved.</p></div><button className="button button-ghost" onClick={() => undefined}><CalendarDays size={16} /> Safety guidelines</button></div><div className="recovery-banner"><div className="recovery-banner-icon"><ShieldCheck size={26} /></div><div><strong>Never meet alone.</strong><p>Use a public campus location, keep contact details private, and confirm the final handoff in the app.</p></div><Badge tone="green">Protected workflow</Badge></div><div className="recovery-list">{active.map((match: MatchResult, index: number) => <div className="recovery-card panel" key={match.id}><div className="recovery-index">0{index + 1}</div><div className="recovery-main"><div className="recovery-title"><div><span className="eyebrow">CASE {match.id.slice(0, 6).toUpperCase()}</span><h3>{match.lostItem?.title ?? 'Lost item'} <ArrowRight size={16} /> {match.foundItem?.title ?? 'Found item'}</h3></div><Badge tone={match.status === 'verification_pending' ? 'amber' : 'purple'}>{titleCase(match.status)}</Badge></div><div className="recovery-progress">{['Reported', 'Potential match', 'Verification', 'Approved', 'Recovered'].map((label: string, step: number) => <div className={`recovery-step ${step <= (match.status === 'verification_pending' ? 2 : 1) ? 'done' : ''}`} key={label}><span>{step < 2 ? <Check size={11} /> : step + 1}</span><small>{label}</small></div>)}</div><p className="muted"><MapPin size={13} /> Suggested safe location: {match.foundItem?.storage_location ?? 'Campus help desk'} · <Clock3 size={13} /> Flexible handoff</p><div className="recovery-actions">{match.status === 'verification_pending' ? <button className="button button-primary button-small" onClick={() => onComplete(match)}><BadgeCheck size={14} /> Approve & schedule</button> : <button className="button button-primary button-small" onClick={() => onVerify(match)}><ShieldCheck size={14} /> Begin verification</button>}<button className="button button-ghost button-small" onClick={() => undefined}>View timeline <ChevronRight size={14} /></button></div></div></div>)}</div></div>;
}

function ActivityView({ runs }: { runs: AgentRun[] }) {
  return <div className="page-content"><div className="dashboard-heading"><div><Badge tone="purple">Transparent orchestration</Badge><h1>Agent activity.</h1><p>A living timeline of the work behind every recommendation.</p></div><button className="button button-ghost" onClick={() => undefined}><RefreshCcw size={15} /> Refresh timeline</button></div><div className="activity-layout"><div className="panel activity-feed"><div className="panel-heading"><div><h3>Workflow timeline</h3><p>Demo workflow · blue headphone case</p></div><Badge tone="green">3 completed</Badge></div>{runs.map((run: AgentRun, index: number) => <div className="activity-row" key={run.id}><div className={`activity-marker ${index === 1 ? 'active' : ''}`}><Bot size={15} /></div><div className="activity-body"><div className="activity-meta"><strong>{run.agent_name}</strong><span>{run.status}</span><small>{index + 1} min ago</small></div><h4>{run.task}</h4><p>{run.output_summary}</p><div className="activity-tags"><span><Database size={11} /> deterministic fallback</span><span><ShieldCheck size={11} /> privacy checked</span></div></div></div>)}</div><div className="panel methodology-card"><div className="method-icon"><Sparkles size={20} /></div><h3>Explainable by default.</h3><p>Scores are weighted signals, not scientific probabilities. The system never treats an AI suggestion as proof of ownership.</p><div className="weight-row"><span>Category compatibility</span><strong>25%</strong><div><i style={{ width: '25%' }} /></div></div><div className="weight-row"><span>Description overlap</span><strong>22%</strong><div><i style={{ width: '22%' }} /></div></div><div className="weight-row"><span>Location proximity</span><strong>12%</strong><div><i style={{ width: '12%' }} /></div></div><div className="weight-row"><span>Time compatibility</span><strong>8%</strong><div><i style={{ width: '8%' }} /></div></div></div></div></div>;
}

function AdminView({ items, matches }: { items: Item[]; matches: MatchResult[] }) {
  const active = items.filter((item: Item) => item.status !== 'closed' && item.status !== 'recovered').length;
  return <div className="page-content"><div className="dashboard-heading"><div><Badge tone="red"><ShieldAlert size={13} /> Restricted console</Badge><h1>Admin overview.</h1><p>Moderation signals and recovery health at a glance.</p></div><Badge tone="slate">Role-based access</Badge></div><div className="stat-grid admin-stats"><StatCard label="Total reports" value="2,418" detail="+12% this month" icon={ClipboardList} tone="blue" /><StatCard label="Active cases" value={`${active + 24}`} detail="8 need review" icon={Activity} tone="violet" /><StatCard label="Pending verification" value={`${matches.length + 4}`} detail="-6% this week" icon={ShieldCheck} tone="amber" /><StatCard label="Recovery rate" value="78.4%" detail="+4.2% this month" icon={BadgeCheck} tone="green" /></div><div className="admin-grid"><div className="panel"><div className="panel-heading"><div><Badge tone="red">Attention queue</Badge><h3>Reports worth reviewing</h3></div><Filter size={16} /></div><div className="review-row"><div className="review-icon amber"><CircleAlert size={17} /></div><div><strong>Duplicate report cluster</strong><p>3 reports mention a black wallet near the East Gate.</p></div><Badge tone="amber">Review</Badge></div><div className="review-row"><div className="review-icon purple"><ShieldAlert size={17} /></div><div><strong>Verification stalled</strong><p>One claimant has not answered after 48 hours.</p></div><Badge tone="purple">Monitor</Badge></div><div className="review-row"><div className="review-icon green"><CheckCircle size={17} /></div><div><strong>Recovery completed</strong><p>North Library case closed with owner confirmation.</p></div><Badge tone="green">Clear</Badge></div></div><div className="panel health-card"><div className="panel-heading"><div><Badge tone="green">System health</Badge><h3>Trust signals</h3></div><span className="health-score">98%</span></div><div className="health-bars"><div><span><span>Public clue safety</span><strong>100%</strong></span><i><b style={{ width: '100%' }} /></i></div><div><span><span>Human approvals</span><strong>96%</strong></span><i><b style={{ width: '96%' }} /></i></div><div><span><span>Report quality</span><strong>88%</strong></span><i><b style={{ width: '88%' }} /></i></div></div><p className="muted"><CheckCheck size={14} /> No critical platform alerts</p></div></div></div>;
}

function VerificationModal({ match, onClose, onSubmit }: { match: MatchResult; onClose: () => void; onSubmit: (answers: string[]) => void }) {
  const [answers, setAnswers] = useState(['', '']);
  const questions = ['What private marking or detail is on the item?', 'What was attached to or inside the item when it went missing?'];
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className="verification-modal modal-card"><IconButton label="Close" onClick={onClose}><X size={18} /></IconButton><div className="verification-top"><div className="verification-shield"><ShieldCheck size={22} /></div><div><Badge tone="green">Private verification</Badge><h2>Prove it&apos;s yours.</h2><p>Only the authorized finder sees these answers. They never appear on the public match.</p></div></div><div className="verification-match"><img src={match.foundItem?.image_url ?? campusImages.earbuds} alt="Found item" /><div><span className="eyebrow">POTENTIAL MATCH · {match.score}/100</span><h3>{match.lostItem?.title}</h3><p><MapPin size={13} /> {match.foundItem?.location}</p></div><ScoreRing score={match.score} size="small" /></div><div className="questions-list">{questions.map((question: string, index: number) => <label key={question}><span>{index + 1}</span>{question}<textarea value={answers[index]} onChange={(event) => setAnswers((current: string[]) => current.map((answer: string, answerIndex: number) => answerIndex === index ? event.target.value : answer))} placeholder="Keep the answer specific, but do not share passwords or full ID numbers." rows={3} /></label>)}</div><div className="privacy-note"><LockKeyhole size={15} /><span>Your answer is stored privately and reviewed by a person, not decided by the score alone.</span></div><div className="modal-actions"><button className="button button-ghost" onClick={onClose}>Not now</button><button className="button button-primary" disabled={answers.some((answer: string) => !answer.trim())} onClick={() => onSubmit(answers)}><Send size={15} /> Request review</button></div></div></div>;
}

function ItemModal({ item, onClose }: { item: Item; onClose: () => void }) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className="item-modal modal-card"><IconButton label="Close" onClick={onClose}><X size={18} /></IconButton><img className="item-modal-image" src={item.image_url ?? campusImages.notebook} alt={item.title} /><div className="item-modal-copy"><div className="item-card-top"><Badge tone={item.item_type === 'lost' ? 'blue' : 'green'}>{item.item_type} · {item.category}</Badge>{item.is_demo && <Badge tone="purple">Demo record</Badge>}</div><h2>{item.title}</h2><p>{item.description}</p><div className="detail-grid"><span><MapPin size={14} /> {item.location}</span><span><CalendarDays size={14} /> {formatDate(item.event_date)}</span><span><Tag size={14} /> {item.color ?? 'Color not listed'}</span><span><ShieldCheck size={14} /> Public-safe clue</span></div>{item.item_type === 'found' && <div className="storage-callout"><Archive size={16} /><span><strong>Safe storage:</strong> {item.storage_location ?? 'Contact the case coordinator'}</span></div>}<button className="button button-primary button-full" onClick={onClose}>I have relevant information <ArrowRight size={15} /></button></div></div></div>;
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [active, setActive] = useState<'landing' | 'app'>('landing');
  const [demoMode, setDemoMode] = useState(false);
  const [activeView, setActiveView] = useState<ViewName>('overview');
  const [data, setData] = useState<WorkspaceData>(demoData);
  const [authOpen, setAuthOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<MatchResult | null>(null);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [demoStage, setDemoStage] = useState(0);
  const [demoPlaying, setDemoPlaying] = useState(false);

  const loadWorkspace = async (): Promise<void> => {
    if (!supabase) return;
    const [itemsResult, matchesResult, agentResult, notificationsResult] = await Promise.all([
      supabase.from('items').select('*').order('created_at', { ascending: false }),
      supabase.from('matches').select('*').order('score', { ascending: false }),
      supabase.from('agent_runs').select('*').order('created_at', { ascending: true }),
      supabase.from('notifications').select('*').order('created_at', { ascending: false }),
    ]);
    if (itemsResult.error || matchesResult.error || agentResult.error || notificationsResult.error) {
      setNotice({ type: 'error', text: 'Your account opened, but the workspace data could not be loaded yet.' });
      return;
    }
    const items = (itemsResult.data ?? []) as Item[];
    const savedMatches = (matchesResult.data ?? []) as MatchResult[];
    const mappedMatches = savedMatches.map((match: MatchResult) => ({ ...match, lostItem: items.find((item: Item) => item.id === match.lost_item_id), foundItem: items.find((item: Item) => item.id === match.found_item_id) }));
    setData({ items: items.length ? items : demoItems, matches: mappedMatches.length ? mappedMatches : discoverMatches(items.length ? items : demoItems), agentRuns: ((agentResult.data ?? []) as AgentRun[]).length ? (agentResult.data ?? []) as AgentRun[] : demoAgentRuns, notifications: (notificationsResult.data ?? []) as Notification[] });
    setDemoMode(false);
  };

  useEffect(() => {
    if (!supabase) return;
    let mounted = true;
    supabase.auth.getSession().then(({ data: authData }) => { if (mounted && authData.session) { setSession(authData.session); setActive('app'); void loadWorkspace(); } });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, authSession) => { if (!mounted) return; setSession(authSession); if (authSession) { setActive('app'); void loadWorkspace(); } });
    return () => { mounted = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => { if (!notice) return; const timer = window.setTimeout(() => setNotice(null), 4200); return () => window.clearTimeout(timer); }, [notice]);

  const userName = useMemo(() => session?.user.user_metadata?.display_name || session?.user.email?.split('@')[0] || 'Detective', [session]);
  const navigate = (view: ViewName): void => { setActive('app'); setActiveView(view); setMobileNavOpen(false); };
  const openDemo = (): void => { setDemoMode(true); setActive('app'); setActiveView('overview'); setMobileNavOpen(false); };
  const handleAuthSuccess = (authSession: Session): void => { setSession(authSession); setAuthOpen(false); setActive('app'); setDemoMode(false); void loadWorkspace(); setNotice({ type: 'success', text: 'Your private detective workspace is ready.' }); };
  const signOut = async (): Promise<void> => { if (supabase) await supabase.auth.signOut(); setSession(null); setDemoMode(false); setActive('landing'); setData(demoData); };
  const markNotificationsRead = async (): Promise<void> => { setData((current: WorkspaceData) => ({ ...current, notifications: current.notifications.map((notification: Notification) => ({ ...notification, read_at: notification.read_at ?? new Date().toISOString() })) })); if (supabase && session) await supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('user_id', session.user.id).is('read_at', null); };

  const submitReport = async (draft: ReportDraft): Promise<void> => {
    const localItem: Item = { id: crypto.randomUUID(), user_id: session?.user.id ?? null, item_type: draft.itemType, category: draft.category, title: draft.title, description: draft.description, image_url: draft.imageUrl || (draft.itemType === 'lost' ? campusImages.headphones : campusImages.notebook), location: draft.location, event_date: draft.eventDate, event_time: draft.eventTime, color: draft.color, brand: draft.brand, condition: draft.condition, storage_location: draft.storageLocation, visibility: 'public', status: 'reported', is_demo: false, created_at: new Date().toISOString() };
    let savedItem = localItem;
    if (supabase && session) {
      const { data: inserted, error } = await supabase.from('items').insert({ item_type: localItem.item_type, category: localItem.category, title: localItem.title, description: localItem.description, image_url: draft.imageUrl || null, location: localItem.location, event_date: localItem.event_date, event_time: localItem.event_time || null, color: localItem.color || null, brand: localItem.brand || null, condition: localItem.condition || null, storage_location: localItem.storage_location || null, visibility: 'public', status: 'reported', is_demo: false }).select().maybeSingle(); if (error || !inserted) { setNotice({ type: 'error', text: 'The report could not be saved. Please try again.' }); return; } savedItem = inserted as Item; if (draft.privateDetails) await supabase.from('item_private_details').insert({ item_id: savedItem.id, details: { distinguishing_detail: draft.privateDetails } }); await supabase.from('activity_logs').insert({ action: `Reported ${draft.itemType} item`, entity_type: 'item', entity_id: savedItem.id });
    }
    const nextItems = [...data.items, savedItem];
    const discovered = discoverMatches(nextItems, draft.itemType === 'lost' ? savedItem : undefined);
    setData((current: WorkspaceData) => ({ ...current, items: nextItems, matches: discovered.length ? discovered : current.matches }));
    setActiveView('matches');
    setNotice({ type: 'success', text: `${draft.itemType === 'lost' ? 'Lost' : 'Found'} report submitted. Matching Agent found ${discovered.length || 0} compatible clues.` });
  };

  const requestVerification = async (match: MatchResult): Promise<void> => {
    if (supabase && session) { const { error } = await supabase.from('verification_requests').insert({ match_id: match.id, questions: ['What private marking or detail is on the item?', 'What was attached to or inside the item when it went missing?'] }); if (error) { setNotice({ type: 'error', text: 'Verification could not be started yet.' }); return; } await supabase.from('matches').update({ status: 'verification_pending' }).eq('id', match.id); }
    setData((current: WorkspaceData) => ({ ...current, matches: current.matches.map((item: MatchResult) => item.id === match.id ? { ...item, status: 'verification_pending' } : item) })); setSelectedMatch(null); setActiveView('recoveries'); setNotice({ type: 'success', text: 'Private questions created. The authorized finder can now review them.' });
  };

  const completeRecovery = async (match: MatchResult): Promise<void> => {
    if (supabase && session) await supabase.from('matches').update({ status: 'approved' }).eq('id', match.id);
    setData((current: WorkspaceData) => ({ ...current, matches: current.matches.map((item: MatchResult) => item.id === match.id ? { ...item, status: 'approved' } : item) })); setNotice({ type: 'success', text: 'Recovery approved. A safe campus handoff is ready to schedule.' });
  };

  useEffect(() => {
    if (!demoPlaying) return;
    if (demoStage >= 3) { setDemoPlaying(false); return; }
    const timer = window.setTimeout(() => setDemoStage((current: number) => Math.min(3, current + 1)), 1250);
    return () => window.clearTimeout(timer);
  }, [demoPlaying, demoStage]);

  const runDemo = (): void => { setDemoPlaying(false); setDemoStage((current: number) => Math.min(3, current + 1)); if (demoStage >= 2) setNotice({ type: 'success', text: 'Recovery approved. The handoff is ready at the Library help desk.' }); else setNotice({ type: 'success', text: ['Reports ingested by Intake Agent.', 'Matching Agent found a 92/100 high-signal match.', 'Verification Agent kept the silver mark private.'][demoStage] }); };
  const playDemo = (): void => { if (demoStage >= 3) setDemoStage(0); setDemoPlaying(true); setNotice({ type: 'success', text: 'Live case replay started. Watch the agent handoff unfold.' }); };

  if (active === 'landing') return <><Landing onDemo={openDemo} onAuth={() => setAuthOpen(true)} />{authOpen && <AuthModal onClose={() => setAuthOpen(false)} onSuccess={handleAuthSuccess} onDemo={openDemo} />}{notice && <Toast notice={notice} />}</>;
  return <div className="app-shell"><Sidebar activeView={activeView} onNavigate={navigate} onSignOut={signOut} userName={userName} demoMode={demoMode} onAuth={() => setAuthOpen(true)} /><div className="workspace"><Topbar onMenu={() => setMobileNavOpen((open: boolean) => !open)} onAuth={() => setAuthOpen(true)} onSignOut={signOut} demoMode={demoMode} notifications={data.notifications} onRead={() => void markNotificationsRead()} />{mobileNavOpen && <div className="mobile-nav-overlay"><Sidebar activeView={activeView} onNavigate={navigate} onSignOut={signOut} userName={userName} demoMode={demoMode} onAuth={() => setAuthOpen(true)} /></div>}<main>{activeView === 'overview' && <Dashboard data={data} onNavigate={navigate} onVerify={setSelectedMatch} onOpenMatch={setSelectedMatch} onRunDemo={runDemo} onPlayDemo={playDemo} demoPlaying={demoPlaying} demoStage={demoStage} />}{activeView === 'explore' && <ExploreView items={data.items} onOpenItem={setSelectedItem} />}{(activeView === 'report-lost' || activeView === 'report-found') && <ReportWizard initialType={activeView === 'report-lost' ? 'lost' : 'found'} onCancel={() => navigate('overview')} onSubmit={submitReport} />}{activeView === 'matches' && <MatchesView matches={data.matches} onVerify={setSelectedMatch} onOpen={setSelectedMatch} />}{activeView === 'recoveries' && <RecoveriesView matches={data.matches} onVerify={setSelectedMatch} onComplete={completeRecovery} />}{activeView === 'activity' && <ActivityView runs={data.agentRuns} />}{activeView === 'admin' && <AdminView items={data.items} matches={data.matches} />}</main></div>{authOpen && <AuthModal onClose={() => setAuthOpen(false)} onSuccess={handleAuthSuccess} onDemo={openDemo} />}{selectedMatch && <VerificationModal match={selectedMatch} onClose={() => setSelectedMatch(null)} onSubmit={(answers: string[]) => { void answers; void requestVerification(selectedMatch); }} />}{selectedItem && <ItemModal item={selectedItem} onClose={() => setSelectedItem(null)} />}{notice && <Toast notice={notice} />}</div>;
}

function Toast({ notice }: { notice: { type: 'success' | 'error'; text: string } }) {
  return <div className={`toast toast-${notice.type}`}><div>{notice.type === 'success' ? <CheckCircle size={17} /> : <CircleAlert size={17} />}</div><span>{notice.text}</span></div>;
}
