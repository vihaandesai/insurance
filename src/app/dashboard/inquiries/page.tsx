'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileCheck2, Download, FileText, ChevronDown, ChevronRight, User, Mail, Calendar, FileStack, Edit2, Check, X, ArrowRight, FileStack as FileStackIcon } from 'lucide-react';
import Link from 'next/link';
import { useApp, ClientInquiry, ExtractedData } from '@/lib/store';
import { cn } from '@/lib/utils';

export default function InquiriesPage() {
  const { inquiries, role, updateInquiry } = useApp();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  if (role !== 'agent') {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight dash-text">Client Inquiry Data</h1>
        <div className="dash-card rounded-2xl p-12 text-center">
          <FileText className="w-12 h-12 dash-text-muted mx-auto mb-4" />
          <p className="dash-text-muted">This page is for agents only.</p>
        </div>
      </div>
    );
  }

  const exportCSV = (inquiry: ClientInquiry) => {
    const allFields: string[] = [];
    const allValues: string[] = [];
    for (const [cat, fields] of Object.entries(inquiry.extractedData)) {
      if (!fields) continue;
      const catLabel = cat === 'emirates-id' ? 'Emirates ID' : cat === 'driving-license' ? 'Driving License' : 'Vehicle Registration';
      for (const f of fields) {
        allFields.push(`${catLabel} - ${f.label}`);
        allValues.push(f.value);
      }
    }
    const csv = [
      'Field,Value',
      `Client Name,${inquiry.clientName}`,
      `Client Email,${inquiry.clientEmail}`,
      `Client Phone,${inquiry.clientPhone || 'N/A'}`,
      `Insurance Category,${inquiry.insuranceCategory || 'motor'}`,
      `Coverage Type,${inquiry.motorQuestions?.coverageType || 'N/A'}`,
      `Financing Status,${inquiry.motorQuestions?.financingStatus || 'N/A'}`,
      `Financing Document,${inquiry.motorQuestions?.financingDoc || 'N/A'}`,
      `Claims History,${inquiry.motorQuestions?.claimsHistory || 'N/A'}`,
      `Claims Document,${inquiry.motorQuestions?.claimsDoc || 'N/A'}`,
      `Target Premium,${inquiry.motorQuestions?.targetPremium || 'N/A'}`,
      `Date,${new Date(inquiry.createdAt).toLocaleDateString()}`,
      `Status,${inquiry.status}`,
      ...allFields.map((f, i) => `"${f}","${allValues[i] || ''}"`),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${inquiry.clientName.replace(/\s+/g, '_')}_inquiry.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  const saveField = (inquiryId: string, cat: string, fieldIdx: number, newValue: string) => {
    const inquiry = inquiries.find(i => i.id === inquiryId);
    if (!inquiry) return;
    const updatedData = { ...inquiry.extractedData };
    if (updatedData[cat]) {
      updatedData[cat] = [...updatedData[cat]];
      updatedData[cat][fieldIdx] = { ...updatedData[cat][fieldIdx], value: newValue };
    }
    updateInquiry(inquiryId, { extractedData: updatedData });
    setEditingField(null);
  };

  const startEdit = (inquiryId: string, cat: string, fieldIdx: number, currentValue: string) => {
    setEditingField(`${inquiryId}-${cat}-${fieldIdx}`);
    setEditValue(currentValue);
  };

  if (inquiries.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight dash-text">Client Inquiry Data</h1>
          <p className="dash-text-muted text-sm mt-1">All client submissions saved here, organised by client name.</p>
        </div>
        <div className="dash-card rounded-2xl p-12 text-center">
          <FileCheck2 className="w-12 h-12 dash-text-muted mx-auto mb-4" />
          <p className="dash-text-muted text-sm">No client inquiries yet. When a client submits their documents, the extracted data will appear here.</p>
        </div>
      </div>
    );
  }

  const categoryLabels: Record<string, string> = {
    'emirates-id': 'Emirates ID',
    'driving-license': 'Driving License',
    'vehicle-registration': 'Vehicle Registration',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight dash-text">Client Inquiry Data</h1>
        <p className="dash-text-muted text-sm mt-1">All client submissions saved here, organised by client name. Click any field to edit.</p>
      </div>

      <div className="space-y-4">
        {inquiries.slice().reverse().map((inquiry) => {
          const isExpanded = expandedId === inquiry.id;

          return (
            <motion.div key={inquiry.id}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="dash-card rounded-2xl overflow-hidden">
              {/* Header */}
              <button onClick={() => setExpandedId(isExpanded ? null : inquiry.id)}
                className="w-full flex items-center gap-4 p-5 hover:bg-black/3 dark:hover:bg-white/5 transition">
                <div className="w-10 h-10 rounded-lg gradient-blue flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 text-left min-w-0">
                  <div className="text-sm font-semibold dash-text truncate">{inquiry.clientName}</div>
                  <div className="text-xs dash-text-muted flex items-center gap-3">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {formatDate(inquiry.createdAt)}</span>
                    <span className="flex items-center gap-1"><FileStack className="w-3 h-3" /> {inquiry.files.length} files</span>
                  </div>
                </div>
                <span className={cn(
                  "text-xs font-semibold px-2.5 py-1 rounded-full",
                  inquiry.status === 'quoted' ? 'bg-green-500/15 text-green-600 dark:text-green-400' :
                  inquiry.status === 'reviewed' ? 'bg-brand-blue/15 text-brand-blue' :
                  'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                )}>{inquiry.status}</span>
                {isExpanded ? <ChevronDown className="w-4 h-4 dash-text-muted" /> : <ChevronRight className="w-4 h-4 dash-text-muted" />}
              </button>

              {/* Expanded content */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden">
                    <div className="px-5 pb-5 border-t dash-border">
                      {/* Client info */}
                      <div className="flex items-center gap-4 mt-4 mb-4 p-3 rounded-xl dash-hover">
                        <Mail className="w-4 h-4 dash-text-muted" />
                        <span className="text-sm dash-text">{inquiry.clientEmail}</span>
                      </div>

                      {/* Data tables — editable */}
                      {Object.entries(inquiry.extractedData).map(([cat, fields]) => {
                        if (!fields || fields.length === 0) return null;
                        return (
                          <div key={cat} className="mb-4">
                            <div className="text-sm font-semibold dash-text mb-2 flex items-center gap-2">
                              {categoryLabels[cat] || cat}
                              <Edit2 className="w-3 h-3 dash-text-muted" />
                              <span className="text-xs font-normal dash-text-muted">Click any value to edit</span>
                            </div>
                            <div className="rounded-xl border dash-border overflow-hidden">
                              {fields.map((f, i) => {
                                const fieldKey = `${inquiry.id}-${cat}-${i}`;
                                const isEditing = editingField === fieldKey;
                                const confidenceColor = f.confidence >= 80 ? 'text-green-600 dark:text-green-400' :
                                  f.confidence > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400';
                                return (
                                  <div key={i} className={cn("flex items-center justify-between px-4 py-2.5 text-sm gap-3", i % 2 === 0 ? 'bg-black/2 dark:bg-white/2' : '')}>
                                    <span className="dash-text-muted shrink-0">{f.label}</span>
                                    {isEditing ? (
                                      <div className="flex items-center gap-2 flex-1 justify-end">
                                        <input
                                          autoFocus
                                          value={editValue}
                                          onChange={e => setEditValue(e.target.value)}
                                          onKeyDown={e => {
                                            if (e.key === 'Enter') saveField(inquiry.id, cat, i, editValue);
                                            if (e.key === 'Escape') setEditingField(null);
                                          }}
                                          className="px-2 py-1 rounded-lg border border-brand-blue/40 bg-transparent dash-text text-sm outline-none flex-1 max-w-[200px]"
                                        />
                                        <button onClick={() => saveField(inquiry.id, cat, i, editValue)} className="p-1 rounded hover:bg-green-500/15 text-green-600"><Check className="w-4 h-4" /></button>
                                        <button onClick={() => setEditingField(null)} className="p-1 rounded hover:bg-red-500/15 text-red-600"><X className="w-4 h-4" /></button>
                                      </div>
                                    ) : (
                                      <div className="flex items-center gap-2 cursor-pointer hover:bg-brand-blue/5 rounded px-1 py-0.5 transition group" onClick={() => startEdit(inquiry.id, cat, i, f.value)}>
                                        <span className="dash-text font-medium">{f.value}</span>
                                        <span className={cn("text-xs font-semibold", confidenceColor)}>{f.confidence}%</span>
                                        <Edit2 className="w-3 h-3 dash-text-muted opacity-0 group-hover:opacity-100 transition" />
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}

                      {/* Files */}
                      <div className="mb-4">
                        <div className="text-sm font-semibold dash-text mb-2">Uploaded Files</div>
                        <div className="flex flex-wrap gap-2">
                          {inquiry.files.map((f, i) => (
                            <span key={i} className="text-xs px-2.5 py-1.5 rounded-lg dash-hover border dash-border dash-text">
                              {f.name} ({Math.round(f.size / 1024)}KB)
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Motor questions display */}
                      {inquiry.motorQuestions && (
                        <div className="mb-4 p-4 rounded-xl bg-purple-500/5 border border-purple-500/20">
                          <div className="text-xs font-semibold dash-text mb-2 flex items-center gap-1">
                            <FileText className="w-3 h-3" /> Motor Insurance Questions
                          </div>
                          <div className="grid sm:grid-cols-3 gap-2 text-xs">
                            <div className="flex justify-between p-2 rounded-lg dash-hover">
                              <span className="dash-text-muted">Coverage:</span>
                              <span className="dash-text font-medium capitalize">{inquiry.motorQuestions.coverageType || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between p-2 rounded-lg dash-hover">
                              <span className="dash-text-muted">Financing:</span>
                              <span className="dash-text font-medium">{inquiry.motorQuestions.financingStatus || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between p-2 rounded-lg dash-hover">
                              <span className="dash-text-muted">Claims:</span>
                              <span className="dash-text font-medium">{inquiry.motorQuestions.claimsHistory || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between p-2 rounded-lg dash-hover">
                              <span className="dash-text-muted">Target Premium:</span>
                              <span className="dash-text font-medium">{inquiry.motorQuestions.targetPremium || 'N/A'}</span>
                            </div>
                            {inquiry.motorQuestions.financingDoc && (
                              <div className="flex justify-between p-2 rounded-lg dash-hover">
                                <span className="dash-text-muted">Fin. Doc:</span>
                                <span className="dash-text font-medium truncate max-w-[120px]">{inquiry.motorQuestions.financingDoc}</span>
                              </div>
                            )}
                            {inquiry.motorQuestions.claimsDoc && (
                              <div className="flex justify-between p-2 rounded-lg dash-hover">
                                <span className="dash-text-muted">Claims Doc:</span>
                                <span className="dash-text font-medium truncate max-w-[120px]">{inquiry.motorQuestions.claimsDoc}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Collated PDF — MANDATORY for insurers */}
                      {inquiry.collatedPdfUrl && (
                        <div className="mb-4 p-4 rounded-xl bg-brand-blue/5 border border-brand-blue/20">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg gradient-blue flex items-center justify-center shrink-0">
                                <FileStack className="w-5 h-5 text-white" />
                              </div>
                              <div>
                                <div className="text-sm font-semibold text-brand-blue">Collated Client PDF</div>
                                <div className="text-xs text-brand-blue/70">All documents merged — MANDATORY: forward to insurers with quotation</div>
                              </div>
                            </div>
                            <a href={inquiry.collatedPdfUrl} download={`Collated_${inquiry.clientName.replace(/\s+/g, '_')}.pdf`}
                              className="flex items-center gap-2 px-4 py-2 rounded-lg gradient-blue text-white text-sm font-semibold hover:opacity-90 transition shrink-0">
                              <Download className="w-4 h-4" /> Download
                            </a>
                          </div>
                        </div>
                      )}
                      {!inquiry.collatedPdfUrl && (
                        <div className="mb-4 p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 flex items-center gap-3">
                          <FileStackIcon className="w-5 h-5 text-amber-600 shrink-0" />
                          <div className="text-xs text-amber-700 dark:text-amber-400">
                            <span className="font-semibold">No collated PDF yet.</span> The client's merged document PDF will appear here once they complete the upload workflow.
                          </div>
                        </div>
                      )}

                      {/* Action buttons */}
                      <div className="flex gap-2 flex-wrap">
                        <button onClick={() => exportCSV(inquiry)}
                          className="flex items-center gap-2 px-4 py-2 rounded-lg gradient-blue text-white text-sm font-semibold hover:opacity-90 transition">
                          <Download className="w-4 h-4" /> Download CSV
                        </button>
                        <Link href={`/dashboard/get-quotation?inquiry=${inquiry.id}`}
                          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-red text-white text-sm font-semibold hover:opacity-90 transition">
                          Get Quotation <ArrowRight className="w-4 h-4" />
                        </Link>
                        {inquiry.status === 'pending' && (
                          <button onClick={() => updateInquiry(inquiry.id, { status: 'reviewed' })}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg border dash-border dash-text text-sm font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition">
                            <Check className="w-4 h-4" /> Mark Reviewed
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}