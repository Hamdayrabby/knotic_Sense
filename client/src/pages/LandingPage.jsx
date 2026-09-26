import { useEffect, useState, createElement } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Target,
    Brain,
    FileText,
    Briefcase,
    Upload,
    PenLine,
    BarChart3,
    ArrowRight,
    Github,
    Menu,
    X,
    Check,
} from 'lucide-react';

import FeatureCard from '../components/landing/FeatureCard';
import StepCard from '../components/landing/StepCard';

/* ═══════════════════════════════ LANDING PAGE ═══════════════════════════════ */
const LandingPage = () => {
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        if (isAuthenticated) navigate('/dashboard', { replace: true });
    }, [isAuthenticated, navigate]);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 24);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const features = [
        {
            icon: Target,
            title: 'ATS score analysis',
            description: 'Get an instant ATS-readiness score — completeness, formatting, and keyword richness checked before you apply.',
        },
        {
            icon: Brain,
            title: 'AI role suggestions',
            description: 'Upload your CV and let AI analyze your profile to suggest the roles that genuinely fit your skills and experience.',
        },
        {
            icon: FileText,
            title: 'CV vs JD gap analysis',
            description: 'Compare your CV against any job description. See exactly which keywords are missing and which already match.',
        },
        {
            icon: Briefcase,
            title: 'Application tracker',
            description: 'Every application in one pipeline — from saved to offer. Notes, statuses, and tailored CV versions per role.',
        },
    ];

    const steps = [
        {
            icon: Upload,
            title: 'Upload your CV',
            description: 'Upload a PDF to get an instant ATS score and AI-suggested roles that fit your profile.',
        },
        {
            icon: PenLine,
            title: 'Paste a job description',
            description: 'Add a job you\'re interested in and paste its description to see the gaps between your CV and the role.',
        },
        {
            icon: BarChart3,
            title: 'Close the gaps & apply',
            description: 'Review matched vs missing keywords, act on suggestions, then apply with a tailored CV.',
        },
    ];

    return (
        <div className="min-h-screen bg-knotic-bg">

            {/* ─── NAVBAR ─── */}
            <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${scrolled ? 'bg-knotic-bg/85 backdrop-blur-md border-b border-knotic-border' : 'bg-transparent'}`}>
                <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-md bg-knotic-text text-knotic-bg flex items-center justify-center text-[13px] font-bold">K</span>
                        <span className="text-[15px] font-semibold tracking-tight text-knotic-text">Knotic Sense</span>
                    </div>

                    <div className="hidden md:flex items-center gap-2">
                        <Link to="/login" className="btn-ghost">
                            Sign in
                        </Link>
                        <Link to="/register" className="btn-primary btn-sm !h-9 !px-4">
                            Get started
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="md:hidden p-2 rounded-md text-knotic-muted hover:text-knotic-text hover:bg-knotic-subtle"
                    >
                        {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>

                {mobileMenuOpen && (
                    <div className="md:hidden bg-knotic-bg border-b border-knotic-border px-6 py-4 space-y-1">
                        <Link to="/login" className="block w-full text-left px-3 py-2.5 text-sm font-medium text-knotic-text rounded-lg hover:bg-knotic-subtle transition-colors">
                            Sign in
                        </Link>
                        <Link to="/register" className="block w-full text-center btn-primary mt-2">
                            Get started free
                        </Link>
                    </div>
                )}
            </nav>

            {/* ─── HERO ─── */}
            <section className="pt-36 md:pt-44 pb-16 md:pb-24 px-6">
                <div className="max-w-3xl mx-auto text-center rise-in">
                    <p className="eyebrow mb-5">CV gap analysis &amp; job tracking</p>
                    <h1 className="text-[2.75rem] leading-[1.05] md:text-7xl font-semibold tracking-tighter text-knotic-text mb-6">
                        Know your CV's weak spots before recruiters do.
                    </h1>
                    <p className="text-base md:text-lg text-knotic-muted max-w-xl mx-auto mb-10 leading-relaxed">
                        Compare your CV against any job description, see exactly what's missing, and track every application in one quiet, focused workspace.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                        <Link
                            to="/register"
                            className="group btn-primary !h-11 !px-6 !text-[15px] w-full sm:w-auto"
                        >
                            Get started free
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                        </Link>
                        <a
                            href="#features"
                            className="btn-secondary !h-11 !px-6 !text-[15px] w-full sm:w-auto"
                        >
                            See how it works
                        </a>
                    </div>
                </div>

                {/* Product mock */}
                <div className="max-w-3xl mx-auto mt-16 md:mt-20 rise-in" style={{ animationDelay: '150ms' }}>
                    <div className="rounded-xl border border-knotic-border bg-knotic-card overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                        {/* Window chrome */}
                        <div className="flex items-center gap-1.5 px-4 h-10 border-b border-knotic-border">
                            <span className="w-2.5 h-2.5 rounded-full bg-knotic-border" />
                            <span className="w-2.5 h-2.5 rounded-full bg-knotic-border" />
                            <span className="w-2.5 h-2.5 rounded-full bg-knotic-border" />
                        </div>
                        {/* Mock content */}
                        <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] divide-y sm:divide-y-0 sm:divide-x divide-knotic-border">
                            {/* Mini sidebar */}
                            <div className="p-4 hidden sm:block">
                                {['Dashboard', 'Jobs', 'Resume', 'Settings'].map((item, i) => (
                                    <div
                                        key={item}
                                        className={`text-xs px-2 py-1.5 rounded-md mb-1 ${i === 0 ? 'bg-knotic-subtle text-knotic-text font-medium' : 'text-knotic-muted'}`}
                                    >
                                        {item}
                                    </div>
                                ))}
                            </div>
                            {/* Match panel */}
                            <div className="p-6">
                                <div className="flex items-start justify-between mb-5">
                                    <div>
                                        <p className="eyebrow mb-1.5">Match score</p>
                                        <p className="text-3xl font-semibold tracking-tight text-knotic-text">87%</p>
                                    </div>
                                    <div className="flex gap-1 items-end h-12" aria-hidden="true">
                                        {[35, 55, 40, 70, 60, 87].map((h, i) => (
                                            <span
                                                key={i}
                                                className={`w-2 rounded-sm ${i === 5 ? 'bg-knotic-accent' : 'bg-knotic-border'}`}
                                                style={{ height: `${h}%` }}
                                            />
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-knotic-muted">React, TypeScript, REST APIs</span>
                                        <span className="text-knotic-success font-medium">Matched</span>
                                    </div>
                                    <div className="h-1.5 rounded-full bg-knotic-subtle overflow-hidden">
                                        <div className="h-full w-[87%] bg-knotic-success/70 rounded-full" />
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-knotic-muted">Docker, AWS</span>
                                        <span className="text-knotic-warning font-medium">Missing</span>
                                    </div>
                                    <div className="h-1.5 rounded-full bg-knotic-subtle overflow-hidden">
                                        <div className="h-full w-[13%] bg-knotic-warning/70 rounded-full" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ─── FEATURES ─── */}
            <section id="features" className="py-20 md:py-28 px-6">
                <div className="max-w-6xl mx-auto">
                    <div className="max-w-xl mb-12 md:mb-16">
                        <p className="eyebrow mb-4">Features</p>
                        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-knotic-text mb-4">
                            Everything you need to land the interview.
                        </h2>
                        <p className="text-knotic-muted leading-relaxed">
                            CV management, gap analysis, and application tracking — nothing more, nothing less.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-knotic-border rounded-xl border border-knotic-border overflow-hidden">
                        {features.map((feature, i) => (
                            <div key={feature.title} className="bg-knotic-bg">
                                <FeatureCard {...feature} delay={i * 80} />
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ─── HOW IT WORKS ─── */}
            <section className="py-20 md:py-28 px-6 border-t border-knotic-border">
                <div className="max-w-6xl mx-auto">
                    <div className="max-w-xl mb-12 md:mb-16">
                        <p className="eyebrow mb-4">How it works</p>
                        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-knotic-text">
                            Three steps to a stronger CV.
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
                        {steps.map((step, i) => (
                            <StepCard key={step.title} number={i + 1} {...step} delay={i * 120} />
                        ))}
                    </div>
                </div>
              </section>

            {/* ─── STATS STRIP ─── */}
            <section className="border-t border-knotic-border">
                <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-knotic-border">
                    {[
                        { value: '100%', label: 'Free to use' },
                        { value: '5', label: 'Pipeline stages' },
                        { value: 'Unlimited', label: 'Jobs & resumes' },
                    ].map(({ value, label }) => (
                        <div key={label} className="py-10 text-center">
                            <p className="text-2xl font-semibold tracking-tight text-knotic-text mb-1">{value}</p>
                            <p className="text-sm text-knotic-muted">{label}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ─── WHY KNOTIC ─── */}
            <section className="py-20 md:py-28 px-6 border-t border-knotic-border">
                <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-20 items-center">
                    <div>
                        <p className="eyebrow mb-4">Why Knotic Sense</p>
                        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-knotic-text mb-5 leading-tight">
                            Stop guessing. See the gaps.
                        </h2>
                        <p className="text-knotic-muted leading-relaxed mb-8">
                            Most applicants never learn why their CV gets filtered out. Knotic Sense compares it against any job description — showing missing keywords, skill gaps, and exactly what to add before you hit "Apply."
                        </p>
                        <ul className="space-y-3.5">
                            {[
                                'ATS readiness score before you apply',
                                'AI-suggested job roles based on your CV',
                                'Missing keywords and skill gaps, instantly',
                            ].map((point) => (
                                <li key={point} className="flex items-start gap-3 text-sm text-knotic-text">
                                    <Check className="w-4 h-4 text-knotic-accent mt-0.5 shrink-0" strokeWidth={2} />
                                    {point}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Mock report card */}
                    <div className="rounded-xl border border-knotic-border bg-knotic-card p-7 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                        <div className="flex items-baseline justify-between pb-5 border-b border-knotic-border mb-5">
                            <p className="text-sm font-medium text-knotic-text">Senior Frontend Engineer</p>
                            <p className="text-sm font-semibold tabular-nums text-knotic-text">87%</p>
                        </div>

                        <p className="eyebrow mb-3">Found in your CV</p>
                        <div className="flex flex-wrap gap-2 mb-6">
                            {['React', 'Node.js', 'MongoDB', 'REST API', 'TypeScript'].map(kw => (
                                <span key={kw} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-knotic-subtle text-xs text-knotic-text">
                                    <Check className="w-3 h-3 text-knotic-success" strokeWidth={2.5} />
                                    {kw}
                                </span>
                            ))}
                        </div>

                        <p className="eyebrow mb-3">Missing from your CV</p>
                        <div className="flex flex-wrap gap-2">
                            {['Docker', 'AWS'].map(kw => (
                                <span key={kw} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-dashed border-knotic-warning/50 text-xs text-knotic-warning">
                                    {kw}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ─── TECHNOLOGY ─── */}
            <section className="py-20 md:py-28 px-6 border-t border-knotic-border">
                <div className="max-w-6xl mx-auto">
                    <div className="max-w-xl mb-12 md:mb-16">
                        <p className="eyebrow mb-4">Under the hood</p>
                        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-knotic-text mb-4">
                            Built for accuracy and speed.
                        </h2>
                        <p className="text-knotic-muted leading-relaxed">
                            A modern stack and deterministic scoring — realistic results you can trust.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-knotic-border rounded-xl border border-knotic-border overflow-hidden">
                        {[
                            {
                                title: 'Modern architecture',
                                description: 'Built on the MERN stack with a custom lightweight design system — fast, responsive, and consistent across devices.',
                            },
                            {
                                title: 'Deterministic scoring',
                                description: 'The ATS algorithm normalizes text, prevents keyword stuffing, and evaluates experience and degree relevance strictly.',
                            },
                            {
                                title: 'Structured PDF extraction',
                                description: 'Resumes are parsed instantly and organized by Gemini into precise skills, experience timelines, and education history.',
                            },
                            {
                                title: 'Zero-hallucination design',
                                description: 'Keyword extraction is decoupled from semantic analysis, so your score reflects your real experience — not AI fabrication.',
                            },
                        ].map((item) => (
                            <div key={item.title} className="bg-knotic-bg p-8">
                                <h3 className="text-[15px] font-semibold text-knotic-text mb-2">{item.title}</h3>
                                <p className="text-sm text-knotic-muted leading-relaxed">{item.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ─── FINAL CTA ─── */}
            <section className="py-24 md:py-32 px-6 border-t border-knotic-border">
                <div className="max-w-2xl mx-auto text-center">
                    <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-knotic-text mb-5">
                        Ready to optimize your CV?
                    </h2>
                    <p className="text-knotic-muted text-lg max-w-md mx-auto mb-10 leading-relaxed">
                        Upload your CV, paste a job description, and discover exactly what to improve.
                    </p>
                    <Link
                        to="/register"
                        className="group inline-flex btn-primary !h-11 !px-7 !text-[15px]"
                    >
                        Create free account
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                </div>
            </section>

            {/* ─── FOOTER ─── */}
            <footer className="border-t border-knotic-border py-8 px-6">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded bg-knotic-text text-knotic-bg flex items-center justify-center text-[11px] font-bold">K</span>
                        <p className="text-sm text-knotic-muted">
                            © {new Date().getFullYear()} Knotic Sense · Built by{' '}
                            <a
                                href="https://github.com/Hamdayrabby"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-knotic-text hover:text-knotic-accent transition-colors"
                            >
                                Hamday Rabby
                            </a>
                        </p>
                    </div>
                    <a
                        href="https://github.com/Hamdayrabby/knotic_Sense"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-knotic-muted hover:text-knotic-text transition-colors text-sm"
                    >
                        <Github className="w-4 h-4" strokeWidth={1.75} />
                        GitHub
                    </a>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
