'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Moon, Sun, Repeat, LogOut, Bell, Shield, Mail, Phone, Globe, Send, CheckCircle, Loader2 } from 'lucide-react';
import { useApp } from '@/lib/store';
import { cn } from '@/lib/utils';

export default function SettingsPage() {
  const { role, switchRole, theme, toggleTheme, logout, userName: storedName, userEmail: storedEmail } = useApp();
  const [notifSettings, setNotifSettings] = useState({
    messages: true,
    quotes: true,
    documents: true,
    marketing: false,
  });
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const userName = storedName || (role === 'agent' ? 'Sarah Chen' : 'Client User');
  const userEmail = storedEmail || (role === 'agent' ? 'sarah.chen@earnest.ae' : 'ahmed.m@email.com');
  const userPhone = role === 'agent' ? '+971 50 111 2233' : '+971 50 123 4567';
  const userInitials = userName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  const sendTestEmail = async () => {
    setEmailStatus('sending');
    try {
      const res = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: userEmail,
          subject: `Welcome to Earnest Insurance, ${userName.split(' ')[0]}!`,
          html: `
            <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa; padding: 40px 20px;">
              <div style="background: white; border-radius: 16px; padding: 40px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
                <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 32px;">
                  <div style="width: 40px; height: 40px; border-radius: 10px; background: linear-gradient(135deg, #0A3D91, #1a5fc4); display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 18px;">E</div>
                  <span style="font-weight: 700; font-size: 18px; color: #1a1a1a;">Earnest Insurance</span>
                </div>
                <h1 style="font-size: 24px; color: #1a1a1a; margin-bottom: 16px;">Welcome, ${userName.split(' ')[0]}! 👋</h1>
                <p style="color: #666; font-size: 15px; line-height: 1.6; margin-bottom: 24px;">
                  Your ${role} account is all set up. You can now access the portal to ${role === 'agent' ? 'review client applications, extract documents with AI, and generate quotes' : 'upload documents, track your insurance applications, and chat with your agent'}.
                </p>
                <div style="background: #f0f4ff; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
                  <p style="color: #0A3D91; font-size: 14px; font-weight: 600; margin: 0;">Your account details</p>
                  <p style="color: #666; font-size: 13px; margin: 8px 0 0 0;">Name: ${userName}<br>Email: ${userEmail}<br>Role: ${role.charAt(0).toUpperCase() + role.slice(1)}</p>
                </div>
                <a href="https://beside-memo-files-index.trycloudflare.com/dashboard" style="display: inline-block; background: linear-gradient(135deg, #0A3D91, #1a5fc4); color: white; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-weight: 600; font-size: 14px;">Go to Dashboard →</a>
                <p style="color: #999; font-size: 12px; margin-top: 32px; text-align: center;">© 2026 Earnest Insurance. AI-Powered Brokerage Platform.</p>
              </div>
            </div>
          `,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setEmailStatus('sent');
        setTimeout(() => setEmailStatus('idle'), 4000);
      } else {
        setEmailStatus('error');
        setTimeout(() => setEmailStatus('idle'), 4000);
      }
    } catch {
      setEmailStatus('error');
      setTimeout(() => setEmailStatus('idle'), 4000);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight dash-text">Settings</h1>
        <p className="dash-text-muted text-sm mt-1">Manage your account and preferences.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="dash-card rounded-2xl p-6">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-20 h-20 rounded-full gradient-blue text-white flex items-center justify-center text-2xl font-bold mb-3">
              {userInitials}
            </div>
            <div className="font-semibold dash-text">{userName}</div>
            <div className="text-xs dash-text-muted capitalize">{role}</div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-xl dash-hover">
              <Mail className="w-4 h-4 dash-text-muted" />
              <div className="flex-1 text-sm dash-text">{userEmail}</div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl dash-hover">
              <Phone className="w-4 h-4 dash-text-muted" />
              <div className="flex-1 text-sm dash-text">{userPhone}</div>
            </div>
          </div>
        </motion.div>

        {/* Settings */}
        <div className="lg:col-span-2 space-y-6">
          {/* Email test */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="dash-card rounded-2xl p-6">
            <h3 className="font-semibold mb-2 flex items-center gap-2 dash-text"><Mail className="w-4 h-4 text-brand-blue" /> Email Notifications</h3>
            <p className="text-sm dash-text-muted mb-4">Send a test email to verify your address is working.</p>
            <button onClick={sendTestEmail} disabled={emailStatus === 'sending'}
              className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition",
                emailStatus === 'sent' ? 'bg-green-500/15 text-green-600 dark:text-green-400' :
                emailStatus === 'error' ? 'bg-brand-red/15 text-brand-red' :
                'gradient-blue text-white hover:opacity-90',
                emailStatus === 'sending' && 'opacity-60 cursor-wait'
              )}>
              {emailStatus === 'sending' && <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</>}
              {emailStatus === 'sent' && <><CheckCircle className="w-4 h-4" /> Email sent to {userEmail}</>}
              {emailStatus === 'error' && <><Mail className="w-4 h-4" /> Failed — try again</>}
              {emailStatus === 'idle' && <><Send className="w-4 h-4" /> Send test email</>}
            </button>
          </motion.div>

          {/* Role switch */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
            className="dash-card rounded-2xl p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2 dash-text"><Repeat className="w-4 h-4 text-brand-blue" /> Role</h3>
            <p className="text-sm dash-text-muted mb-4">Switch between client and agent view. This is a demo feature — in production each user has one role.</p>
            <button onClick={switchRole}
              className="flex items-center gap-3 p-4 rounded-xl border dash-border hover:border-brand-blue/30 hover:bg-brand-blue/5 transition w-full">
              <div className="w-10 h-10 rounded-lg bg-brand-blue/10 flex items-center justify-center">
                <Repeat className="w-5 h-5 text-brand-blue" />
              </div>
              <div className="flex-1 text-left">
                <div className="text-sm font-semibold dash-text">Switch to {role === 'client' ? 'Agent' : 'Client'}</div>
                <div className="text-xs dash-text-muted">Currently viewing as {role}</div>
              </div>
            </button>
          </motion.div>

          {/* Appearance */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="dash-card rounded-2xl p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2 dash-text">
              {theme === 'light' ? <Moon className="w-4 h-4 text-brand-blue" /> : <Sun className="w-4 h-4 text-brand-blue" />}
              Appearance
            </h3>
            <div className="flex items-center justify-between p-4 rounded-xl border dash-border">
              <div>
                <div className="text-sm font-semibold dash-text">Theme</div>
                <div className="text-xs dash-text-muted">Currently {theme} mode</div>
              </div>
              <button onClick={toggleTheme}
                className={cn("relative w-12 h-6 rounded-full transition", theme === 'dark' ? 'bg-brand-blue' : 'bg-neutral-300')}>
                <div className={cn("absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-sm", theme === 'dark' ? 'translate-x-6' : 'translate-x-0.5')} />
              </button>
            </div>
          </motion.div>

          {/* Notifications */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="dash-card rounded-2xl p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2 dash-text"><Bell className="w-4 h-4 text-brand-blue" /> Notifications</h3>
            <div className="space-y-2">
              {[
                { key: 'messages', label: 'New messages', desc: 'Get notified when you receive a message' },
                { key: 'quotes', label: 'Quote updates', desc: 'When a new quote is generated or updated' },
                { key: 'documents', label: 'Document activity', desc: 'Upload confirmations and processing updates' },
                { key: 'marketing', label: 'Promotional offers', desc: 'Insurance deals and special offers' },
              ].map(item => {
                const key = item.key as keyof typeof notifSettings;
                return (
                  <div key={item.key} className="flex items-center justify-between p-3 rounded-xl border dash-border">
                    <div>
                      <div className="text-sm font-semibold dash-text">{item.label}</div>
                      <div className="text-xs dash-text-muted">{item.desc}</div>
                    </div>
                    <button onClick={() => setNotifSettings(prev => ({ ...prev, [key]: !prev[key] }))}
                      className={cn("relative w-11 h-6 rounded-full transition", notifSettings[key] ? 'bg-brand-blue' : 'bg-neutral-300 dark:bg-neutral-700')}>
                      <div className={cn("absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-sm", notifSettings[key] ? 'translate-x-5' : 'translate-x-0.5')} />
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Security */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="dash-card rounded-2xl p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2 dash-text"><Shield className="w-4 h-4 text-brand-blue" /> Security</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl border dash-border">
                <div className="flex items-center gap-3">
                  <Shield className="w-4 h-4 text-green-500" />
                  <div>
                    <div className="text-sm font-semibold dash-text">JWT Authentication</div>
                    <div className="text-xs dash-text-muted">Session active</div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-green-600 dark:text-green-400 px-2 py-1 rounded-lg bg-green-500/15">Active</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl border dash-border">
                <div className="flex items-center gap-3">
                  <Globe className="w-4 h-4 text-amber-500" />
                  <div>
                    <div className="text-sm font-semibold dash-text">Multi-Factor Authentication</div>
                    <div className="text-xs dash-text-muted">Add extra security to your account</div>
                  </div>
                </div>
                <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">Not enabled</span>
              </div>
            </div>
          </motion.div>

          {/* Logout */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <button onClick={logout} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-brand-red/20 text-brand-red font-semibold hover:bg-brand-red/10 transition">
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}