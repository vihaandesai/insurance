'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, Upload, ArrowLeft, CheckCircle2, Clock, MessageSquare,
  Send, Crown, TrendingDown, FileText, Zap, Award, Download,
  BadgeCheck, FileCheck2, Calendar as CalendarIcon, Car,
} from 'lucide-react';
import Link from 'next/link';
import { useApp } from '@/lib/store';
import { cn } from '@/lib/utils';

export default function QuoteComparisonPage() {
  const { inquiries, role, conversations, sendMessage, updateInquiry, pushNotification, calendarEvents, addCalendarEvent } = useApp();
  const [preference, setPreference] = useState('');
  const [sentPreference, setSentPreference] = useState(false);

  // Find inquiries that have a comparison table or tocDoc
  const quotedInquiries = inquiries.filter(i => (i.comparisonTable && i.comparisonTable.length > 0) || i.tocDoc);
  // Also find inquiries that are in progress (pending/reviewed but not yet quoted)
  const pendingInquiries = inquiries.filter(i => (!i.comparisonTable || i.comparisonTable.length === 0) && !i.tocDoc && i.status !== 'quoted' && i.status !== 'issued');

  const fmtAED = (n: number) => `AED ${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

  const formatSize = (bytes: number) => bytes > 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;

  const sendPreference = (inquiryName: string) => {
    if (!preference.trim()) return;
    const convId = conversations[0]?.id;
    if (convId) {
      sendMessage(convId, `Regarding the quotation comparison for ${inquiryName}: ${preference}`);
    }
    setSentPreference(true);
    setPreference('');
    setTimeout(() => setSentPreference(false), 4000);
  };

  const selectInsurer = (inquiryId: string, insurerName: string, _premium: number, clientName: string) => {
    // Update inquiry with client's selection
    updateInquiry(inquiryId, { clientSelection: insurerName, status: 'selected' });
    // Notify agent
    pushNotification('Client Selected Insurer', `${clientName} selected ${insurerName} from the comparison document.`);
    // Automated message: client → agent (chosen)
    const convId = conversations[0]?.id;
    if (convId) {
      sendMessage(convId, `I'd like to proceed with ${insurerName}. Please confirm and issue the policy.`);
    }
  };

  // Empty state — no inquiries at all
  if (inquiries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="glass-card rounded-3xl p-10 max-w-md text-center">
          <div className="w-20 h-20 rounded-2xl mx-auto flex items-center justify-center mb-6"
            style={{ backgroundColor: 'rgba(10, 61, 145, 0.1)' }}>
            <Shield className="w-10 h-10" style={{ color: '#0A3D91' }} />
          </div>
          <h2 className="text-xl font-bold mb-2">No Quotes Yet</h2>
          <p className="text-sm text-neutral-500 mb-8">
            You haven't submitted any applications yet. Upload your documents and your agent will generate quotes for you.
          </p>
          <Link href="/dashboard/upload" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white text-sm font-semibold transition hover:opacity-90"
            style={{ backgroundColor: '#0A3D91' }}>
            <Upload className="w-4 h-4" /> Upload Documents
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 transition">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 dash-text">
          <Shield className="w-6 h-6" style={{ color: '#0A3D91' }} />
          Quote Comparison
        </h1>
        <p className="text-sm dash-text-muted mt-1">
          {quotedInquiries.length > 0
            ? `Your agent has prepared ${quotedInquiries.length} comparison table${quotedInquiries.length > 1 ? 's' : ''} for you. Select your preferred insurer to proceed.`
            : 'Your documents have been sent to the agent. Quote comparison will appear here once ready.'}
        </p>
      </div>

      {/* Pending status cards */}
      {pendingInquiries.length > 0 && (
        <div className="space-y-3">
          {pendingInquiries.map(inq => (
            <motion.div key={inq.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="dash-card rounded-2xl p-5 flex items-center gap-4">
              <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}
                className="w-10 h-10 rounded-lg bg-amber-500/15 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-amber-600" />
              </motion.div>
              <div className="flex-1">
                <div className="text-sm font-semibold dash-text">{inq.clientName} — Quote in Progress</div>
                <div className="text-xs dash-text-muted">
                  Status: <span className="font-semibold text-amber-600">{inq.status}</span> — Your agent is preparing the comparison table.
                </div>
              </div>
              <Link href="/dashboard/messages" className="flex items-center gap-2 px-4 py-2 rounded-lg border dash-border dash-text text-sm font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition">
                <MessageSquare className="w-4 h-4" /> Message Agent
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      {/* Quoted comparison tables */}
      {quotedInquiries.length > 0 && (
        <div className="space-y-6">
          {quotedInquiries.map((inquiry, idx) => {
            const isSelected = inquiry.status === 'selected' || inquiry.status === 'issued';
            const isIssued = inquiry.status === 'issued' && inquiry.policy;

            return (
              <motion.div key={inquiry.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}>
                <div className="dash-card rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="text-sm font-bold dash-text">{inquiry.clientName}</div>
                      <div className="text-xs dash-text-muted">Comparison prepared by your agent</div>
                    </div>
                    {isIssued ? (
                      <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-green-500/15 text-green-600 dark:text-green-400">
                        <BadgeCheck className="w-3.5 h-3.5" /> Policy Issued
                      </span>
                    ) : isSelected ? (
                      <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-blue/15 text-brand-blue">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Selection Sent to Agent
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-green-500/15 text-green-600 dark:text-green-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Ready
                      </span>
                    )}
                  </div>

                  {/* Issued policy card with document */}
                  {isIssued && inquiry.policy && (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                      className="mb-4 p-5 rounded-xl bg-gradient-to-r from-green-500/10 to-brand-blue/10 border border-green-500/20">
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center shrink-0">
                          <BadgeCheck className="w-6 h-6 text-green-600" />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-bold dash-text">Policy Issued — {inquiry.policy.insurer}</div>
                          <div className="text-xs dash-text-muted mt-1">
                            Policy No: <span className="font-mono font-semibold dash-text">{inquiry.policy.policyNumber}</span>
                          </div>
                          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1 mt-3 text-xs">
                            <div className="flex justify-between"><span className="dash-text-muted">Coverage:</span><span className="dash-text font-medium">{inquiry.policy.coverage}</span></div>
                            <div className="flex justify-between"><span className="dash-text-muted">Premium:</span><span className="dash-text font-medium">{fmtAED(inquiry.policy.premium)}/yr</span></div>
                            <div className="flex justify-between"><span className="dash-text-muted">Deductible:</span><span className="dash-text font-medium">{inquiry.policy.deductible}</span></div>
                            <div className="flex justify-between"><span className="dash-text-muted">Vehicle:</span><span className="dash-text font-medium">{inquiry.policy.vehicle}</span></div>
                            <div className="flex justify-between"><span className="dash-text-muted">Issue Date:</span><span className="dash-text font-medium">{new Date(inquiry.policy.issueDate).toLocaleDateString('en-GB')}</span></div>
                            <div className="flex justify-between"><span className="dash-text-muted">Expiry Date:</span><span className="dash-text font-medium">{new Date(inquiry.policy.expiryDate).toLocaleDateString('en-GB')}</span></div>
                          </div>

                          {/* Policy document viewer */}
                          {inquiry.policyDoc ? (
                            <div className="mt-4">
                              <div className="text-xs font-semibold dash-text mb-2 flex items-center gap-1.5">
                                <FileCheck2 className="w-3.5 h-3.5 text-green-600" /> Your Policy Document
                              </div>
                              <div className="rounded-xl bg-white dark:bg-neutral-900 border border-green-500/20 overflow-hidden">
                                {inquiry.policyDoc.type.startsWith('image/') ? (
                                  <div className="p-4">
                                    <img src={inquiry.policyDoc.dataUrl} alt={inquiry.policyDoc.name} className="w-full rounded-lg border dash-border" />
                                    <div className="flex items-center justify-between mt-3">
                                      <div className="text-xs dash-text-muted">{inquiry.policyDoc.name} · {formatSize(inquiry.policyDoc.size)}</div>
                                      <a href={inquiry.policyDoc.dataUrl} download={inquiry.policyDoc.name}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-green-500/30 text-green-700 dark:text-green-400 text-xs font-semibold hover:bg-green-500/10 transition">
                                        <Download className="w-3.5 h-3.5" /> Download
                                      </a>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="p-4 flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-lg bg-red-50 dark:bg-red-900/10 flex items-center justify-center shrink-0">
                                      <FileText className="w-7 h-7 text-red-500" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="text-sm font-semibold dash-text truncate">{inquiry.policyDoc.name}</div>
                                      <div className="text-xs dash-text-muted">{formatSize(inquiry.policyDoc.size)} · Policy document</div>
                                    </div>
                                    <a href={inquiry.policyDoc.dataUrl} download={inquiry.policyDoc.name}
                                      className="flex items-center gap-1.5 px-4 py-2 rounded-lg gradient-blue text-white text-xs font-semibold hover:opacity-90 transition shrink-0">
                                      <Download className="w-3.5 h-3.5" /> View & Download
                                    </a>
                                  </div>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="mt-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/30 flex items-center gap-2">
                              <FileText className="w-4 h-4 text-amber-600 shrink-0" />
                              <span className="text-xs text-amber-700 dark:text-amber-400">Policy document will appear here once uploaded by your agent.</span>
                            </div>
                          )}

                          <div className="mt-3 flex items-center gap-2 text-xs text-brand-blue">
                            <CalendarIcon className="w-3.5 h-3.5" />
                            <span>Policy expiry and renewal reminders have been added to your calendar.</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Table of Comparison document (when not yet issued) */}
                  {!isIssued && (
                    <div className="rounded-xl border dash-border p-5 bg-neutral-50 dark:bg-neutral-800/20">
                      <div className="flex items-center gap-2 mb-3">
                        <FileText className="w-5 h-5 text-brand-blue" />
                        <span className="text-sm font-semibold dash-text">Table of Comparison</span>
                        <span className="text-xs dash-text-muted">— uploaded by your agent</span>
                      </div>
                      <p className="text-xs dash-text-muted mb-4">
                        Review the comparison document below. Once you've decided which insurer you'd like to proceed with, select them from the options below the document.
                      </p>

                      {/* TOC document viewer */}
                      {inquiry.tocDoc ? (
                        inquiry.tocDoc.type.startsWith('image/') ? (
                          <div className="rounded-xl bg-white dark:bg-neutral-900 border dash-border overflow-hidden">
                            <img src={inquiry.tocDoc.dataUrl} alt={inquiry.tocDoc.name} className="w-full" />
                            <div className="p-3 flex items-center justify-between border-t dash-border">
                              <span className="text-xs dash-text-muted">{inquiry.tocDoc.name} · {formatSize(inquiry.tocDoc.size)}</span>
                              <a href={inquiry.tocDoc.dataUrl} download={inquiry.tocDoc.name}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border dash-border dash-text text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition">
                                <Download className="w-3.5 h-3.5" /> Download
                              </a>
                            </div>
                          </div>
                        ) : (
                          <a href={inquiry.tocDoc.dataUrl} download={`Table_of_Comparison_${inquiry.clientName.replace(/\s+/g, '_')}.pdf`}
                            className="flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border dash-border hover:border-brand-blue/30 transition">
                            <div className="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-900/10 flex items-center justify-center shrink-0">
                              <FileText className="w-6 h-6 text-red-500" />
                            </div>
                            <div className="flex-1">
                              <div className="text-sm font-semibold dash-text">{inquiry.tocDoc.name}</div>
                              <div className="text-xs dash-text-muted">{formatSize(inquiry.tocDoc.size)} · Click to download and review</div>
                            </div>
                            <Download className="w-5 h-5 text-brand-blue shrink-0" />
                          </a>
                        )
                      ) : inquiry.collatedPdfUrl ? (
                        <a href={inquiry.collatedPdfUrl} download={`Table_of_Comparison_${inquiry.clientName.replace(/\s+/g, '_')}.pdf`}
                          className="flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border dash-border hover:border-brand-blue/30 transition">
                          <div className="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-900/10 flex items-center justify-center shrink-0">
                            <FileText className="w-6 h-6 text-red-500" />
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-semibold dash-text">Table_of_Comparison.pdf</div>
                            <div className="text-xs dash-text-muted">Click to download and review</div>
                          </div>
                          <Download className="w-5 h-5 text-brand-blue shrink-0" />
                        </a>
                      ) : (
                        <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/30">
                          <FileText className="w-5 h-5 text-amber-600 shrink-0" />
                          <span className="text-xs text-amber-700 dark:text-amber-400">Document will appear here once your agent uploads it.</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Selection confirmation */}
                  {isSelected && !isIssued && inquiry.clientSelection && (
                    <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                      className="mt-4 p-4 rounded-xl bg-brand-blue/5 border border-brand-blue/20">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg gradient-blue flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-semibold dash-text">You selected {inquiry.clientSelection}</div>
                          <div className="text-xs dash-text-muted mt-0.5">
                            Your selection has been sent to your agent. They will issue the policy shortly. You can discuss details in the Messages section.
                          </div>
                        </div>
                        <Link href="/dashboard/messages"
                          className="flex items-center gap-2 px-4 py-2 rounded-lg border dash-border dash-text text-sm font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition shrink-0">
                          <MessageSquare className="w-4 h-4" /> Message Agent
                        </Link>
                      </div>
                    </motion.div>
                  )}

                  {/* Insurer selection buttons */}
                  {!isSelected && !isIssued && (
                    <div className="mt-4 p-4 rounded-xl dash-hover">
                      <div className="text-sm font-semibold dash-text mb-2 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-brand-blue" /> Select your preferred insurer
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {['AIG Insurance', 'Tokio Marine', 'Sukoon Insurance', 'Liwa Insurance'].map(ins => (
                          <button key={ins} onClick={() => selectInsurer(inquiry.id, ins, 0, inquiry.clientName)}
                            className="px-4 py-2 rounded-lg border-2 border-brand-blue/30 text-brand-blue text-sm font-semibold hover:bg-brand-blue/10 transition">
                            {ins}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Communicate preference (only if not yet selected) */}
                  {!isSelected && !isIssued && (
                    <div className="mt-4 p-4 rounded-xl dash-hover">
                      <div className="text-sm font-semibold dash-text mb-2 flex items-center gap-2">
                        <MessageSquare className="w-4 h-4" /> Tell your agent which option you prefer
                      </div>
                      <div className="flex gap-2">
                        <input
                          value={preference}
                          onChange={e => setPreference(e.target.value)}
                          placeholder="e.g. I'd like to go with Liwa Insurance — best value for money"
                          className="flex-1 px-3 py-2.5 rounded-lg dash-input-bg border dash-border dash-text text-sm outline-none focus:border-brand-blue/40"
                          onKeyDown={e => { if (e.key === 'Enter') sendPreference(inquiry.clientName); }}
                        />
                        <button onClick={() => sendPreference(inquiry.clientName)}
                          className="flex items-center gap-2 px-4 py-2.5 rounded-lg gradient-blue text-white text-sm font-semibold hover:opacity-90 transition">
                          {sentPreference ? <CheckCircle2 className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                          {sentPreference ? 'Sent!' : 'Send'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* If no quotes ready and no pending, show upload prompt */}
      {quotedInquiries.length === 0 && pendingInquiries.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-card rounded-2xl p-8 text-center">
          <FileText className="w-10 h-10 dash-text-muted mx-auto mb-3" />
          <p className="dash-text-muted text-sm">Upload your documents to get started. Your agent will prepare a comparison table for you.</p>
          <Link href="/dashboard/upload" className="mt-4 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl gradient-blue text-white text-sm font-semibold hover:opacity-90 transition">
            <Upload className="w-4 h-4" /> Upload Documents
          </Link>
        </motion.div>
      )}

      {/* Disclaimer */}
      {quotedInquiries.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="dash-card rounded-xl p-4 flex items-start gap-2">
          <Award className="w-4 h-4 mt-0.5 shrink-0" style={{ color: '#0A3D91' }} />
          <p className="text-xs dash-text-muted leading-relaxed">
            Quotes are prepared by your agent based on the documents you uploaded. Final pricing is confirmed at policy issuance and may vary based on no-claims history, driving record, and additional riders.
          </p>
        </motion.div>
      )}
    </div>
  );
}