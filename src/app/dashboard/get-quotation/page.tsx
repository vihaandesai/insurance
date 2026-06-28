'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  KanbanSquare, FileText, Check, Send, Download, Zap, Loader2,
  ArrowRight, User, AlertCircle, BadgeCheck, Crown, FileCheck2,
  Calendar as CalendarIcon, Shield, Car, Upload, X, FileStack,
} from 'lucide-react';
import Link from 'next/link';
import { useApp, ClientInquiry, PolicyInfo } from '@/lib/store';
import { cn } from '@/lib/utils';

export default function GetQuotationPage() {
  const { inquiries, role, updateInquiry, pushNotification, conversations, sendMessage, addCalendarEvent } = useApp();
  const [selectedInquiryId, setSelectedInquiryId] = useState<string | null>(null);
  const [pushed, setPushed] = useState(false);
  const [issuing, setIssuing] = useState(false);
  const [tocFile, setTocFile] = useState<{ name: string; size: number; type: string; dataUrl: string } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Policy document upload state
  const [policyDoc, setPolicyDoc] = useState<{ name: string; size: number; type: string; dataUrl: string } | null>(null);
  const [policyDocDragOver, setPolicyDocDragOver] = useState(false);
  const policyDocInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const inqId = params.get('inquiry');
    if (inqId) setSelectedInquiryId(inqId);
  }, []);

  const selectedInquiry = inquiries.find(i => i.id === selectedInquiryId);

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setTocFile({
        name: file.name,
        size: file.size,
        type: file.type,
        dataUrl: reader.result as string,
      });
    };
    reader.readAsDataURL(file);
  };

  const handlePolicyDocUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setPolicyDoc({
        name: file.name,
        size: file.size,
        type: file.type,
        dataUrl: reader.result as string,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  };

  const handlePolicyDocDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setPolicyDocDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handlePolicyDocUpload(file);
  };

  const pushToClient = () => {
    if (!selectedInquiryId || !tocFile) return;
    updateInquiry(selectedInquiryId, {
      comparisonTable: [{ insurer: 'Table of Comparison', coverage: 'See document', premium: 0, deductible: 'See document', benefits: 'See uploaded document' }],
      tocDoc: tocFile,
      status: 'quoted',
    });
    pushNotification('Table of Comparison Ready', `Comparison document uploaded and pushed to ${selectedInquiry?.clientName}.`);

    // Automated message: agent → client (quotes proposed)
    const convId = conversations[0]?.id;
    if (convId) {
      sendMessage(convId, `Your Table of Comparison has been uploaded and is ready for review. Please check your Quotes page to view it. The document contains all insurer quotes and coverage details for your motor insurance.`);
    }
    setPushed(true);
    setTimeout(() => setPushed(false), 4000);
  };

  const issuePolicy = () => {
    if (!selectedInquiry || !selectedInquiry.clientSelection || !policyDoc) return;
    setIssuing(true);

    setTimeout(() => {
      const policyNum = `POL-2026-${(selectedInquiry.clientSelection || 'INS').split(' ')[0].toUpperCase().slice(0, 3)}-${Math.floor(1000 + Math.random() * 9000)}`;
      const now = new Date();
      const issueDate = now.toISOString().slice(0, 10);
      const expiry = new Date(now.getTime() + 365 * 86400000);
      const expiryDate = expiry.toISOString().slice(0, 10);

      const vehicleReg = selectedInquiry.extractedData['vehicle-registration'] || [];
      const drivingLic = selectedInquiry.extractedData['driving-license'] || [];
      const plateCode = vehicleReg.find(f => f.label === 'Plate Code')?.value || '';
      const plateNum = vehicleReg.find(f => f.label === 'Plate Number')?.value || '';
      const vehicleType = vehicleReg.find(f => f.label === 'Vehicle Type')?.value || '';
      const vehicleYear = vehicleReg.find(f => f.label === 'Year')?.value || '';
      const driverName = drivingLic.find(f => f.label === 'Driver Name')?.value || selectedInquiry.clientName;
      const vehicle = `${vehicleType} ${vehicleYear} (${plateCode} ${plateNum})`.trim();

      const policy: PolicyInfo = {
        policyNumber: policyNum,
        insurer: selectedInquiry.clientSelection || 'Unknown',
        coverage: selectedInquiry.motorQuestions?.coverageType === 'thirdParty' ? 'Third Party' : 'Comprehensive',
        premium: 0,
        deductible: 'See policy document',
        benefits: 'See policy document',
        issueDate,
        expiryDate,
        vehicle,
        driver: driverName,
      };

      updateInquiry(selectedInquiry.id, {
        status: 'issued',
        policy,
        policyDoc,
      });

      const expiryD60 = new Date(expiry.getTime() - 60 * 86400000).toISOString().slice(0, 10);
      const expiryD45 = new Date(expiry.getTime() - 45 * 86400000).toISOString().slice(0, 10);
      const expiryD30 = new Date(expiry.getTime() - 30 * 86400000).toISOString().slice(0, 10);

      addCalendarEvent({
        id: `cal-policy-${selectedInquiry.id}-issue`,
        title: 'Policy Issued',
        date: issueDate,
        type: 'meeting',
        description: `Policy ${policyNum} issued with ${selectedInquiry.clientSelection || 'Unknown'} for ${vehicle}. 12-month term expires ${expiry.toLocaleDateString('en-GB')}.`,
        policyRef: policyNum,
      });
      addCalendarEvent({
        id: `cal-policy-${selectedInquiry.id}-expiry`,
        title: 'Motor Policy Expiry',
        date: expiryDate,
        type: 'expiry',
        description: `${vehicle} — policy with ${selectedInquiry.clientSelection || 'Unknown'} expires. Policy: ${policyNum}`,
        policyRef: policyNum,
      });
      addCalendarEvent({
        id: `cal-policy-${selectedInquiry.id}-60d`,
        title: 'Policy Renewal Reminder — 60 Days',
        date: expiryD60,
        type: 'reminder',
        description: `60 days before expiry: Renewal reminder email sent to client. Policy ${policyNum} (${vehicle}). Expires ${expiry.toLocaleDateString('en-GB')}.`,
        policyRef: policyNum,
      });
      addCalendarEvent({
        id: `cal-policy-${selectedInquiry.id}-45d`,
        title: 'Current Policy Email — 45 Days',
        date: expiryD45,
        type: 'reminder',
        description: `45 days before expiry: Email with current policy details and renewal options sent to client. Policy ${policyNum}.`,
        policyRef: policyNum,
      });
      addCalendarEvent({
        id: `cal-policy-${selectedInquiry.id}-30d`,
        title: 'Table of Benefits — 30 Days',
        date: expiryD30,
        type: 'reminder',
        description: `30 days before expiry: Updated table of benefits and comparison shared with client. Policy ${policyNum}.`,
        policyRef: policyNum,
      });

      pushNotification('Policy Issued', `Policy ${policyNum} issued with ${selectedInquiry.clientSelection || 'Unknown'} for ${selectedInquiry.clientName}. Calendar reminders set for 60, 45, and 30 days before expiry.`);

      // Automated message: agent → client (policy issued)
      const convId = conversations[0]?.id;
      if (convId) {
        sendMessage(convId, `Great news! Your policy has been issued. Policy Number: ${policyNum}. Insurer: ${selectedInquiry.clientSelection || 'Unknown'}. Coverage: ${policy.coverage}. Expiry: ${expiry.toLocaleDateString('en-GB')}. Your policy document has been uploaded — you can view and download it from your Quotes page. Renewal reminders have been set on your calendar.`);
      }

      setIssuing(false);
      setPolicyDoc(null);
    }, 2000);
  };

  if (role !== 'agent') {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight dash-text">Get Quotation</h1>
        <div className="dash-card rounded-2xl p-12 text-center">
          <KanbanSquare className="w-12 h-12 dash-text-muted mx-auto mb-4" />
          <p className="dash-text-muted">This page is for agents only.</p>
        </div>
      </div>
    );
  }

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
      reviewed: 'bg-brand-blue/15 text-brand-blue',
      quoted: 'bg-green-500/15 text-green-600 dark:text-green-400',
      selected: 'bg-purple-500/15 text-purple-600 dark:text-purple-400',
      issued: 'bg-green-600/20 text-green-700 dark:text-green-300',
    };
    return colors[status] || colors.pending;
  };

  const formatSize = (bytes: number) => bytes > 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight dash-text">Get Quotation</h1>
        <p className="dash-text-muted text-sm mt-1">Select a client inquiry, upload the Table of Comparison document, and push it to the client.</p>
      </div>

      {/* Step 1: Select inquiry */}
      <div className="dash-card rounded-2xl p-5">
        <div className="text-sm font-semibold dash-text mb-3 flex items-center gap-2">
          <span className="w-6 h-6 rounded-full gradient-blue text-white flex items-center justify-center text-xs">1</span>
          Select Client Inquiry
        </div>
        {inquiries.length === 0 ? (
          <p className="dash-text-muted text-sm">No client inquiries available. Ask a client to submit their documents first.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {inquiries.map(inq => (
              <button key={inq.id} onClick={() => { setSelectedInquiryId(inq.id); setPushed(false); setTocFile(null); setPolicyDoc(null); }}
                className={cn("p-4 rounded-xl border-2 text-left transition",
                  selectedInquiryId === inq.id ? 'border-brand-blue bg-brand-blue/5' : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700')}>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-8 h-8 rounded-lg gradient-blue text-white flex items-center justify-center text-xs font-bold">
                    {inq.clientName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <span className="text-sm font-semibold dash-text truncate">{inq.clientName}</span>
                </div>
                <div className="text-xs dash-text-muted">{new Date(inq.createdAt).toLocaleDateString('en-GB')}</div>
                <div className="text-xs mt-1">
                  <span className={cn("px-2 py-0.5 rounded-full text-xs font-semibold", statusBadge(inq.status))}>{inq.status}</span>
                  {inq.clientSelection && (
                    <span className="ml-1 text-xs text-purple-600 dark:text-purple-400 font-semibold">← {inq.clientSelection.split(' ')[0]}</span>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {selectedInquiry && (
        <AnimatePresence>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            {/* Client data summary */}
            <div className="dash-card rounded-2xl p-5 mb-4">
              <div className="text-sm font-semibold dash-text mb-3 flex items-center gap-2">
                <User className="w-4 h-4" /> Client Details: {selectedInquiry.clientName}
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                {Object.entries(selectedInquiry.extractedData).map(([cat, fields]) => {
                  if (!fields) return null;
                  const catLabel = cat === 'emirates-id' ? 'Emirates ID' : cat === 'driving-license' ? 'Driving License' : 'Vehicle Registration';
                  return (
                    <div key={cat} className="p-3 rounded-lg dash-hover">
                      <div className="font-semibold dash-text mb-1">{catLabel}</div>
                      {fields.slice(0, 4).map((f, i) => (
                        <div key={i} className="flex justify-between">
                          <span className="dash-text-muted">{f.label}:</span>
                          <span className="dash-text font-medium ml-2">{f.value}</span>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>

              {selectedInquiry.motorQuestions && (
                <div className="mt-3 pt-3 border-t dash-border">
                  <div className="text-xs font-semibold dash-text mb-2 flex items-center gap-1">
                    <FileText className="w-3 h-3" /> Motor Insurance Questions
                  </div>
                  <div className="grid sm:grid-cols-3 gap-2 text-xs">
                    <div className="p-2 rounded-lg dash-hover">
                      <span className="dash-text-muted">Coverage:</span>
                      <span className="dash-text font-medium ml-1 capitalize">{selectedInquiry.motorQuestions.coverageType || 'N/A'}</span>
                    </div>
                    <div className="p-2 rounded-lg dash-hover">
                      <span className="dash-text-muted">Financing:</span>
                      <span className="dash-text font-medium ml-1">{selectedInquiry.motorQuestions.financingStatus || 'N/A'}</span>
                    </div>
                    <div className="p-2 rounded-lg dash-hover">
                      <span className="dash-text-muted">Claims:</span>
                      <span className="dash-text font-medium ml-1">{selectedInquiry.motorQuestions.claimsHistory || 'N/A'}</span>
                    </div>
                    <div className="p-2 rounded-lg dash-hover">
                      <span className="dash-text-muted">Target Premium:</span>
                      <span className="dash-text font-medium ml-1">{selectedInquiry.motorQuestions.targetPremium || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* CLIENT SELECTION BANNER */}
            {selectedInquiry.clientSelection && selectedInquiry.status === 'selected' && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="dash-card rounded-2xl p-5 mb-4 border-2 border-purple-500/30 bg-purple-500/5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center shrink-0">
                    <Crown className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-bold text-purple-700 dark:text-purple-400">Client Selected: {selectedInquiry.clientSelection}</div>
                    <div className="text-xs text-purple-600/80 dark:text-purple-400/70 mt-0.5">
                      {selectedInquiry.clientName} has chosen {selectedInquiry.clientSelection}. Review the selection and issue the policy below.
                    </div>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 shrink-0">
                    Awaiting Policy Issuance
                  </span>
                </div>
              </motion.div>
            )}

            {/* POLICY ISSUED banner */}
            {selectedInquiry.status === 'issued' && selectedInquiry.policy && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="dash-card rounded-2xl p-5 mb-4 border-2 border-green-500/30 bg-green-500/5">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center shrink-0">
                    <BadgeCheck className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-bold text-green-700 dark:text-green-400">Policy Issued — {selectedInquiry.policy.insurer}</div>
                    <div className="text-xs text-green-600/80 dark:text-green-400/70 mt-0.5">
                      Policy No: <span className="font-mono font-semibold">{selectedInquiry.policy.policyNumber}</span>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1 mt-3 text-xs">
                      <div className="flex justify-between"><span className="dash-text-muted">Coverage:</span><span className="dash-text font-medium">{selectedInquiry.policy.coverage}</span></div>
                      <div className="flex justify-between"><span className="dash-text-muted">Vehicle:</span><span className="dash-text font-medium">{selectedInquiry.policy.vehicle}</span></div>
                      <div className="flex justify-between"><span className="dash-text-muted">Driver:</span><span className="dash-text font-medium">{selectedInquiry.policy.driver}</span></div>
                      <div className="flex justify-between"><span className="dash-text-muted">Issue Date:</span><span className="dash-text font-medium">{new Date(selectedInquiry.policy.issueDate).toLocaleDateString('en-GB')}</span></div>
                      <div className="flex justify-between"><span className="dash-text-muted">Expiry:</span><span className="dash-text font-medium">{new Date(selectedInquiry.policy.expiryDate).toLocaleDateString('en-GB')}</span></div>
                    </div>

                    {/* Policy document link */}
                    {selectedInquiry.policyDoc && (
                      <div className="mt-3 p-3 rounded-lg bg-white dark:bg-neutral-900 border border-green-500/20 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-green-500/15 flex items-center justify-center shrink-0">
                          {selectedInquiry.policyDoc.type.startsWith('image/') ? <FileText className="w-5 h-5 text-green-600" /> : <FileText className="w-5 h-5 text-red-500" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-semibold dash-text truncate">{selectedInquiry.policyDoc.name}</div>
                          <div className="text-xs dash-text-muted">{formatSize(selectedInquiry.policyDoc.size)} · Policy document</div>
                        </div>
                        <a href={selectedInquiry.policyDoc.dataUrl} download={selectedInquiry.policyDoc.name}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-green-500/30 text-green-700 dark:text-green-400 text-xs font-semibold hover:bg-green-500/10 transition shrink-0">
                          <Download className="w-3.5 h-3.5" /> View
                        </a>
                      </div>
                    )}

                    <div className="mt-3 flex items-center gap-2 text-xs text-green-600 dark:text-green-400">
                      <CalendarIcon className="w-3.5 h-3.5" />
                      <span>Calendar reminders set: 60-day, 45-day, and 30-day before expiry.</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 2: Upload Table of Comparison document */}
            {selectedInquiry.status === 'pending' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <div className="dash-card rounded-2xl p-6 mt-4 border-2 border-dashed border-amber-500/40 bg-amber-500/5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center shrink-0">
                      <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-amber-700 dark:text-amber-400">Inquiry Not Yet Reviewed</div>
                      <div className="text-xs text-amber-600/80 dark:text-amber-400/70 mt-0.5">
                        You must review the client's inquiry data and mark it as reviewed before you can push the comparison table to the client.
                      </div>
                    </div>
                    <Link href="/dashboard/inquiries"
                      className="flex items-center gap-2 px-4 py-2 rounded-lg border border-amber-500/40 text-amber-700 dark:text-amber-400 text-sm font-semibold hover:bg-amber-500/10 transition shrink-0">
                      <ArrowRight className="w-4 h-4" /> Review Inquiry
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}

            {selectedInquiry.status === 'reviewed' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <div className={cn(
                  "dash-card rounded-2xl p-6 mt-4 border-2 border-dashed transition",
                  pushed ? 'border-green-500 bg-green-500/5' : 'border-brand-blue/30'
                )}>
                  <div className="text-sm font-semibold dash-text mb-3 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full gradient-blue text-white flex items-center justify-center text-xs">2</span>
                    Upload Table of Comparison Document
                  </div>

                  {/* Upload zone */}
                  {!tocFile ? (
                    <div
                      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                      onDragLeave={() => setDragOver(false)}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={cn(
                        "rounded-xl border-2 border-dashed transition min-h-[200px] flex flex-col items-center justify-center p-8 cursor-pointer",
                        dragOver ? 'border-brand-blue bg-brand-blue/5' : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600'
                      )}>
                      <input ref={fileInputRef} type="file" accept="image/*,.pdf" className="hidden"
                        onChange={e => { const f = e.target.files?.[0]; if (f) handleFileUpload(f); }} />
                      <div className="w-14 h-14 rounded-xl bg-brand-blue/10 flex items-center justify-center mb-3">
                        <Upload className="w-7 h-7 text-brand-blue" />
                      </div>
                      <div className="text-sm font-semibold dash-text">Upload Table of Comparison</div>
                      <div className="text-xs dash-text-muted mt-1">Drag & drop or click to upload — PDF, JPG, PNG</div>
                    </div>
                  ) : (
                    <div className="relative rounded-xl border-2 border-green-400 bg-green-50/50 dark:bg-green-900/10 p-5 flex items-center gap-4">
                      {tocFile.type.startsWith('image/') ? (
                        <img src={tocFile.dataUrl} alt={tocFile.name} className="w-24 h-24 object-contain rounded-lg border dash-border" />
                      ) : (
                        <div className="w-24 h-24 rounded-lg bg-red-50 dark:bg-red-900/10 flex items-center justify-center">
                          <FileText className="w-10 h-10 text-red-500" />
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="text-sm font-semibold dash-text">{tocFile.name}</div>
                        <div className="text-xs dash-text-muted">{formatSize(tocFile.size)}</div>
                        <div className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center gap-1">
                          <Check className="w-3 h-3" /> Ready to push to client
                        </div>
                      </div>
                      <button onClick={() => setTocFile(null)}
                        className="p-2 rounded-lg hover:bg-red-500/15 text-red-600 transition">
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  )}

                  {/* Push button */}
                  {tocFile && (
                    <div className="flex gap-2 mt-4">
                      <motion.button
                        onClick={pushToClient}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={cn(
                          "flex items-center gap-2 px-6 py-3 rounded-xl text-white text-sm font-bold transition cursor-grab active:cursor-grabbing",
                          pushed ? 'bg-green-500' : 'gradient-blue hover:opacity-90'
                        )}>
                        {pushed ? <Check className="w-5 h-5" /> : <Send className="w-5 h-5" />}
                        {pushed ? 'Pushed to Client!' : 'Push to Client'}
                      </motion.button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Already pushed — waiting for client selection */}
            {selectedInquiry.status === 'quoted' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <div className="dash-card rounded-2xl p-6 mt-4 border-2 border-green-500/40 bg-green-500/5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center shrink-0">
                      <Check className="w-5 h-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-green-700 dark:text-green-400">Table of Comparison Pushed to Client</div>
                      <div className="text-xs text-green-600/80 dark:text-green-400/70 mt-0.5">
                        Waiting for the client to review the comparison document and select their preferred insurer.
                      </div>
                    </div>
                    <span className="flex items-center gap-1 text-xs text-green-600 font-semibold shrink-0">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Awaiting Selection
                    </span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Client has selected — Issue Policy with document upload */}
            {selectedInquiry.status === 'selected' && selectedInquiry.clientSelection && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <div className="dash-card rounded-2xl p-6 mt-4 border-2 border-dashed border-purple-500/40 bg-purple-500/5">
                  <div className="text-sm font-semibold dash-text mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full gradient-blue text-white flex items-center justify-center text-xs">3</span>
                    Issue Policy
                  </div>

                  <div className="mb-4 p-4 rounded-xl bg-white dark:bg-neutral-900 border border-purple-500/20">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg gradient-blue flex items-center justify-center text-white text-sm font-bold shrink-0">
                        {selectedInquiry.clientSelection.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-semibold dash-text">{selectedInquiry.clientSelection}</div>
                        <div className="text-xs dash-text-muted">
                          Selected by {selectedInquiry.clientName} · {selectedInquiry.motorQuestions?.coverageType === 'thirdParty' ? 'Third Party' : 'Comprehensive'}
                        </div>
                      </div>
                      <Crown className="w-5 h-5 text-purple-500" />
                    </div>
                  </div>

                  {/* Policy document upload zone */}
                  <div className="mb-4">
                    <div className="text-sm font-semibold dash-text mb-2 flex items-center gap-2">
                      <FileCheck2 className="w-4 h-4 text-brand-blue" /> Upload Policy Document
                      <span className="text-xs font-normal text-red-500 ml-1">* Required</span>
                    </div>
                    <p className="text-xs dash-text-muted mb-3">
                      Upload the final policy document (PDF, JPG, or PNG). The client will be able to view and download this from their Quotes page.
                    </p>

                    {!policyDoc ? (
                      <div
                        onDragOver={e => { e.preventDefault(); setPolicyDocDragOver(true); }}
                        onDragLeave={() => setPolicyDocDragOver(false)}
                        onDrop={handlePolicyDocDrop}
                        onClick={() => policyDocInputRef.current?.click()}
                        className={cn(
                          "rounded-xl border-2 border-dashed transition min-h-[180px] flex flex-col items-center justify-center p-6 cursor-pointer",
                          policyDocDragOver ? 'border-brand-blue bg-brand-blue/5' : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600'
                        )}>
                        <input ref={policyDocInputRef} type="file" accept="image/*,.pdf" className="hidden"
                          onChange={e => { const f = e.target.files?.[0]; if (f) handlePolicyDocUpload(f); }} />
                        <div className="w-12 h-12 rounded-xl bg-brand-blue/10 flex items-center justify-center mb-3">
                          <Upload className="w-6 h-6 text-brand-blue" />
                        </div>
                        <div className="text-sm font-semibold dash-text">Upload Policy Document</div>
                        <div className="text-xs dash-text-muted mt-1">Drag & drop or click to upload — PDF, JPG, PNG</div>
                      </div>
                    ) : (
                      <div className="relative rounded-xl border-2 border-green-400 bg-green-50/50 dark:bg-green-900/10 p-4 flex items-center gap-4">
                        {policyDoc.type.startsWith('image/') ? (
                          <img src={policyDoc.dataUrl} alt={policyDoc.name} className="w-20 h-20 object-contain rounded-lg border dash-border" />
                        ) : (
                          <div className="w-20 h-20 rounded-lg bg-red-50 dark:bg-red-900/10 flex items-center justify-center">
                            <FileText className="w-8 h-8 text-red-500" />
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="text-sm font-semibold dash-text">{policyDoc.name}</div>
                          <div className="text-xs dash-text-muted">{formatSize(policyDoc.size)}</div>
                          <div className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center gap-1">
                            <Check className="w-3 h-3" /> Policy document ready
                          </div>
                        </div>
                        <button onClick={() => setPolicyDoc(null)}
                          className="p-2 rounded-lg hover:bg-red-500/15 text-red-600 transition">
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <p className="dash-text-muted text-sm mb-4">
                    Click "Issue Policy" to finalize. This will create a policy with a 12-month term, set the issue date to today,
                    upload the policy document for the client, and automatically add renewal reminders to the calendar (60-day, 45-day, and 30-day before expiry).
                  </p>

                  <button onClick={issuePolicy} disabled={issuing || !policyDoc}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-green-500 to-brand-blue text-white text-sm font-bold hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition">
                    {issuing ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileCheck2 className="w-5 h-5" />}
                    {issuing ? 'Issuing Policy...' : !policyDoc ? 'Upload Policy Document First' : 'Issue Policy'}
                  </button>
                </div>
              </motion.div>
            )}

            {/* Policy already issued */}
            {selectedInquiry.status === 'issued' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <div className="dash-card rounded-2xl p-6 mt-4 border-2 border-green-500/40 bg-green-500/5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center shrink-0">
                      <BadgeCheck className="w-5 h-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-green-700 dark:text-green-400">Policy Issued Successfully</div>
                      <div className="text-xs text-green-600/80 dark:text-green-400/70 mt-0.5">
                        Policy {selectedInquiry.policy?.policyNumber} is active. Client has been notified and can view the policy document. Calendar reminders are set.
                      </div>
                    </div>
                    <Link href="/dashboard/calendar"
                      className="flex items-center gap-2 px-4 py-2 rounded-lg border border-green-500/40 text-green-700 dark:text-green-400 text-sm font-semibold hover:bg-green-500/10 transition shrink-0">
                      <CalendarIcon className="w-4 h-4" /> View Calendar
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}