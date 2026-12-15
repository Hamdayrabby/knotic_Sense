import { useEffect, useState, createElement } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    ArrowRight,
    Check,
    X,
    Github,
    Menu,
    FileText,
    Gauge,
    FileSearch,
    ListChecks,
    LayoutList,
} from 'lucide-react';
import ScoreGauge from '../components/job-details/ScoreGauge';

/* ─────────────────────────── primitives ─────────────────────────── */

const chipStyles = {
    matched: {
        color: 'var(--knotic-success)',
        backgroundColor: 'color-mix(in srgb, var(--knotic-success) 9%, transparent)',
    },
    missing: {
        color: 'var(--knotic-warning)',
        backgroundColor: 'color-mix(in srgb, var(--knotic-warning) 9%, transparent)',
    },
};

const Chip = ({ kind = 'matched', children }) => {
    const Icon = kind === 'matched' ? Check : X;
    return (
        <span
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[13px]"
            style={chipStyles[kind]}
        >
            <Icon className="w-3 h-3" strokeWidth={2} aria-hidden="true" />
            {children}
        </span>
    );
};

const SectionHead = ({ index, title, lede, id }) => (
    <div id={id} className="scroll-mt-24">
        <div className="flex items-center gap-3 mb-6">
            <span className="font-mono text-[11px] text-knotic-muted">{index}</span>
            <span className="h-px flex-1 bg-knotic-border" />
        </div>
        <h2 className="text-[1.75rem] md:text-4xl font-medium tracking-[-0.03em] text-knotic-text max-w-[22ch] text-balance">
            {title}
        </h2>
        {lede && <p className="mt-3 text-[15px] text-knotic-muted">{lede}</p>}
    </div>
);

const StatusDot = ({ color }) => (
    <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: color }}
        aria-hidden="true"
    />
);

const WeightRow = ({ label, value, note }) => (
    <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-3.5 border-b border-knotic-border last:border-b-0">
        <div className="min-w-0">
            <p className="text-sm text-knotic-text">{label}</p>
            {note && <p className="mt-0.5 text-[13px] text-knotic-muted leading-relaxed">{note}</p>}
        </div>
        <div className="flex items-center gap-3">
            <div className="hidden sm:block w-28 h-1 rounded-full bg-knotic-subtle overflow-hidden">
                <div
                    className="h-full rounded-full bg-knotic-text/45"
                    style={{ width: `${value}%` }}
                />
            </div>
            <span className="font-mono text-[13px] tabular-nums text-knotic-text w-9 text-right">
                {value}%
            </span>
        </div>
    </div>
);

const PipelineRow = ({ company, role, status, dot, score, next }) => (
    <div className="grid grid-cols-[1fr_auto] sm:grid-cols-[1.4fr_1fr_104px_84px] items-center gap-x-6 gap-y-1 py-4 border-b border-knotic-border last:border-b-0">
        <div className="min-w-0">
            <p className="text-sm font-medium text-knotic-text truncate">{company}</p>
            <p className="text-[13px] text-knotic-muted truncate mt-0.5 sm:hidden">{role}</p>
        </div>
        <p className="hidden sm:block text-[13px] text-knotic-muted truncate">{role}</p>
        <div className="flex items-center gap-2 justify-self-end sm:justify-self-start">
            <StatusDot color={dot} />
            <span className="text-[13px] text-knotic-text whitespace-nowrap">{status}</span>
        </div>
        <div className="hidden sm:flex items-center gap-3 justify-end">
            <span className="text-[11px] text-knotic-muted whitespace-nowrap">{next}</span>
            <span className="font-mono text-[13px] tabular-nums text-knotic-muted w-8 text-right">
                {score || 'n/a'}
            </span>
        </div>
    </div>
);

/* ─────────────────────────── page ─────────────────────────── */

const LandingPage = () => {
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        if (isAuthenticated) navigate('/dashboard', { replace: true });
    }, [isAuthenticated, navigate]);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 16);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const navLinks = [
        { href: '#workspace', label: 'Workspace' },
        { href: '#report', label: 'Sample report' },
        { href: '#scoring', label: 'Scoring' },
        { href: '#limits', label: 'Limits' },
    ];

    const capabilities = [
        {
            icon: Gauge,
            title: 'CV score',
            body: '0 to 100 on completeness, keywords, and format.',
        },
        {
            icon: FileSearch,
            title: 'Job match',
            body: 'A score, the matched keywords, and the gaps.',
        },
        {
            icon: ListChecks,
            title: 'Suggested roles',
            body: 'One to three roles that fit the CV.',
        },
        {
            icon: LayoutList,
            title: 'Pipeline',
            body: 'Five stages with notes and next actions.',
        },
    ];

    const steps = [
        { title: 'Upload a CV', body: 'Text-based PDF, up to 2 MB.' },
        { title: 'Paste a job description', body: 'Skills and seniority are parsed, then compared.' },
        { title: 'Close the gaps', body: 'Rewrite, apply, re-score.' },
    ];

    const weights = [
        { label: 'Skills match', value: 40, note: 'Job skills found in the CV.' },
        { label: 'Experience', value: 25, note: 'Years and relevance.' },
        { label: 'Education', value: 15, note: 'Degree and field.' },
        { label: 'Resume quality', value: 15, note: 'Numbers, verbs, specificity.' },
        { label: 'Formatting', value: 5, note: 'Dates and structure.' },
    ];

    const pipeline = [
        { company: 'Northwind', role: 'Senior Frontend Engineer', status: 'Interviewing', dot: 'var(--knotic-warning)', score: '74%', next: 'Follow up Thu' },
        { company: 'Lumen', role: 'Product Engineer', status: 'Applied', dot: 'var(--knotic-text)', score: '68%', next: 'Send portfolio' },
        { company: 'Arcadia', role: 'UI Engineer', status: 'Interested', dot: 'var(--knotic-muted)', score: '', next: 'Tailor CV' },
        { company: 'Halcyon', role: 'Frontend Lead', status: 'Offer', dot: 'var(--knotic-success)', score: '82%', next: 'Reply by Fri' },
        { company: 'Meridian', role: 'React Developer', status: 'Rejected', dot: 'var(--knotic-error)', score: '54%', next: '' },
    ];

    const limits = [
        { q: 'Free plan?', a: 'Three job analyses a month. CV scoring and tracking are not metered.' },
        { q: 'Which PDFs?', a: 'Text-based, up to 2 MB. No scans.' },
        { q: 'Does it auto-apply?', a: 'No. You apply yourself.' },
        { q: 'What is deterministic?', a: 'The job match score. The CV score is model-assessed.' },
        { q: 'Where is my CV stored?', a: 'With your account. Delete any version.' },
    ];

    return (
        <div className="min-h-screen bg-knotic-bg">
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:bg-knotic-text focus:px-3 focus:py-2 focus:text-sm focus:text-knotic-bg"
            >
                Skip to content
            </a>

            {/* ─── NAV ─── */}
            <header
                className={`fixed top-0 inset-x-0 z-50 transition-colors duration-200 ${
                    scrolled
                        ? 'bg-knotic-bg/90 backdrop-blur-md border-b border-knotic-border'
                        : 'bg-transparent border-b border-transparent'
                }`}
            >
                <nav className="max-w-[1120px] mx-auto px-6 h-16 flex items-center justify-between" aria-label="Main">
                    <Link to="/" className="flex items-center gap-2.5" aria-label="Knotic Sense home">
                        <span className="w-6 h-6 rounded-md bg-knotic-text text-knotic-bg flex items-center justify-center text-[13px] font-semibold">
                            K
                        </span>
                        <span className="text-[15px] font-medium tracking-[-0.01em] text-knotic-text">
                            Knotic Sense
                        </span>
                    </Link>

                    <div className="hidden md:flex items-center gap-7">
                        {navLinks.map((l) => (
                            <a
                                key={l.href}
                                href={l.href}
                                className="text-[13px] text-knotic-muted hover:text-knotic-text transition-colors"
                            >
                                {l.label}
                            </a>
                        ))}
                    </div>

                    <div className="hidden md:flex items-center gap-2">
                        <Link to="/login" className="btn-ghost !h-9 !px-3 !text-[13px]">
                            Sign in
                        </Link>
                        <Link to="/register" className="btn-primary btn-sm !h-9">
                            Create account
                        </Link>
                    </div>

                    <button
                        type="button"
                        onClick={() => setMenuOpen((v) => !v)}
                        className="md:hidden p-2 -mr-2 rounded-md text-knotic-muted hover:text-knotic-text hover:bg-knotic-subtle transition-colors"
                        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                        aria-expanded={menuOpen}
                        aria-controls="mobile-nav"
                    >
                        {menuOpen ? <X className="w-5 h-5" strokeWidth={1.5} /> : <Menu className="w-5 h-5" strokeWidth={1.5} />}
                    </button>
                </nav>

                {menuOpen && (
                    <div id="mobile-nav" className="md:hidden bg-knotic-bg border-b border-knotic-border px-6 pt-2 pb-5">
                        <div className="flex flex-col">
                            {navLinks.map((l) => (
                                <a
                                    key={l.href}
                                    href={l.href}
                                    onClick={() => setMenuOpen(false)}
                                    className="py-2.5 text-sm text-knotic-muted hover:text-knotic-text transition-colors"
                                >
                                    {l.label}
                                </a>
                            ))}
                        </div>
                        <div className="mt-3 pt-4 border-t border-knotic-border flex flex-col gap-2">
                            <Link to="/login" className="btn-secondary w-full">
                                Sign in
                            </Link>
                            <Link to="/register" className="btn-primary w-full">
                                Create account
                            </Link>
                        </div>
                    </div>
                )}
            </header>

            <main id="main">
                {/* ─── HERO ─── */}
                <section className="px-6 pt-32 pb-16 md:pt-40 md:pb-24">
                    <div className="max-w-[1120px] mx-auto grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-center lg:gap-16">
                        <div className="rise-in">
                            <p className="font-mono text-[11px] text-knotic-muted mb-6">
                                CV and job description
                            </p>
                            <h1 className="text-[2.5rem] leading-[1.03] sm:text-5xl lg:text-[3.5rem] font-medium tracking-[-0.04em] text-knotic-text max-w-[16ch] text-balance">
                                See how your CV matches a job.
                            </h1>
                            <p className="mt-6 text-[15px] md:text-base leading-relaxed text-knotic-muted max-w-[42ch] text-pretty">
                                Upload a CV. Paste a job description. Get a score and the
                                missing keywords.
                            </p>

                            <div className="mt-9 flex flex-col sm:flex-row sm:items-center gap-3">
                                <Link to="/register" className="group btn-primary !h-11 !px-5 !text-[15px] w-full sm:w-auto">
                                    Create free account
                                    <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" strokeWidth={1.75} />
                                </Link>
                                <a href="#report" className="btn-secondary !h-11 !px-5 !text-[15px] w-full sm:w-auto">
                                    See a sample report
                                </a>
                            </div>

                            <p className="mt-5 text-[13px] text-knotic-muted">
                                Free plan: 3 job analyses a month.
                            </p>
                        </div>

                        {/* Hero report — real fields, illustrative values */}
                        <div className="rise-in" style={{ animationDelay: '120ms' }}>
                            <div className="rounded-xl border border-knotic-border bg-knotic-card overflow-hidden">
                                <div className="flex items-center justify-between gap-3 px-5 h-12 border-b border-knotic-border">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <FileText className="w-3.5 h-3.5 text-knotic-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
                                        <span className="text-[13px] font-medium text-knotic-text truncate">
                                            Senior Frontend Engineer
                                        </span>
                                    </div>
                                    <span className="font-mono text-[11px] text-knotic-muted shrink-0">Northwind</span>
                                </div>

                                <div className="p-5">
                                    <div className="flex items-center gap-5">
                                        <ScoreGauge score={74} size="md" color="text-knotic-text" />
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-knotic-text">Strong match</p>
                                            <p className="mt-1 text-[13px] text-knotic-muted">
                                                Likely to pass ATS filters
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-6 space-y-4">
                                        <div>
                                            <p className="font-mono text-[11px] text-knotic-muted mb-2">found in CV</p>
                                            <div className="flex flex-wrap gap-1.5">
                                                <Chip>React</Chip>
                                                <Chip>TypeScript</Chip>
                                                <Chip>REST APIs</Chip>
                                                <Chip>Node.js</Chip>
                                            </div>
                                        </div>
                                        <div>
                                            <p className="font-mono text-[11px] text-knotic-muted mb-2">missing</p>
                                            <div className="flex flex-wrap gap-1.5">
                                                <Chip kind="missing">Docker</Chip>
                                                <Chip kind="missing">AWS</Chip>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="px-5 py-3 border-t border-knotic-border">
                                    <p className="font-mono text-[11px] text-knotic-muted tabular-nums">
                                        skills 40 · exp 25 · edu 15 · quality 15 · format 5
                                    </p>
                                </div>
                            </div>
                            <p className="mt-3 text-[13px] text-knotic-muted">Sample data.</p>
                        </div>
                    </div>
                </section>

                {/* ─── 01 WORKSPACE ─── */}
                <section className="px-6 py-16 md:py-24 border-t border-knotic-border">
                    <div className="max-w-[1120px] mx-auto grid gap-12 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-20">
                        <div>
                            <SectionHead
                                id="workspace"
                                index="01"
                                title="What it does."
                            />
                        </div>

                        <ul className="border-t border-knotic-border">
                            {capabilities.map(({ icon: Icon, title, body }) => (
                                <li
                                    key={title}
                                    className="grid grid-cols-[20px_minmax(0,1fr)] sm:grid-cols-[20px_170px_minmax(0,1fr)] gap-x-4 gap-y-1 py-6 border-b border-knotic-border"
                                >
                                    {createElement(Icon, {
                                        className: 'w-4 h-4 text-knotic-muted mt-0.5',
                                        strokeWidth: 1.5,
                                        'aria-hidden': true,
                                    })}
                                    <h3 className="text-sm font-medium text-knotic-text">{title}</h3>
                                    <p className="text-[13px] leading-relaxed text-knotic-muted col-start-2 sm:col-start-3 sm:mt-0">
                                        {body}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* ─── 02 STEPS ─── */}
                <section className="px-6 py-16 md:py-24 border-t border-knotic-border">
                    <div className="max-w-[1120px] mx-auto">
                        <SectionHead index="02" title="How it works." />
                        <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
                            {steps.map((step, i) => (
                                <div key={step.title} className="pt-5 border-t border-knotic-border">
                                    <span className="font-mono text-[11px] text-knotic-muted">
                                        {String(i + 1).padStart(2, '0')}
                                    </span>
                                    <h3 className="mt-3 text-sm font-medium text-knotic-text">{step.title}</h3>
                                    <p className="mt-2 text-[13px] leading-relaxed text-knotic-muted">{step.body}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ─── 03 SAMPLE REPORT ─── */}
                <section className="px-6 py-16 md:py-24 border-t border-knotic-border">
                    <div className="max-w-[1120px] mx-auto">
                        <SectionHead
                            id="report"
                            index="03"
                            title="The report."
                        />

                        <div className="mt-12 rounded-xl border border-knotic-border bg-knotic-card overflow-hidden">
                            <div className="flex flex-wrap items-center justify-between gap-3 px-5 md:px-7 py-4 border-b border-knotic-border">
                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-knotic-text">Senior Frontend Engineer</p>
                                    <p className="text-[13px] text-knotic-muted mt-0.5">Northwind · Remote</p>
                                </div>
                                <span className="font-mono text-[11px] text-knotic-muted">sample report</span>
                            </div>

                            <div className="grid lg:grid-cols-[280px_minmax(0,1fr)]">
                                {/* Left rail */}
                                <div className="p-6 md:p-7 lg:border-r border-knotic-border border-b lg:border-b-0">
                                    <div className="flex flex-col items-center">
                                        <ScoreGauge score={74} size="lg" color="text-knotic-text" />
                                        <p className="mt-4 text-sm font-medium text-knotic-text">Strong</p>
                                        <p className="mt-1 text-center text-[13px] text-knotic-muted">
                                            Likely to pass ATS filters
                                        </p>
                                    </div>

                                    <div className="mt-7 pt-5 border-t border-knotic-border space-y-3">
                                        {[
                                            ['Keywords', 78],
                                            ['Skills', 81],
                                            ['Experience', 70],
                                            ['Education', 75],
                                            ['Format', 86],
                                        ].map(([label, value]) => (
                                            <div key={label} className="grid grid-cols-[72px_1fr_32px] items-center gap-3">
                                                <span className="text-[13px] text-knotic-muted">{label}</span>
                                                <div className="h-1 rounded-full bg-knotic-subtle overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full bg-knotic-text/40"
                                                        style={{ width: `${value}%` }}
                                                    />
                                                </div>
                                                <span className="font-mono text-[11px] tabular-nums text-knotic-muted text-right">
                                                    {value}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Body */}
                                <div className="p-6 md:p-7">
                                    <div className="grid sm:grid-cols-2 gap-8">
                                        <div>
                                            <p className="font-mono text-[11px] text-knotic-muted mb-3">found in CV</p>
                                            <div className="flex flex-wrap gap-1.5">
                                                {['React', 'TypeScript', 'REST APIs', 'Node.js', 'Jest', 'CSS'].map((k) => (
                                                    <Chip key={k}>{k}</Chip>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <p className="font-mono text-[11px] text-knotic-muted mb-3">missing</p>
                                            <div className="flex flex-wrap gap-1.5">
                                                {['Docker', 'AWS', 'GraphQL'].map((k) => (
                                                    <Chip key={k} kind="missing">{k}</Chip>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-8 pt-6 border-t border-knotic-border">
                                        <p className="font-mono text-[11px] text-knotic-muted mb-3">suggested roles</p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {['Frontend Engineer', 'Full-stack Engineer', 'UI Engineer'].map((r) => (
                                                <span
                                                    key={r}
                                                    className="rounded-md bg-knotic-subtle px-2 py-1 text-[13px] text-knotic-text"
                                                >
                                                    {r}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="mt-8 pt-6 border-t border-knotic-border">
                                        <p className="font-mono text-[11px] text-knotic-muted mb-4">rewrite</p>
                                        <div className="space-y-3">
                                            <div className="grid grid-cols-[16px_minmax(0,1fr)] gap-3">
                                                <span className="font-mono text-[11px] text-knotic-muted mt-0.5">-</span>
                                                <p className="text-[13px] leading-relaxed text-knotic-muted line-through decoration-knotic-border">
                                                    Responsible for the frontend.
                                                </p>
                                            </div>
                                            <div className="grid grid-cols-[16px_minmax(0,1fr)] gap-3">
                                                <span className="font-mono text-[11px] text-knotic-muted mt-0.5">+</span>
                                                <p className="text-[13px] leading-relaxed text-knotic-text">
                                                    Rebuilt checkout in React and TypeScript.
                                                    First load 40% faster.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="px-5 md:px-7 py-3 border-t border-knotic-border">
                                <p className="text-[13px] text-knotic-muted">Sample data.</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ─── 04 PIPELINE ─── */}
                <section className="px-6 py-16 md:py-24 border-t border-knotic-border">
                    <div className="max-w-[1120px] mx-auto grid gap-12 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-20">
                        <div>
                            <SectionHead
                                id="pipeline"
                                index="04"
                                title="The pipeline."
                                lede="Five fixed stages."
                            />
                        </div>

                        <div className="self-start">
                            <div className="hidden sm:grid grid-cols-[1.4fr_1fr_104px_84px] gap-x-6 px-1 pb-2 border-b border-knotic-border">
                                <span className="font-mono text-[11px] text-knotic-muted">company</span>
                                <span className="font-mono text-[11px] text-knotic-muted">role</span>
                                <span className="font-mono text-[11px] text-knotic-muted">stage</span>
                                <span className="font-mono text-[11px] text-knotic-muted text-right">match</span>
                            </div>
                            <div className="border-t sm:border-t-0 border-knotic-border">
                                {pipeline.map((job) => (
                                    <PipelineRow key={job.company} {...job} />
                                ))}
                            </div>
                            <p className="mt-3 text-[13px] text-knotic-muted">Sample rows.</p>
                        </div>
                    </div>
                </section>

                {/* ─── 05 SCORING ─── */}
                <section className="px-6 py-16 md:py-24 border-t border-knotic-border">
                    <div className="max-w-[1120px] mx-auto grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:gap-20">
                        <div>
                            <SectionHead
                                id="scoring"
                                index="05"
                                title="How the score works."
                                lede="Five weights. No curve."
                            />

                            <div className="mt-10 border-t border-knotic-border">
                                {weights.map((w) => (
                                    <WeightRow key={w.label} {...w} />
                                ))}
                            </div>
                        </div>

                        <aside className="self-start rounded-xl border border-knotic-border bg-knotic-card p-6 md:p-7">
                            <p className="font-mono text-[11px] text-knotic-muted mb-4">model use</p>
                            <ul className="space-y-4">
                                <li className="grid grid-cols-[16px_minmax(0,1fr)] gap-3">
                                    <Check className="w-3.5 h-3.5 mt-1 text-knotic-muted" strokeWidth={1.75} aria-hidden="true" />
                                    <p className="text-[13px] text-knotic-muted">
                                        Parsing the PDF.
                                    </p>
                                </li>
                                <li className="grid grid-cols-[16px_minmax(0,1fr)] gap-3">
                                    <Check className="w-3.5 h-3.5 mt-1 text-knotic-muted" strokeWidth={1.75} aria-hidden="true" />
                                    <p className="text-[13px] text-knotic-muted">
                                        Writing the feedback.
                                    </p>
                                </li>
                            </ul>
                            <ul className="mt-4 space-y-4">
                                <li className="grid grid-cols-[16px_minmax(0,1fr)] gap-3">
                                    <X className="w-3.5 h-3.5 mt-1 text-knotic-muted" strokeWidth={1.75} aria-hidden="true" />
                                    <p className="text-[13px] text-knotic-muted">
                                        The match score. No model.
                                    </p>
                                </li>
                            </ul>
                            <p className="mt-5 pt-5 border-t border-knotic-border text-[13px] text-knotic-muted">
                                Same inputs, same score.
                            </p>
                        </aside>
                    </div>
                </section>

                {/* ─── 06 LIMITS ─── */}
                <section className="px-6 py-16 md:py-24 border-t border-knotic-border">
                    <div className="max-w-[1120px] mx-auto grid gap-12 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-20">
                        <div>
                            <SectionHead
                                id="limits"
                                index="06"
                                title="Limits."
                                lede="Know these before uploading anything."
                            />
                        </div>

                        <div className="border-t border-knotic-border">
                            {limits.map((item) => (
                                <details key={item.q} className="group border-b border-knotic-border">
                                    <summary className="flex items-center justify-between gap-4 py-4 cursor-pointer list-none text-sm text-knotic-text [&::-webkit-details-marker]:hidden">
                                        {item.q}
                                        <span
                                            className="font-mono text-[13px] text-knotic-muted transition-transform duration-150 group-open:rotate-45"
                                            aria-hidden="true"
                                        >
                                            +
                                        </span>
                                    </summary>
                                    <p className="pb-5 pr-8 text-[13px] leading-relaxed text-knotic-muted max-w-[62ch]">
                                        {item.a}
                                    </p>
                                </details>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ─── CTA ─── */}
                <section className="px-6 py-20 md:py-28 border-t border-knotic-border">
                    <div className="max-w-[1120px] mx-auto grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
                        <div>
                            <h2 className="text-[1.75rem] md:text-4xl font-medium tracking-[-0.03em] text-knotic-text max-w-[24ch] text-balance">
                                Score a CV in a minute.
                            </h2>
                            <p className="mt-4 text-[15px] leading-relaxed text-knotic-muted max-w-[52ch]">
                                One PDF, one job description, one score.
                            </p>
                        </div>
                        <div className="flex flex-col sm:flex-row md:flex-col items-stretch gap-3 md:w-[220px]">
                            <Link to="/register" className="group btn-primary !h-11 !px-5 !text-[15px] w-full">
                                Create free account
                                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" strokeWidth={1.75} />
                            </Link>
                            <a href="#report" className="btn-secondary !h-11 !px-5 !text-[15px] w-full">
                                Sample report
                            </a>
                        </div>
                    </div>
                </section>
            </main>

            {/* ─── FOOTER ─── */}
            <footer className="border-t border-knotic-border px-6 py-8">
                <div className="max-w-[1120px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <span className="w-5 h-5 rounded bg-knotic-text text-knotic-bg flex items-center justify-center text-[11px] font-semibold">
                            K
                        </span>
                        <p className="text-[13px] text-knotic-muted">
                            © {new Date().getFullYear()} Knotic Sense · Built by{' '}
                            <a
                                href="https://github.com/Hamdayrabby"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-knotic-text hover:underline"
                            >
                                Hamday Rabby
                            </a>
                        </p>
                    </div>
                    <div className="flex items-center gap-5">
                        <a
                            href="#limits"
                            className="text-[13px] text-knotic-muted hover:text-knotic-text transition-colors"
                        >
                            Limits
                        </a>
                        <a
                            href="https://github.com/Hamdayrabby/knotic_Sense"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-[13px] text-knotic-muted hover:text-knotic-text transition-colors"
                        >
                            <Github className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                            GitHub
                        </a>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
