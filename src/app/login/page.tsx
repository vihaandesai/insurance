'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Briefcase, ArrowRight, Mail, Lock, Eye, EyeOff, CheckCircle, Loader2,
  Phone, ShieldCheck, KeyRound, AlertCircle, ChevronDown, Check
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';

const countryCodes = [
  { code: '+971', flag: '🇦🇪', label: 'UAE' },
  { code: '+966', flag: '🇸🇦', label: 'Saudi Arabia' },
  { code: '+965', flag: '🇰🇼', label: 'Kuwait' },
  { code: '+974', flag: '🇶🇦', label: 'Qatar' },
  { code: '+973', flag: '🇧🇭', label: 'Bahrain' },
  { code: '+968', flag: '🇴🇲', label: 'Oman' },
  { code: '+1', flag: '🇺🇸', label: 'USA' },
  { code: '+44', flag: '🇬🇧', label: 'UK' },
  { code: '+91', flag: '🇮🇳', label: 'India' },
  { code: '+92', flag: '🇵🇰', label: 'Pakistan' },
  { code: '+880', flag: '🇧🇩', label: 'Bangladesh' },
  { code: '+94', flag: '🇱🇰', label: 'Sri Lanka' },
  { code: '+60', flag: '🇲🇾', label: 'Malaysia' },
  { code: '+65', flag: '🇸🇬', label: 'Singapore' },
  { code: '+27', flag: '🇿🇦', label: 'South Africa' },
  { code: '+234', flag: '🇳🇬', label: 'Nigeria' },
  { code: '+20', flag: '🇪🇬', label: 'Egypt' },
  { code: '+254', flag: '🇰🇪', label: 'Kenya' },
  { code: '+86', flag: '🇨🇳', label: 'China' },
  { code: '+81', flag: '🇯🇵', label: 'Japan' },
];

// Password strength requirements
const pwRequirements = [
  { label: 'At least 8 characters', test: (pw: string) => pw.length >= 8 },
  { label: 'Uppercase letter (A–Z)', test: (pw: string) => /[A-Z]/.test(pw) },
  { label: 'Lowercase letter (a–z)', test: (pw: string) => /[a-z]/.test(pw) },
  { label: 'Number (0–9)', test: (pw: string) => /\d/.test(pw) },
  { label: 'Special character (!@#$…)', test: (pw: string) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(pw) },
];

export default function LoginPage() {
  const [selectedRole, setSelectedRole] = useState<'client' | 'agent'>('client');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneCountryCode, setPhoneCountryCode] = useState('+971');
  const [phoneDropdownOpen, setPhoneDropdownOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [consent, setConsent] = useState(false);
  const [phase, setPhase] = useState<'login' | '2fa' | 'verifying'>('login');
  const [otp, setOtp] = useState(['', '', '', '']);
  const [otpError, setOtpError] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [agentError, setAgentError] = useState('');
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const router = useRouter();
  const { login } = useApp();

  const roles = [
    { id: 'client' as const, label: 'Client', icon: User, desc: 'Upload documents, track quotes, chat with your broker' },
    { id: 'agent' as const, label: 'Agent', icon: Briefcase, desc: 'Restricted — agent access requires verification' },
  ];

  // Password strength computation
  const pwChecks = useMemo(() => pwRequirements.map(r => r.test(password)), [password]);
  const pwScore = useMemo(() => pwChecks.filter(Boolean).length, [pwChecks]);
  const pwMet = pwScore === pwRequirements.length;
  const pwMatch = password.length > 0 && password === confirmPassword;
  const passwordsMatch = password === confirmPassword && password.length > 0;

  const pwStrengthLabel = useMemo(() => {
    if (pwScore === 0) return { label: '', color: '' };
    if (pwScore <= 1) return { label: 'Very Weak', color: 'bg-red-500' };
    if (pwScore <= 2) return { label: 'Weak', color: 'bg-orange-500' };
    if (pwScore <= 3) return { label: 'Fair', color: 'bg-yellow-500' };
    if (pwScore <= 4) return { label: 'Good', color: 'bg-blue-500' };
    return { label: 'Strong', color: 'bg-green-500' };
  }, [pwScore]);

  // Auto-focus first OTP box when entering 2FA phase
  useEffect(() => {
    if (phase === '2fa' && otpRefs.current[0]) {
      otpRefs.current[0]?.focus();
    }
  }, [phase]);

  const send2FAEmail = async (userEmail: string, code: string) => {
    try {
      await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: 'Earnest Insurance <onboarding@resend.dev>',
          to: userEmail,
          subject: `Your Earnest Insurance Verification Code: ${code}`,
          html: `
            <div style="font-family: Inter, sans-serif; max-width: 480px; margin: 0 auto; background: #f8f9fa; padding: 40px 20px;">
              <div style="background: white; border-radius: 16px; padding: 40px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); text-align: center;">
                <div style="display: flex; align-items: center; justify-content: center; gap: 12px; margin-bottom: 32px;">
                  <div style="width: 40px; height: 40px; border-radius: 10px; background: linear-gradient(135deg, #0A3D91, #1a5fc4); display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 18px;">E</div>
                  <span style="font-weight: 700; font-size: 18px; color: #1a1a1a;">Earnest Insurance</span>
                </div>
                <h1 style="font-size: 22px; color: #1a1a1a; margin-bottom: 8px;">🔐 Two-Factor Authentication</h1>
                <p style="color: #666; font-size: 14px; line-height: 1.6; margin-bottom: 28px;">
                  Use the code below to complete your sign-in. This code expires in 10 minutes.
                </p>
                <div style="background: #f0f4ff; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
                  <p style="color: #999; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 12px 0;">Your Verification Code</p>
                  <p style="font-size: 36px; font-weight: 800; color: #0A3D91; letter-spacing: 8px; margin: 0; font-family: monospace;">${code}</p>
                </div>
                <p style="color: #999; font-size: 12px; margin: 0;">If you didn't request this code, please ignore this email.</p>
                <p style="color: #bbb; font-size: 11px; margin-top: 24px;">© 2026 Earnest Insurance. AI-Powered Brokerage Platform.</p>
              </div>
            </div>
          `,
        }),
      });
    } catch (e) {
      // silent fail
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    // Agent restriction: require specific credentials
    if (selectedRole === 'agent') {
      const agentEmail = email.trim().toLowerCase();
      const agentPass = password.trim();
      // Demo agent credential check
      if (agentEmail !== 'sarah.chen@earnestinsurance.com' || agentPass !== 'earnest2026') {
        setAgentError('Invalid agent credentials. Use sarah.chen@earnestinsurance.com / earnest2026 for demo.');
        return;
      }
      // Agent goes straight in (no 2FA for demo — only client has 2FA)
      login('agent', 'Sarah Chen', 'sarah.chen@earnestinsurance.com');
      router.push('/dashboard');
      return;
    }

    // Client login: require consent + phone + password meeting requirements + passwords match
    if (!consent) return;
    if (!phone.trim()) return;
    if (!pwMet) return;
    if (!passwordsMatch) return;

    // Generate 4-digit OTP and send via email
    const code = String(Math.floor(1000 + Math.random() * 9000));
    sessionStorage.setItem('ei_otp', code);
    sessionStorage.setItem('ei_pending_login', JSON.stringify({
      role: 'client',
      name: name.trim() || 'Client User',
      email: email.trim() || 'demo@earnestinsurance.com',
      phone: `${phoneCountryCode} ${phone.trim()}`,
    }));

    setSendingEmail(true);
    await send2FAEmail(email.trim() || 'demo@earnestinsurance.com', code);
    setSendingEmail(false);
    setPhase('2fa');
  };

  const handleOtpChange = (idx: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    setOtp(prev => {
      const next = [...prev];
      next[idx] = value;
      return next;
    });
    setOtpError(false);
    if (value && idx < 3) otpRefs.current[idx + 1]?.focus();
  };

  const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (pasted.length > 0) {
      setOtp(pasted.split('').concat(Array(4).fill('')).slice(0, 4));
      otpRefs.current[Math.min(pasted.length, 3)]?.focus();
    }
  };

  const verifyOtp = () => {
    const entered = otp.join('');
    const stored = sessionStorage.getItem('ei_otp');
    if (entered === stored && entered.length === 4) {
      setPhase('verifying');
      setTimeout(() => {
        const pending = JSON.parse(sessionStorage.getItem('ei_pending_login') || '{}');
        login('client', pending.name || 'Client User', pending.email || 'demo@earnestinsurance.com');
        sessionStorage.removeItem('ei_otp');
        sessionStorage.removeItem('ei_pending_login');
        router.push('/dashboard');
      }, 1500);
    } else {
      setOtpError(true);
      setOtp(['', '', '', '']);
      otpRefs.current[0]?.focus();
    }
  };

  const clientCanSubmit = consent && phone.trim() && pwMet && passwordsMatch;

  return (
    <div className="min-h-screen flex">
      {/* Left panel — gradient mesh */}
      <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-slate-950">
        {/* Gradient mesh blobs */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-blue/30 rounded-full blur-[120px] mesh-blob" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-brand-red/20 rounded-full blur-[100px] mesh-blob" style={{ animationDelay: '4s' }} />
        <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-brand-blue-dark/20 rounded-full blur-[80px] mesh-blob" style={{ animationDelay: '8s' }} />
        <div className="absolute inset-0 grid-bg opacity-30" />

        <div className="relative z-10 flex flex-col justify-between p-16 text-white">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="Earnest Insurance" className="h-10 w-auto object-contain" />
            <span className="text-xl font-bold">Earnest Insurance</span>
          </div>
          <div>
            <h1 className="text-4xl font-bold leading-tight mb-4">The future of<br />insurance brokerage.</h1>
            <p className="text-white/70 text-lg max-w-md">AI-powered document extraction, CRM automation, and real-time messaging — all in one enterprise platform.</p>
            <div className="mt-12 space-y-4">
              {['99% extraction accuracy', '15-minute average quote time', '100+ agents onboard', 'Fully automated CRM integration'].map((t, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.1 }}
                  className="flex items-center gap-3 text-white/90">
                  <div className="w-5 h-5 rounded-full bg-brand-blue/30 flex items-center justify-center">
                    <CheckCircle className="w-3.5 h-3.5 text-brand-blue-light" />
                  </div>
                  {t}
                </motion.div>
              ))}
            </div>
          </div>
          <p className="text-white/40 text-sm">© 2026 Earnest Insurance. All rights reserved.</p>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-neutral-50 dark:bg-slate-950 overflow-y-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md my-8">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <img src="/logo.png" alt="Earnest Insurance" className="h-9 w-auto object-contain" />
            <span className="text-lg font-bold">Earnest Insurance</span>
          </div>

          <AnimatePresence mode="wait">
            {/* PHASE: LOGIN */}
            {phase === 'login' && (
              <motion.div key="login" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-3xl font-bold tracking-tight mb-2">Welcome back</h2>
                <p className="text-neutral-500 mb-8">Select your role and sign in to the portal.</p>

                {/* Role selector */}
                <div className="grid grid-cols-2 gap-2 mb-6 p-1 rounded-xl bg-neutral-100 dark:bg-slate-900/50">
                  {roles.map(r => (
                    <button key={r.id} onClick={() => { setSelectedRole(r.id); setAgentError(''); }}
                      className={`flex items-center gap-3 p-3.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                        selectedRole === r.id
                          ? 'bg-brand-blue text-white shadow-md'
                          : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                      }`}>
                      <r.icon className="w-4 h-4 shrink-0" />
                      {r.label}
                    </button>
                  ))}
                </div>

                <motion.p key={selectedRole} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="text-xs text-neutral-500 mb-6">
                  {roles.find(r => r.id === selectedRole)?.desc}
                </motion.p>

                {agentError && (
                  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                    className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-red-700 dark:text-red-400 font-medium">{agentError}</p>
                    </div>
                  </motion.div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5 block">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                      <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder={selectedRole === 'agent' ? 'Sarah Chen' : 'Vihaan Desai'}
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 outline-none transition text-sm" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5 block">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                      <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder={selectedRole === 'agent' ? 'sarah.chen@earnestinsurance.com' : 'you@email.com'}
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 outline-none transition text-sm" />
                    </div>
                  </div>

                  {/* Phone — client only, with country code dropdown */}
                  {selectedRole === 'client' && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                      <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5 block">Phone Number</label>
                      <div className="flex gap-2">
                        {/* Country code dropdown */}
                        <div className="relative shrink-0">
                          <button type="button" onClick={() => setPhoneDropdownOpen(!phoneDropdownOpen)}
                            className="flex items-center gap-1.5 px-3 py-3 rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 outline-none transition text-sm font-medium min-w-[80px]">
                            <span className="text-base">{countryCodes.find(c => c.code === phoneCountryCode)?.flag || '🌐'}</span>
                            <span className="text-xs">{phoneCountryCode}</span>
                            <ChevronDown className="w-3 h-3 text-neutral-400" />
                          </button>
                          <AnimatePresence>
                            {phoneDropdownOpen && (
                              <>
                                <div className="fixed inset-0 z-10" onClick={() => setPhoneDropdownOpen(false)} />
                                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                                  className="absolute top-full mt-1 left-0 w-56 max-h-64 overflow-y-auto rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 shadow-xl z-20">
                                  {countryCodes.map(c => (
                                    <button key={c.code} type="button" onClick={() => { setPhoneCountryCode(c.code); setPhoneDropdownOpen(false); }}
                                      className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-brand-blue/5 transition text-left ${phoneCountryCode === c.code ? 'bg-brand-blue/10 text-brand-blue font-medium' : ''}`}>
                                      <span className="text-base">{c.flag}</span>
                                      <span className="flex-1">{c.label}</span>
                                      <span className="text-xs text-neutral-400">{c.code}</span>
                                      {phoneCountryCode === c.code && <Check className="w-3.5 h-3.5 text-brand-blue" />}
                                    </button>
                                  ))}
                                </motion.div>
                              </>
                            )}
                          </AnimatePresence>
                        </div>
                        {/* Phone number input */}
                        <div className="relative flex-1">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                          <input type="tel" value={phone} onChange={e => setPhone(e.target.value.replace(/[^0-9 ]/g, ''))} placeholder="50 123 4567"
                            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 outline-none transition text-sm" />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Password */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Password</label>
                      {selectedRole === 'agent' && <a href="#" className="text-xs text-brand-blue hover:underline">Forgot password?</a>}
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                      <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••"
                        className={`w-full pl-10 pr-10 py-3 rounded-xl bg-white dark:bg-slate-900 border outline-none transition text-sm ${selectedRole === 'client' && password.length > 0 && !pwMet ? 'border-amber-300 dark:border-amber-700' : 'border-neutral-200 dark:border-neutral-800 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20'}`} />
                      <button type="button" onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition">
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Password strength bar + requirements checklist — client only */}
                  {selectedRole === 'client' && password.length > 0 && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-2">
                      {/* Strength bar */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs font-medium text-neutral-500">Password strength</span>
                          <span className={`text-xs font-semibold ${pwScore <= 1 ? 'text-red-500' : pwScore <= 2 ? 'text-orange-500' : pwScore <= 3 ? 'text-yellow-600' : pwScore <= 4 ? 'text-blue-500' : 'text-green-600'}`}>
                            {pwStrengthLabel.label}
                          </span>
                        </div>
                        <div className="flex gap-1.5">
                          {pwRequirements.map((_, i) => (
                            <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i < pwScore ? pwStrengthLabel.color : 'bg-neutral-200 dark:bg-neutral-700'}`} />
                          ))}
                        </div>
                      </div>
                      {/* Requirements checklist */}
                      <div className="grid grid-cols-1 gap-1 p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/30 border border-neutral-100 dark:border-neutral-800">
                        {pwRequirements.map((req, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs">
                            <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition ${pwChecks[i] ? 'bg-green-500' : 'bg-neutral-200 dark:bg-neutral-700'}`}>
                              {pwChecks[i] ? <Check className="w-2.5 h-2.5 text-white" /> : <span className="text-neutral-400 text-[10px]">✕</span>}
                            </div>
                            <span className={pwChecks[i] ? 'text-green-600 dark:text-green-400 font-medium' : 'text-neutral-400'}>{req.label}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* Confirm password — client only */}
                  {selectedRole === 'client' && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-1">
                      <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5 block">Confirm Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                        <input type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••••"
                          className={`w-full pl-10 pr-10 py-3 rounded-xl bg-white dark:bg-slate-900 border outline-none transition text-sm ${confirmPassword.length > 0 && !pwMatch ? 'border-red-300 dark:border-red-800' : 'border-neutral-200 dark:border-neutral-800 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20'}`} />
                        <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition">
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {/* Match indicator */}
                      {confirmPassword.length > 0 && (
                        <div className="flex items-center gap-1.5 text-xs">
                          {pwMatch ? (
                            <><CheckCircle className="w-3.5 h-3.5 text-green-500" /><span className="text-green-600 dark:text-green-400 font-medium">Passwords match</span></>
                          ) : (
                            <><AlertCircle className="w-3.5 h-3.5 text-red-500" /><span className="text-red-500 font-medium">Passwords do not match</span></>
                          )}
                        </div>
                      )}
                    </motion.div>
                  )}

                  {/* Data consent — client only */}
                  {selectedRole === 'client' && (
                    <motion.label initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className="flex items-start gap-3 p-3.5 rounded-xl bg-brand-blue/5 border border-brand-blue/20 cursor-pointer">
                      <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded accent-brand-blue shrink-0" />
                      <span className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                        I consent to Earnest Insurance collecting and processing my personal data (name, email, phone, Emirates ID, driving license, vehicle registration) for the purpose of generating insurance quotations. This data will be shared with partner insurers for underwriting.
                      </span>
                    </motion.label>
                  )}

                  <button type="submit" disabled={sendingEmail || (selectedRole === 'client' && !clientCanSubmit)}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-brand-blue text-white font-semibold hover:bg-brand-blue-dark transition shadow-md shadow-brand-blue/20 disabled:opacity-40 disabled:cursor-not-allowed">
                    {sendingEmail ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending verification code...</> :
                      selectedRole === 'client' ? <><ShieldCheck className="w-4 h-4" /> Sign in with 2FA <ArrowRight className="w-4 h-4" /></> :
                      <>Sign in as Agent <ArrowRight className="w-4 h-4" /></>}
                  </button>
                </form>

                {selectedRole === 'client' && !consent && (
                  <p className="text-xs text-amber-600 dark:text-amber-400 mt-3 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Please provide consent to continue.
                  </p>
                )}
                {selectedRole === 'client' && consent && !pwMet && password.length > 0 && (
                  <p className="text-xs text-amber-600 dark:text-amber-400 mt-3 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Password must meet all requirements.
                  </p>
                )}
                {selectedRole === 'client' && consent && pwMet && !pwMatch && confirmPassword.length > 0 && (
                  <p className="text-xs text-red-500 mt-3 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Passwords do not match.
                  </p>
                )}

                <p className="text-center text-sm text-neutral-400 mt-6">
                  {selectedRole === 'agent' ? 'Agent access requires pre-approved credentials.' : 'Client sign-in uses 2FA — a verification code will be emailed to you.'}
                </p>
              </motion.div>
            )}

            {/* PHASE: 2FA */}
            {phase === '2fa' && (
              <motion.div key="2fa" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-brand-blue/10 flex items-center justify-center">
                    <KeyRound className="w-6 h-6 text-brand-blue" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight">Verify Your Identity</h2>
                    <p className="text-sm text-neutral-500">Enter the 4-digit code sent to your email</p>
                  </div>
                </div>

                <div className="flex gap-3 justify-center mb-6" onPaste={handleOtpPaste}>
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={el => { otpRefs.current[idx] = el; }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={e => handleOtpChange(idx, e.target.value)}
                      onKeyDown={e => handleOtpKeyDown(idx, e)}
                      className={`w-16 h-20 text-center text-2xl font-bold rounded-xl border-2 bg-white dark:bg-slate-900 outline-none transition ${
                        otpError ? 'border-red-400 animate-pulse' : digit ? 'border-brand-blue' : 'border-neutral-200 dark:border-neutral-800 focus:border-brand-blue'
                      }`}
                    />
                  ))}
                </div>

                {otpError && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="text-sm text-red-500 text-center mb-4 flex items-center justify-center gap-1">
                    <AlertCircle className="w-4 h-4" /> Invalid code. Please try again.
                  </motion.p>
                )}

                <button onClick={verifyOtp}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-brand-blue text-white font-semibold hover:bg-brand-blue-dark transition shadow-md shadow-brand-blue/20">
                  <ShieldCheck className="w-4 h-4" /> Verify & Continue
                </button>

                <button onClick={() => { setPhase('login'); setOtp(['', '', '', '']); setOtpError(false); }}
                  className="w-full text-center text-sm text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 mt-4">
                  ← Back to sign in
                </button>

                <p className="text-center text-xs text-neutral-400 mt-6">
                  Demo tip: Check your email for the 4-digit code. The code is also stored in sessionStorage under <code className="text-brand-blue">ei_otp</code>.
                </p>
              </motion.div>
            )}

            {/* PHASE: VERIFYING */}
            {phase === 'verifying' && (
              <motion.div key="verifying" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-20">
                <motion.div animate={{ scale: [1, 1.1, 1], rotate: [0, 180, 360] }} transition={{ duration: 1.5, repeat: Infinity }}
                  className="w-16 h-16 rounded-2xl bg-green-500/15 flex items-center justify-center mb-6">
                  <CheckCircle className="w-8 h-8 text-green-500" />
                </motion.div>
                <h2 className="text-xl font-bold mb-2">Identity Verified!</h2>
                <p className="text-sm text-neutral-500">Redirecting to your dashboard...</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}