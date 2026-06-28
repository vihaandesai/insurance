'use client';

import { motion } from 'framer-motion';
import { Shield, FileText, Zap, MessageSquare, Brain, BarChart3, ArrowRight, CheckCircle, Lock, Sparkles, Car, CreditCard, Upload } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-slate-950 overflow-hidden">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-white/20 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="Earnest Insurance" className="h-9 w-auto object-contain" />
            <span className="text-lg font-bold tracking-tight">Earnest<span className="text-brand-blue">Insurance</span></span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-neutral-600 dark:text-neutral-400">
            <a href="#features" className="hover:text-neutral-900 dark:hover:text-white transition">Features</a>
            <a href="#workflow" className="hover:text-neutral-900 dark:hover:text-white transition">Workflow</a>
            <a href="#security" className="hover:text-neutral-900 dark:hover:text-white transition">Security</a>
          </div>
          <Link href="/login" className="px-5 py-2 rounded-lg bg-brand-blue text-white text-sm font-medium hover:bg-brand-blue-dark transition">
            Sign in
          </Link>
        </div>
      </nav>

      {/* Hero with product mockup */}
      <section className="relative pt-40 pb-24 px-6 grid-bg">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-neutral-50 dark:to-slate-950 pointer-events-none" />
        <div className="absolute top-20 right-10 w-72 h-72 bg-brand-blue/10 rounded-full blur-3xl float" />
        <div className="absolute top-40 left-10 w-64 h-64 bg-brand-red/10 rounded-full blur-3xl float" style={{ animationDelay: '2s' }} />

        <div className="relative max-w-5xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-blue/10 text-brand-blue text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" /> AI-Powered Insurance Brokerage Platform
            </div>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.05] mb-6">
            Insurance brokerage,<br />
            <span className="gradient-text">reimagined by AI.</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto mb-10">
            Replace email chains and manual data entry with a centralized portal. Clients upload documents, AI extracts the data, CRM integration generates quotes — all in minutes.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/login" className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-brand-blue text-white font-semibold hover:bg-brand-blue-dark transition shadow-lg shadow-brand-blue/20">
              Enter Portal <ArrowRight className="w-4 h-4" />
            </Link>
            <a href="#features" className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 font-semibold hover:border-neutral-300 dark:hover:border-neutral-600 transition">
              Explore Features
            </a>
          </motion.div>

          {/* Product mockup — document extraction visualization */}
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-16 max-w-4xl mx-auto">
            <div className="glass-card rounded-2xl p-2 shadow-xl">
              <div className="flex gap-2 px-3 py-2 border-b border-neutral-100 dark:border-neutral-800">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
                <div className="ml-3 text-xs text-neutral-400">Earnest Insurance — New Application</div>
              </div>
              <div className="grid grid-cols-2 gap-4 p-6 bg-neutral-50/50 dark:bg-slate-950/50 rounded-b-xl">
                {/* Left: document */}
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-neutral-400 mb-2 flex items-center gap-1.5">
                    <Upload className="w-3 h-3" /> Emirates ID — Front
                  </div>
                  <motion.div initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1 }}
                    className="rounded-lg bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 p-4 aspect-[3:2]">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded bg-brand-blue/20" />
                        <div className="space-y-1 flex-1">
                          <div className="h-1.5 w-20 rounded bg-neutral-200 dark:bg-neutral-700" />
                          <div className="h-1.5 w-16 rounded bg-neutral-200 dark:bg-neutral-700" />
                        </div>
                      </div>
                      <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 1.5, delay: 1.2 }}
                        className="h-1.5 rounded bg-neutral-200 dark:bg-neutral-700" />
                      <motion.div initial={{ width: 0 }} animate={{ width: '80%' }} transition={{ duration: 1.5, delay: 1.4 }}
                        className="h-1.5 rounded bg-neutral-200 dark:bg-neutral-700" />
                      <motion.div initial={{ width: 0 }} animate={{ width: '60%' }} transition={{ duration: 1.5, delay: 1.6 }}
                        className="h-1.5 rounded bg-neutral-200 dark:bg-neutral-700" />
                      <div className="flex gap-2 mt-2">
                        <div className="h-6 w-16 rounded bg-neutral-100 dark:bg-neutral-800" />
                        <div className="h-6 w-12 rounded bg-neutral-100 dark:bg-neutral-800" />
                      </div>
                    </div>
                  </motion.div>
                </div>
                {/* Right: extracted data fields appearing */}
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-neutral-400 mb-2 flex items-center gap-1.5">
                    <Brain className="w-3 h-3 text-brand-blue" /> AI Extracted Data
                  </div>
                  {[
                    { label: 'Full Name', value: 'Ahmed Mansoori', delay: 1.3 },
                    { label: 'Nationality', value: 'Emirati', delay: 1.5 },
                    { label: 'Date of Birth', value: '15 March 1988', delay: 1.7 },
                    { label: 'Emirates ID', value: '784-1988-1234567-1', delay: 1.9 },
                    { label: 'Expiry Date', value: '14 Mar 2028', delay: 2.1 },
                  ].map((f, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: f.delay, duration: 0.4 }}
                      className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-neutral-100 dark:border-neutral-800">
                      <div>
                        <div className="text-[10px] text-neutral-400">{f.label}</div>
                        <div className="text-xs font-medium font-mono-data">{f.value}</div>
                      </div>
                      <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Statistics with micro-visualizations */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto">
            {[
              { value: '15min', label: 'Avg quote time', ring: 25 },
              { value: '100+', label: 'Agents onboard', ring: 70 },
              { value: '99%', label: 'Extraction accuracy', ring: 99 },
              { value: '24/7', label: 'AI processing', ring: 100 },
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.1 }}
                className="flex flex-col items-center">
                {/* Circular progress ring */}
                <div className="relative w-16 h-16 mb-3">
                  <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="4" className="text-neutral-200 dark:text-neutral-700" />
                    <motion.circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"
                      className="text-brand-blue"
                      initial={{ strokeDasharray: '0 176' }}
                      animate={{ strokeDasharray: `${(s.ring / 100) * 176} 176` }}
                      transition={{ delay: 1 + i * 0.15, duration: 1, ease: 'easeOut' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center text-lg font-bold gradient-text">{s.value}</div>
                </div>
                <div className="text-sm text-neutral-500">{s.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold tracking-tight mb-4">Everything in one platform</h2>
            <p className="text-neutral-500 text-lg">From document upload to policy issuance — fully automated.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Brain, title: 'AI Document Extraction', desc: 'OCR engine reads Emirates ID, driving license, and mulkiya. Extracts 25+ fields with confidence scores.' },
              { icon: Zap, title: 'CRM Automation', desc: 'Extracted data maps directly to CRM fields. One-click submission to insurer portals. No retyping.' },
              { icon: MessageSquare, title: 'Real-Time Messaging', desc: 'Built-in client-agent chat with read receipts, typing indicators, and file sharing. No more email chains.' },
              { icon: FileText, title: 'Document Management', desc: 'All uploads, extractions, quotes, and policies stored in one searchable, organized location.' },
              { icon: BarChart3, title: 'Analytics Dashboard', desc: 'Track conversion rates, agent productivity, revenue trends, and processing times in real-time.' },
              { icon: Shield, title: 'Role-Based Access', desc: 'Separate portals for clients and agents. Full audit logs, encrypted storage, MFA-ready.' },
            ].map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4 }}
                className="glass-card rounded-2xl p-7 group cursor-default transition border-neutral-200/60 dark:border-neutral-800/60">
                <div className="w-12 h-12 rounded-xl bg-brand-blue/10 flex items-center justify-center mb-5 group-hover:bg-brand-blue transition">
                  <f.icon className="w-6 h-6 text-brand-blue group-hover:text-white transition" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-neutral-500 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Social proof — testimonials */}
      <section className="py-16 px-6 bg-neutral-100/50 dark:bg-slate-900/30">
        <div className="max-w-5xl mx-auto">
          <h3 className="text-center text-sm font-semibold text-neutral-400 uppercase tracking-wider mb-8">Trusted by insurance professionals</h3>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name: 'Sarah Chen', role: 'Motor Insurance Specialist', initials: 'SC', quote: 'Cut my quote processing time from 2 hours to 15 minutes. The OCR extraction is scary accurate.' },
              { name: 'Ahmed Mansoori', role: 'Client — Dubai', initials: 'AM', quote: 'Uploaded my documents and got quotes before I finished my coffee. No paperwork, no back-and-forth.' },
              { name: 'Priya Sharma', role: 'Senior Broker', initials: 'PS', quote: 'The CRM integration alone saves my team 10+ hours per week. Game changer for our brokerage.' },
            ].map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="glass-card rounded-2xl p-6">
                <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed mb-4">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-blue text-white flex items-center justify-center text-sm font-bold">{t.initials}</div>
                  <div>
                    <div className="text-sm font-semibold">{t.name}</div>
                    <div className="text-xs text-neutral-400">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          {/* Insurer partner logos */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-8 opacity-50">
            {['AIG', 'Tokio Marine', 'Sukoon', 'Liwa', 'AXA', 'Allianz'].map((name, i) => (
              <div key={i} className="text-lg font-bold text-neutral-400 dark:text-neutral-500">{name}</div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow — animated timeline */}
      <section id="workflow" className="py-24 px-6 bg-neutral-100/50 dark:bg-slate-900/30">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold tracking-tight mb-4">From upload to quote in 6 steps</h2>
            <p className="text-neutral-500 text-lg">The entire workflow, automated.</p>
          </div>
          {/* Horizontal timeline on desktop */}
          <div className="hidden md:block relative">
            {/* Connecting line */}
            <motion.div initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.5, ease: 'easeOut' }}
              className="absolute top-10 left-0 right-0 h-0.5 border-t-2 border-dashed border-neutral-300 dark:border-neutral-700 origin-left" />
            <div className="grid grid-cols-6 gap-2 relative">
              {[
                { step: 1, title: 'Upload', desc: 'Client uploads documents', icon: Upload },
                { step: 2, title: 'Extract', desc: 'AI reads all fields', icon: Brain },
                { step: 3, title: 'Review', desc: 'Agent verifies data', icon: CheckCircle },
                { step: 4, title: 'CRM Sync', desc: 'Auto-mapped to insurer', icon: Zap },
                { step: 5, title: 'Quote', desc: 'Premium generated', icon: FileText },
                { step: 6, title: 'Notify', desc: 'Client gets quote PDF', icon: MessageSquare },
              ].map((s, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }}
                  className="flex flex-col items-center text-center">
                  <div className="w-20 h-20 rounded-2xl bg-brand-blue text-white flex items-center justify-center mb-4 shadow-md">
                    <s.icon className="w-8 h-8" />
                  </div>
                  <div className="text-sm font-semibold">{s.title}</div>
                  <div className="text-xs text-neutral-400 mt-1">{s.desc}</div>
                </motion.div>
              ))}
            </div>
          </div>
          {/* Vertical stepper on mobile */}
          <div className="md:hidden space-y-4">
            {[
              { step: 1, title: 'Upload', desc: 'Client uploads documents', icon: Upload },
              { step: 2, title: 'Extract', desc: 'AI reads all fields', icon: Brain },
              { step: 3, title: 'Review', desc: 'Agent verifies data', icon: CheckCircle },
              { step: 4, title: 'CRM Sync', desc: 'Auto-mapped to insurer', icon: Zap },
              { step: 5, title: 'Quote', desc: 'Premium generated', icon: FileText },
              { step: 6, title: 'Notify', desc: 'Client gets quote PDF', icon: MessageSquare },
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="flex items-center gap-4 p-4 rounded-xl glass-card">
                <div className="w-12 h-12 rounded-xl bg-brand-blue text-white flex items-center justify-center shrink-0">
                  <s.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold text-sm">{s.title}</div>
                  <div className="text-xs text-neutral-500">{s.desc}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Security */}
      <section id="security" className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex w-16 h-16 rounded-2xl bg-brand-blue/10 items-center justify-center mb-6">
            <Lock className="w-8 h-8 text-brand-blue" />
          </div>
          <h2 className="text-4xl font-bold tracking-tight mb-4">Enterprise-grade security</h2>
          <p className="text-neutral-500 text-lg mb-12 max-w-2xl mx-auto">Built for insurance. Every layer designed with compliance and data protection in mind.</p>
          <div className="grid md:grid-cols-3 gap-6">
            {['JWT Authentication', 'Encrypted Storage', 'Role-Based Access', 'Full Audit Logs', 'MFA-Ready Architecture', 'Session Management'].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3 p-4 rounded-xl glass-card">
                <CheckCircle className="w-5 h-5 text-brand-blue shrink-0" />
                <span className="text-sm font-medium">{s}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center glass-card rounded-3xl p-16 glow-blue">
          <h2 className="text-4xl font-bold tracking-tight mb-4">Ready to modernize?</h2>
          <p className="text-neutral-500 text-lg mb-8">Experience the portal as a client or agent.</p>
          <Link href="/login" className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-brand-blue text-white font-semibold hover:bg-brand-blue-dark transition shadow-lg shadow-brand-blue/20">
            Enter Portal <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-neutral-100 dark:border-neutral-800 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="Earnest Insurance" className="h-7 w-auto object-contain" />
            <span className="text-sm font-semibold">Earnest Insurance</span>
          </div>
          <p className="text-sm text-neutral-400">© 2026 Earnest Insurance. AI-Powered Brokerage Platform.</p>
        </div>
      </footer>
    </div>
  );
}