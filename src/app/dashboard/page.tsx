'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, FileText, FileCheck, Shield, TrendingUp, Upload, MessageSquare,
  FileCheck2, Car, ArrowUpRight, Bell, CheckCircle2, Clock, Package,
  Truck, MapPin, Zap, Brain, Calendar as CalendarIcon, KanbanSquare,
  Crown, BadgeCheck
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { calculateQuote } from '@/lib/quote';
import { cn } from '@/lib/utils';
import Link from 'next/link';

function fromISO(s: string): Date { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }

export default function DashboardHome() {
  const { role, userName: storedName, applications, conversations, notifications, calendarEvents, inquiries } = useApp();
  const userName = role === 'agent' ? 'Sarah' : (storedName || 'Client').split(' ')[0];

  const latestApp = applications[applications.length - 1];
  const hasQuotes = latestApp?.quotes && latestApp.quotes.length > 0;
  const totalFiles = applications.reduce((sum, app) => sum + app.files.length, 0);
  const unreadMessages = conversations.reduce((sum, c) => sum + (role === 'client' ? (c.unreadClient || 0) : (c.unreadAgent || 0)), 0);
  const unreadNotifs = notifications.filter(n => !n.read).length;

  // Agent KPIs — matching user's spec exactly
  const agentKPIs = [
    { label: 'Total Clients', value: String(applications.length || 0), icon: Users, color: 'gradient-blue' },
    { label: 'Pending Quotes', value: String(applications.filter(a => a.status === 'uploaded' || a.status === 'extracted').length), icon: FileText, color: 'gradient-red' },
    { label: 'Documents Processed', value: String(totalFiles), icon: FileCheck, color: 'gradient-blue' },
    { label: 'Active Conversations', value: String(conversations.length), icon: MessageSquare, color: 'gradient-red' },
  ];

  // Client KPIs
  const clientKPIs = [
    { label: 'Active Application', value: String(applications.length), icon: FileText, color: 'gradient-blue' },
    { label: 'Documents Uploaded', value: String(totalFiles), icon: FileCheck, color: 'gradient-blue' },
    { label: 'Unread Messages', value: String(unreadMessages), icon: MessageSquare, color: 'gradient-red' },
    { label: 'Notifications', value: String(unreadNotifs), icon: Bell, color: 'gradient-red' },
  ];

  const kpis = role === 'agent' ? agentKPIs : clientKPIs;

  // Delivery-app style progress tracker stages
  const trackerStages = [
    { id: 'uploaded', label: 'Documents Uploaded', icon: Upload, desc: 'Your documents have been received' },
    { id: 'quoted', label: 'Quotes Ready', icon: Zap, desc: 'Table of Comparison sent by agent' },
    { id: 'selected', label: 'Insurer Selected', icon: CheckCircle2, desc: 'You have chosen your insurer' },
    { id: 'issued', label: 'Policy Issued', icon: FileCheck2, desc: 'Your policy document is ready' },
  ];

  // Map inquiry status to tracker stage index
  const getInquiryStageStatus = (stageId: string, inquiryStatus: string) => {
    const statusOrder = ['uploaded', 'quoted', 'selected', 'issued'];
    const inquiryStageMap: Record<string, string> = {
      'pending': 'uploaded',
      'reviewed': 'uploaded',
      'quoted': 'quoted',
      'selected': 'selected',
      'issued': 'issued',
    };
    const inquiryStage = inquiryStageMap[inquiryStatus] || 'uploaded';
    const inquiryIdx = statusOrder.indexOf(inquiryStage);
    const stageIdx = statusOrder.indexOf(stageId);
    // When policy is issued, ALL stages are done — show full ticks
    if (inquiryStatus === 'issued') return 'done';
    if (inquiryIdx > stageIdx) return 'done';
    if (inquiryIdx === stageIdx) return 'current';
    return 'pending';
  };

  const getStageStatus = (stageId: string, app: any) => {
    const statusOrder = ['uploaded', 'extracted', 'quoted', 'confirmed', 'issued'];
    const appStatusIdx = statusOrder.indexOf(app.status);
    const stageIdx = statusOrder.indexOf(stageId);
    if (appStatusIdx > stageIdx) return 'done';
    if (appStatusIdx === stageIdx) return 'current';
    return 'pending';
  };

  return (
    <div className="space-y-6 relative z-10">
      {/* Today's reminder banner */}
      {(() => {
        const todayEvents = calendarEvents.filter(e => {
          const today = new Date(); today.setHours(0,0,0,0);
          const target = fromISO(e.date); target.setHours(0,0,0,0);
          return today.getTime() === target.getTime();
        });
        if (todayEvents.length === 0) return null;
        return (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-2xl border-2 border-brand-red/30 bg-gradient-to-r from-brand-red/10 via-amber-500/5 to-brand-blue/10">
            <div className="flex items-center gap-3 p-4">
              <motion.div animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }} transition={{ duration: 1.5, repeat: Infinity }}
                className="w-10 h-10 rounded-xl bg-brand-red/20 flex items-center justify-center shrink-0">
                <Bell className="w-5 h-5 text-brand-red" />
              </motion.div>
              <div className="flex-1">
                <div className="text-sm font-bold dash-text">Reminder for Today</div>
                <div className="text-xs dash-text-muted mt-0.5">
                  {todayEvents.map(e => e.title).join(' · ')}
                  {todayEvents.length > 0 && todayEvents[0].policyRef && ` [${todayEvents[0].policyRef}]`}
                </div>
              </div>
              <Link href="/dashboard/calendar" className="flex items-center gap-2 px-4 py-2 rounded-lg border border-brand-red/30 text-brand-red text-sm font-semibold hover:bg-brand-red/10 transition shrink-0">
                View Calendar
              </Link>
            </div>
          </motion.div>
        );
      })()}
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight dash-text">Welcome back, {userName}</h1>
          <p className="dash-text-muted text-sm mt-1">
            {role === 'agent' ? 'Here is what is happening with your clients today.' : 'Track your insurance application and chat with your agent.'}
          </p>
        </div>
        <div className="text-sm dash-text-muted">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        </div>
      </div>

      {/* Client: Start new application CTA */}
      {role === 'client' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="dash-card rounded-2xl p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl gradient-blue flex items-center justify-center">
              <Car className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-lg dash-text">{applications.length > 0 ? 'Start another application' : 'Start your insurance application'}</h3>
              <p className="text-sm dash-text-muted">Upload your documents and get real quotes in minutes.</p>
            </div>
          </div>
          <Link href="/dashboard/upload" className="flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-blue text-white text-sm font-semibold hover:opacity-90 transition">
            {applications.length > 0 ? 'New Application' : 'Get Started'} <ArrowUpRight className="w-4 h-4" />
          </Link>
        </motion.div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="dash-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-9 h-9 rounded-lg ${kpi.color} flex items-center justify-center`}>
                <kpi.icon className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="text-2xl font-bold tracking-tight dash-text">{kpi.value}</div>
            <div className="text-xs dash-text-muted mt-1">{kpi.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Main content area */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Client: Delivery-app style progress tracker */}
        {role === 'client' ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="lg:col-span-2 dash-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-semibold dash-text">Application Progress</h3>
              {latestApp && (
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                  latestApp.status === 'quoted' ? 'bg-green-500/15 text-green-600 dark:text-green-400' :
                  latestApp.status === 'uploaded' ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400' :
                  'bg-brand-blue/15 text-brand-blue'
                }`}>
                  {latestApp.status === 'uploaded' ? 'Processing' : latestApp.status === 'extracted' ? 'Extracted' : latestApp.status === 'reviewed' ? 'Reviewed' : latestApp.status === 'quoted' ? 'Quotes Ready' : latestApp.status}
                </span>
              )}
            </div>
            <p className="text-xs dash-text-muted mb-6">Your motor insurance application timeline</p>

            {applications.length === 0 && inquiries.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-16 h-16 rounded-2xl dash-hover flex items-center justify-center mb-4">
                  <Car className="w-8 h-8 dash-text-muted" />
                </div>
                <p className="text-sm dash-text-muted mb-4">No applications yet.</p>
                <Link href="/dashboard/upload" className="px-5 py-2 rounded-lg gradient-blue text-white text-sm font-semibold hover:opacity-90 transition">
                  Start an Application
                </Link>
              </div>
            ) : inquiries.length > 0 ? (
              /* Inquiry-based tracker — shows real-time progress through the full workflow */
              <div className="space-y-4">
                {inquiries.map((inq) => {
                  const status = inq.status;
                  return (
                    <div key={inq.id} className="p-4 rounded-xl border dash-border">
                      <div className="flex items-center justify-between mb-4">
                        <div className="font-semibold text-sm dash-text">Motor Insurance — {inq.clientName}</div>
                        <div className="flex items-center gap-2">
                          <span className={cn("text-xs font-semibold px-2.5 py-1 rounded-full",
                            status === 'issued' ? 'bg-green-500/15 text-green-600 dark:text-green-400' :
                            status === 'selected' ? 'bg-purple-500/15 text-purple-600 dark:text-purple-400' :
                            status === 'quoted' ? 'bg-green-500/15 text-green-600 dark:text-green-400' :
                            status === 'reviewed' ? 'bg-brand-blue/15 text-brand-blue' :
                            'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          )}>
                            {status === 'issued' ? 'Policy Issued' :
                             status === 'selected' ? 'Insurer Selected' :
                             status === 'quoted' ? 'Quotes Ready' :
                             status === 'reviewed' ? 'Under Review' :
                             'Documents Uploaded'}
                          </span>
                        </div>
                      </div>

                      {/* Delivery-style tracker */}
                      <div className="relative">
                        {/* Progress line — animated gradient */}
                        <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-black/10 dark:bg-white/10 overflow-hidden" />
                        <motion.div
                          className="absolute left-5 top-5 w-0.5 bg-gradient-to-b from-brand-blue via-brand-red to-brand-blue"
                          animate={{ height: ['0%', '100%', '0%'], top: ['5px', '5px', '5px'] }}
                          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                          style={{ bottom: 'auto' }}
                        />
                        {trackerStages.map((stage, j) => {
                          const stageStatus = getInquiryStageStatus(stage.id, status);
                          const isDone = stageStatus === 'done';
                          const isCurrent = stageStatus === 'current';
                          return (
                            <motion.div
                              key={stage.id}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: j * 0.1 }}
                              className="flex items-start gap-4 mb-5 last:mb-0 relative"
                            >
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 transition-all ${
                                isDone ? 'gradient-blue text-white' :
                                isCurrent ? 'gradient-red text-white ring-4 ring-brand-red/20' :
                                'dash-hover dash-text-muted'
                              }`}>
                                {isDone ? <CheckCircle2 className="w-5 h-5" /> :
                                 isCurrent ? <motion.div animate={{ scale: [1, 1.15, 1], opacity: [1, 0.8, 1] }} transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}><stage.icon className="w-5 h-5" /></motion.div> :
                                 <stage.icon className="w-5 h-5" />}
                              </div>
                              <div className="flex-1 pt-1">
                                <div className={`text-sm font-medium ${isDone || isCurrent ? 'dash-text' : 'dash-text-muted'}`}>
                                  {stage.label}
                                </div>
                                <div className="text-xs dash-text-muted mt-0.5">
                                  {isDone ? 'Completed' : isCurrent ? stage.desc : 'Pending'}
                                </div>
                                {isCurrent && (
                                  <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex items-center gap-1.5 mt-1.5 text-xs text-brand-red font-medium"
                                  >
                                    <Clock className="w-3 h-3" /> In progress...
                                  </motion.div>
                                )}
                                {/* Show context for completed stages */}
                                {isDone && stage.id === 'quoted' && inq.tocDoc && (
                                  <div className="mt-1 text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                                    <FileText className="w-3 h-3" /> {inq.tocDoc.name}
                                  </div>
                                )}
                                {isDone && stage.id === 'selected' && inq.clientSelection && (
                                  <div className="mt-1 text-xs text-purple-600 dark:text-purple-400 flex items-center gap-1">
                                    <Crown className="w-3 h-3" /> {inq.clientSelection}
                                  </div>
                                )}
                                {isDone && stage.id === 'issued' && inq.policy && (
                                  <div className="mt-1 text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                                    <BadgeCheck className="w-3 h-3" /> {inq.policy.policyNumber}
                                    {inq.policyDoc && <span className="ml-2 flex items-center gap-0.5"><FileCheck2 className="w-3 h-3" /> {inq.policyDoc.name}</span>}
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>

                      {/* Quick action links based on status */}
                      <div className="mt-3 pt-3 border-t dash-border flex gap-2 flex-wrap">
                        {status === 'quoted' && (
                          <Link href="/dashboard/quotes" className="text-xs px-3 py-1.5 rounded-lg gradient-blue text-white font-semibold hover:opacity-90 transition">
                            View Quotes & Select →
                          </Link>
                        )}
                        {status === 'selected' && (
                          <span className="text-xs text-purple-600 dark:text-purple-400 font-medium px-3 py-1.5">
                            Waiting for agent to issue policy...
                          </span>
                        )}
                        {status === 'issued' && (
                          <Link href="/dashboard/quotes" className="text-xs px-3 py-1.5 rounded-lg border border-green-500/30 text-green-700 dark:text-green-400 font-semibold hover:bg-green-500/10 transition">
                            View Policy Document →
                          </Link>
                        )}
                        <Link href="/dashboard/messages" className="text-xs px-3 py-1.5 rounded-lg border dash-border dash-text font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition">
                          Message Agent
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-4">
                {applications.map((app) => {
                  return (
                    <div key={app.id} className="p-4 rounded-xl border dash-border">
                      <div className="flex items-center justify-between mb-4">
                        <div className="font-semibold text-sm dash-text">{app.insuranceType}</div>
                        <div className="text-xs dash-text-muted">{new Date(app.createdAt).toLocaleDateString()}</div>
                      </div>

                      {/* Delivery-style tracker */}
                      <div className="relative">
                        {/* Progress line — animated gradient */}
                        <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-black/10 dark:bg-white/10 overflow-hidden" />
                        <motion.div
                          className="absolute left-5 top-5 w-0.5 bg-gradient-to-b from-brand-blue via-brand-red to-brand-blue"
                          animate={{ height: ['0%', '100%', '0%'], top: ['5px', '5px', '5px'] }}
                          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                          style={{ bottom: 'auto' }}
                        />
                        {trackerStages.map((stage, j) => {
                          const status = getStageStatus(stage.id, app);
                          const isDone = status === 'done';
                          const isCurrent = status === 'current';
                          return (
                            <motion.div
                              key={stage.id}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: j * 0.1 }}
                              className="flex items-start gap-4 mb-5 last:mb-0 relative"
                            >
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 transition-all ${
                                isDone ? 'gradient-blue text-white' :
                                isCurrent ? 'gradient-red text-white ring-4 ring-brand-red/20' :
                                'dash-hover dash-text-muted'
                              }`}>
                                {isDone ? <CheckCircle2 className="w-5 h-5" /> :
                                 isCurrent ? <motion.div animate={{ scale: [1, 1.15, 1], opacity: [1, 0.8, 1] }} transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}><stage.icon className="w-5 h-5" /></motion.div> :
                                 <stage.icon className="w-5 h-5" />}
                              </div>
                              <div className="flex-1 pt-1">
                                <div className={`text-sm font-medium ${isDone || isCurrent ? 'dash-text' : 'dash-text-muted'}`}>
                                  {stage.label}
                                </div>
                                <div className="text-xs dash-text-muted mt-0.5">
                                  {isDone ? 'Completed' : isCurrent ? stage.desc : 'Pending'}
                                </div>
                                {isCurrent && (
                                  <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex items-center gap-1.5 mt-1.5 text-xs text-brand-red font-medium"
                                  >
                                    <Clock className="w-3 h-3" /> In progress...
                                  </motion.div>
                                )}
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>

                      {/* Show uploaded file previews */}
                      {app.files.length > 0 && (
                        <div className="flex gap-2 mt-3 pt-3 border-t dash-border">
                          {app.files.slice(0, 6).map(f => (
                            f.type.startsWith('image/') ?
                              <img key={f.id} src={f.dataUrl} alt={f.name} className="w-12 h-12 rounded-lg object-cover border dash-border" /> :
                              <div key={f.id} className="w-12 h-12 rounded-lg bg-brand-red/10 flex items-center justify-center"><FileText className="w-5 h-5 text-brand-red" /></div>
                          ))}
                        </div>
                      )}

                      {/* Quote preview if available */}
                      {app.quotes.length > 0 && (
                        <div className="mt-3 pt-3 border-t dash-border">
                          <div className="text-xs font-semibold dash-text-muted mb-2">Your Quotes</div>
                          <div className="flex gap-2 flex-wrap">
                            {app.quotes.map((q, i) => (
                              <div key={q.id} className={`px-3 py-2 rounded-lg text-xs ${q.selected ? 'bg-brand-blue/10 border border-brand-blue/30' : 'dash-hover border dash-border'}`}>
                                <span className="font-semibold dash-text">{q.insurer}</span>
                                <span className="dash-text-muted mx-1">•</span>
                                <span className="font-bold text-brand-blue">AED {q.premium.toLocaleString()}</span>
                                {q.selected && <span className="ml-1 text-green-600 dark:text-green-400">✓</span>}
                              </div>
                            ))}
                          </div>
                          <Link href="/dashboard/quotes" className="text-xs text-brand-blue hover:underline mt-2 inline-block">
                            View full comparison →
                          </Link>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        ) : (
          /* Agent: Recent applications */
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="lg:col-span-2 dash-card rounded-2xl p-6">
            <h3 className="font-semibold dash-text mb-1">Recent Applications</h3>
            <p className="text-xs dash-text-muted mb-4">Latest insurance applications from clients</p>
            {applications.length === 0 ? (
              <div className="text-sm dash-text-muted py-8 text-center">No applications submitted yet.</div>
            ) : (
              <div className="space-y-2">
                {applications.slice(-5).reverse().map(app => (
                  <div key={app.id} className="flex items-center justify-between p-3 rounded-xl border dash-border hover:bg-black/3 dark:hover:bg-white/5 transition">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg gradient-blue flex items-center justify-center">
                        <FileText className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold dash-text">{app.insuranceType}</div>
                        <div className="text-xs dash-text-muted">{app.files.length} documents • {new Date(app.createdAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-lg capitalize ${
                      app.status === 'quoted' ? 'bg-green-500/15 text-green-600 dark:text-green-400' :
                      app.status === 'uploaded' ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400' :
                      'bg-brand-blue/15 text-brand-blue'
                    }`}>{app.status}</span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Side panel */}
        {role === 'client' ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="dash-card rounded-2xl p-6">
            <h3 className="font-semibold mb-4 dash-text">Your Agent</h3>
            <div className="flex items-center gap-4 p-4 rounded-xl dash-hover mb-4">
              <div className="w-14 h-14 rounded-full gradient-blue text-white flex items-center justify-center text-lg font-bold">SC</div>
              <div className="flex-1">
                <div className="font-semibold dash-text">Sarah Chen</div>
                <div className="text-sm dash-text-muted">Motor Insurance Specialist</div>
                <div className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1 mt-1">
                  <div className="w-2 h-2 rounded-full bg-green-500" /> Online
                </div>
              </div>
            </div>
            <Link href="/dashboard/messages" className="block text-center py-2.5 rounded-lg gradient-blue text-white text-sm font-semibold hover:opacity-90 transition mb-2">
              Message Agent
            </Link>
            <Link href="/dashboard/ai-assistant" className="block text-center py-2.5 rounded-lg dash-hover dash-text text-sm font-semibold hover:opacity-80 transition">
              Ask Earnest AI
            </Link>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="dash-card rounded-2xl p-6">
            <h3 className="font-semibold mb-4 dash-text">Activity Feed</h3>
            <div className="space-y-3">
              {notifications.length === 0 ? (
                <div className="text-sm dash-text-muted py-8 text-center">No activity yet.</div>
              ) : (
                notifications.slice(0, 6).map(n => (
                  <div key={n.id} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg gradient-blue flex items-center justify-center shrink-0">
                      <Bell className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm leading-tight dash-text">{n.title}</p>
                      <p className="text-xs dash-text-muted mt-0.5">{n.desc}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </div>

      {/* Upcoming calendar events — client only */}
      {role === 'client' && calendarEvents.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="dash-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-brand-blue" />
              <h3 className="font-semibold dash-text">Upcoming Events</h3>
            </div>
            <Link href="/dashboard/calendar" className="text-xs text-brand-blue hover:underline">View all →</Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {calendarEvents
              .filter(e => new Date(e.date) >= new Date(Date.now() - 86400000))
              .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
              .slice(0, 6)
              .map(event => {
                const daysUntil = Math.ceil((new Date(event.date).getTime() - Date.now()) / 86400000);
                return (
                  <div key={event.id} className="p-4 rounded-xl border dash-border">
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`w-2 h-2 rounded-full ${
                        event.type === 'expiry' ? 'bg-brand-red' :
                        event.type === 'reminder' ? 'bg-amber-500' :
                        event.type === 'meeting' ? 'bg-brand-blue' : 'bg-green-500'
                      }`} />
                      <span className="text-xs font-medium capitalize dash-text-muted">{event.type}</span>
                      <span className="text-xs dash-text-muted ml-auto">
                        {daysUntil === 0 ? 'Today' : daysUntil > 0 ? `In ${daysUntil} days` : `${Math.abs(daysUntil)} days ago`}
                      </span>
                    </div>
                    <div className="text-sm font-semibold dash-text">{event.title}</div>
                    <div className="text-xs dash-text-muted mt-1">{event.description}</div>
                  </div>
                );
              })}
          </div>
        </motion.div>
      )}
    </div>
  );
}