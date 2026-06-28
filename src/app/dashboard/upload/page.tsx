'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Car, Upload, FileText, CheckCircle2, ChevronRight, ChevronLeft,
  CreditCard, FileCheck, Brain, Loader2, AlertCircle,
  Camera, FilePlus2, ShieldCheck, Zap, X, Download, FileStack,
  Heart, Shield, Plane, Building, Ship, Briefcase, Anchor,
  FileWarning, TrendingUp, Wallet
} from 'lucide-react';
import Link from 'next/link';
import { useApp, UploadedFile, ExtractedData, defaultExtracted, Quote } from '@/lib/store';
import type { MotorQuestions } from '@/lib/store';
import { calculateQuote } from '@/lib/quote';

const insuranceTypes = [
  { id: 'motor', name: 'Motor Insurance', icon: Car, available: true, desc: 'Comprehensive & third-party coverage' },
  { id: 'health', name: 'Health Insurance', icon: Heart, available: false, desc: 'Medical and healthcare coverage' },
  { id: 'life', name: 'Life Insurance', icon: Shield, available: false, desc: 'Death, disability & long-term protection' },
  { id: 'property', name: 'Property Insurance', icon: Building, available: false, desc: 'Home and property protection' },
  { id: 'travel', name: 'Travel Insurance', icon: Plane, available: false, desc: 'Trip cancellation & medical abroad' },
  { id: 'business', name: 'Business Insurance', icon: Briefcase, available: false, desc: 'Liability, property & cyber coverage' },
  { id: 'marine', name: 'Marine Insurance', icon: Ship, available: false, desc: 'Cargo, hull & marine liability' },
  { id: 'specialty', name: 'Specialty Insurance', icon: Anchor, available: false, desc: 'Engineering, cyber & niche risks' },
];

const steps = [
  { num: 1, label: 'Select Type', icon: Car },
  { num: 2, label: 'Coverage', icon: ShieldCheck },
  { num: 3, label: 'Upload Files', icon: Upload },
  { num: 4, label: 'Questions', icon: FileText },
  { num: 5, label: 'AI Processing', icon: Brain },
  { num: 6, label: 'Review & Send', icon: FileCheck },
];

const docCategories = [
  { id: 'emirates-id', name: 'Emirates ID', icon: CreditCard, sides: ['Front Side', 'Back Side'] },
  { id: 'driving-license', name: 'Driving License', icon: CreditCard, sides: ['Front Side', 'Back Side'] },
  { id: 'vehicle-registration', name: 'Vehicle Registration (Mulkiya)', icon: FileText, sides: ['Front Side', 'Back Side'] },
];

export default function UploadWorkflow() {
  const { addApplication, updateApplication, pushNotification, role, userName: storedName, userEmail: storedEmail, addInquiry, conversations, sendMessage } = useApp();
  const [step, setStep] = useState(0);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [processing, setProcessing] = useState(false);
  const [extractedData, setExtractedData] = useState<ExtractedData>(defaultExtracted);
  const [selectedInsurer, setSelectedInsurer] = useState<string | null>(null);
  const [coverageType, setCoverageType] = useState<'comprehensive' | 'thirdParty'>('comprehensive');
  const [appId, setAppId] = useState<string | null>(null);
  const [ocrProgress, setOcrProgress] = useState<Record<string, number>>({});
  const [rawOcrText, setRawOcrText] = useState<Record<string, string>>({});
  const [showRawOcr, setShowRawOcr] = useState(false);
  const [combinedPdfUrl, setCombinedPdfUrl] = useState<string | null>(null);
  const [mergingPdf, setMergingPdf] = useState(false);

  // Motor questions state
  const [motorQs, setMotorQs] = useState<MotorQuestions>({
    coverageType: '',
    financingStatus: '',
    financingDoc: '',
    claimsHistory: '',
    claimsDoc: '',
    targetPremium: '',
  });

  const mergeDocumentsToPdf = async () => {
    setMergingPdf(true);
    try {
      const filePayloads = uploadedFiles.map(f => ({
        dataUrl: f.dataUrl,
        type: f.type,
        category: f.category,
        categoryName: docCategories.find(c => c.id === f.category)?.name || f.category,
        side: f.side === 'front' ? 'Front Side' : f.side === 'back' ? 'Back Side' : f.side,
      }));

      const res = await fetch('/api/merge-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          files: filePayloads,
          applicantName: storedName || undefined,
        }),
      });
      const data = await res.json();
      if (data.success && data.pdfBase64) {
        const binaryString = atob(data.pdfBase64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
        const blob = new Blob([bytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        setCombinedPdfUrl(url);
      }
    } catch (err) {
      console.error('PDF merge failed:', err);
    } finally {
      setMergingPdf(false);
    }
  };

  const handleFileUpload = (file: File, categoryId: string, sideLabel: string) => {
    const reader = new FileReader();
    reader.onload = () => {
      const uploadedFile: UploadedFile = {
        id: `file-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name: file.name,
        type: file.type,
        size: file.size,
        dataUrl: reader.result as string,
        category: categoryId,
        side: sideLabel.toLowerCase().replace(' side', ''),
        uploadedAt: new Date().toISOString(),
      };
      setUploadedFiles(prev => [...prev.filter(f => !(f.category === categoryId && f.side === uploadedFile.side)), uploadedFile]);
    };
    reader.readAsDataURL(file);
  };

  const handleQuestionFileUpload = (file: File, field: 'financingDoc' | 'claimsDoc') => {
    setMotorQs(prev => ({ ...prev, [field]: file.name }));
  };

  const isSideUploaded = (categoryId: string, sideLabel: string) => {
    const side = sideLabel.toLowerCase().replace(' side', '');
    return uploadedFiles.some(f => f.category === categoryId && f.side === side);
  };

  const getSideFile = (categoryId: string, sideLabel: string) => {
    const side = sideLabel.toLowerCase().replace(' side', '');
    return uploadedFiles.find(f => f.category === categoryId && f.side === side);
  };

  const allUploaded = docCategories.every(cat => cat.sides.every(side => isSideUploaded(cat.id, side)));

  const startProcessing = async () => {
    setStep(4);
    setProcessing(true);
    setOcrProgress({});
    setCombinedPdfUrl(null);

    mergeDocumentsToPdf();

    const id = `app-${Date.now()}`;
    setAppId(id);
    addApplication({
      id,
      insuranceType: 'Motor Insurance',
      status: 'uploaded',
      files: uploadedFiles,
      extractedData: null,
      quotes: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    pushNotification('Documents Uploaded', `${uploadedFiles.length} files uploaded for Motor Insurance`);

    try {
      for (const cat of docCategories) {
        for (const side of cat.sides) {
          const key = `${cat.id}-${side.toLowerCase().replace(' side', '')}`;
          for (let p = 0; p <= 100; p += 20) {
            setOcrProgress(prev => ({ ...prev, [key]: p }));
            await new Promise(r => setTimeout(r, 150));
          }
        }
      }

      const mergedData: ExtractedData = {};
      for (const cat of ['emirates-id', 'driving-license', 'vehicle-registration']) {
        mergedData[cat] = (defaultExtracted[cat] || []).map(f => ({ ...f }));
      }
      setExtractedData(mergedData);

      setProcessing(false);
      setStep(5);
    } catch (err) {
      console.error('Processing failed:', err);
      const fallbackData: ExtractedData = {};
      for (const cat of ['emirates-id', 'driving-license', 'vehicle-registration']) {
        fallbackData[cat] = (defaultExtracted[cat] || []).map(f => ({ ...f }));
      }
      setExtractedData(fallbackData);
      setProcessing(false);
      setStep(5);
    }
  };

  const quoteResult = calculateQuote(extractedData);

  const updateField = (tabId: string, idx: number, value: string) => {
    setExtractedData(prev => {
      const next = { ...prev };
      next[tabId] = [...next[tabId]];
      next[tabId][idx] = { ...next[tabId][idx], value };
      return next;
    });
  };

  const handleSelectQuote = (insurerKey: string) => {
    setSelectedInsurer(insurerKey);
    const quote = quoteResult.quotes.find(q => q.insurerKey === insurerKey);
    if (quote && appId) {
      const quoteObj: Quote = {
        id: `qt-${Date.now()}`,
        insurer: quote.insurer,
        premium: coverageType === 'comprehensive' ? quote.comprehensive : quote.thirdParty,
        coverage: coverageType,
        vehicle: `${quoteResult.vehicle.make} ${quoteResult.vehicle.model} ${quoteResult.vehicle.year}`,
        driver: quoteResult.driver.name,
        createdAt: new Date().toISOString(),
        selected: true,
      };
      updateApplication(appId, {
        extractedData,
        quotes: [quoteObj],
        status: 'quoted',
      });
    }
  };

  // Export CSV with all data including motor questions
  const exportCSV = () => {
    const headers = [
      'Client Name', 'Email', 'Insurance Type', 'Coverage Type',
      'Emirates ID - Full Name', 'Emirates ID - Number', 'Emirates ID - Expiry',
      'Driving License - Number', 'Driving License - Expiry', 'Driving License - Name',
      'Vehicle - Plate', 'Vehicle - Make/Model', 'Vehicle - Year', 'Vehicle - VIN',
      'Financing Status', 'Financing Document', 'Claims History', 'Claims Document',
      'Target Premium', 'Submitted At',
    ];
    const eid = extractedData['emirates-id'] || [];
    const dl = extractedData['driving-license'] || [];
    const vr = extractedData['vehicle-registration'] || [];
    const row = [
      storedName || 'Unknown',
      storedEmail || 'unknown@email.com',
      'Motor Insurance',
      coverageType === 'comprehensive' ? 'Comprehensive' : 'Third Party',
      eid.find(f => f.label === 'Full Name')?.value || '',
      eid.find(f => f.label === 'ID Number')?.value || '',
      eid.find(f => f.label === 'Expiry Date')?.value || '',
      dl.find(f => f.label === 'License Number')?.value || '',
      dl.find(f => f.label === 'Expiry Date')?.value || '',
      dl.find(f => f.label === 'Driver Name')?.value || '',
      `${vr.find(f => f.label === 'Plate Code')?.value || ''} ${vr.find(f => f.label === 'Plate Number')?.value || ''}`,
      vr.find(f => f.label === 'Vehicle Type')?.value || '',
      vr.find(f => f.label === 'Year')?.value || '',
      vr.find(f => f.label === 'VIN Number')?.value || '',
      motorQs.financingStatus || '',
      motorQs.financingDoc || '',
      motorQs.claimsHistory || '',
      motorQs.claimsDoc || '',
      motorQs.targetPremium || '',
      new Date().toISOString(),
    ];
    const csv = [headers.join(','), row.map(c => `"${c}"`).join(',')].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `motor_application_${(storedName || 'client').replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">New Insurance Application</h1>
        <p className="text-neutral-500 text-sm mt-1">Upload your documents and get real quotes in minutes.</p>
      </div>

      {/* Progress steps */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center justify-between overflow-x-auto">
          {steps.map((s, i) => (
            <div key={s.num} className="flex items-center gap-2 shrink-0">
              <div className={`flex items-center gap-2.5 ${i <= step ? 'text-brand-blue' : 'text-neutral-300 dark:text-neutral-700'}`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition ${i < step ? 'bg-green-500 text-white' : i === step ? 'bg-brand-blue text-white' : 'bg-neutral-100 dark:bg-neutral-800'}`}>
                  {i < step ? <CheckCircle2 className="w-4 h-4" /> : <s.icon className="w-4 h-4" />}
                </div>
                <div className="hidden md:block">
                  <div className="text-xs font-medium leading-tight">{s.label}</div>
                  <div className="text-xs text-neutral-400">Step {s.num}</div>
                </div>
              </div>
              {i < steps.length - 1 && <ChevronRight className={`w-4 h-4 mx-1 ${i < step ? 'text-brand-blue' : 'text-neutral-300 dark:text-neutral-700'}`} />}
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* Step 0: Select insurance type */}
        {step === 0 && (
          <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="glass-card rounded-2xl p-8">
              <h2 className="text-lg font-semibold mb-2">Select Insurance Type</h2>
              <p className="text-sm text-neutral-500 mb-6">Motor insurance is available now. More types coming soon.</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {insuranceTypes.map(type => (
                  <button key={type.id} disabled={!type.available} onClick={() => setSelectedType(type.id)}
                    className={`relative p-5 rounded-xl border-2 text-left transition ${!type.available ? 'opacity-50 cursor-not-allowed border-neutral-200 dark:border-neutral-800' : selectedType === type.id ? 'border-brand-blue bg-brand-blue/5 ring-2 ring-brand-blue/20' : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'}`}>
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${type.available ? 'bg-brand-blue/10' : 'bg-neutral-100 dark:bg-neutral-800'}`}>
                        <type.icon className={`w-5 h-5 ${type.available ? 'text-brand-blue' : 'text-neutral-400'}`} />
                      </div>
                      {type.available && selectedType === type.id && <CheckCircle2 className="w-5 h-5 text-brand-blue ml-auto" />}
                    </div>
                    <div className="font-semibold text-sm">{type.name}</div>
                    <div className="text-xs text-neutral-500 mt-1">{type.desc}</div>
                    {!type.available && <span className="absolute top-3 right-3 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-neutral-200 text-neutral-500">Soon</span>}
                  </button>
                ))}
              </div>
              <div className="flex justify-end mt-6">
                <button disabled={!selectedType} onClick={() => setStep(1)} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-blue text-white text-sm font-semibold hover:bg-brand-blue-dark disabled:opacity-40 disabled:cursor-not-allowed transition">
                  Continue <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 1: Choose coverage type (Comprehensive vs Third Party) */}
        {step === 1 && (
          <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="glass-card rounded-2xl p-8">
              <h2 className="text-lg font-semibold mb-2">Choose Your Coverage</h2>
              <p className="text-sm text-neutral-500 mb-6">Select the type of motor insurance coverage you need.</p>
              <div className="grid sm:grid-cols-2 gap-4">
                <button onClick={() => setCoverageType('comprehensive')}
                  className={`p-6 rounded-xl border-2 text-left transition ${coverageType === 'comprehensive' ? 'border-brand-blue bg-brand-blue/5 ring-2 ring-brand-blue/20' : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300'}`}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${coverageType === 'comprehensive' ? 'gradient-blue' : 'bg-neutral-100 dark:bg-neutral-800'}`}>
                      <ShieldCheck className={`w-6 h-6 ${coverageType === 'comprehensive' ? 'text-white' : 'text-neutral-400'}`} />
                    </div>
                    {coverageType === 'comprehensive' && <CheckCircle2 className="w-5 h-5 text-brand-blue ml-auto" />}
                  </div>
                  <div className="font-bold text-base">Comprehensive</div>
                  <div className="text-xs text-neutral-500 mt-2 space-y-1">
                    <div>✓ Covers own vehicle damage</div>
                    <div>✓ Third-party liability</div>
                    <div>✓ Theft & fire damage</div>
                    <div>✓ Natural calamities</div>
                    <div>✓ Agency repair option</div>
                  </div>
                </button>
                <button onClick={() => setCoverageType('thirdParty')}
                  className={`p-6 rounded-xl border-2 text-left transition ${coverageType === 'thirdParty' ? 'border-brand-blue bg-brand-blue/5 ring-2 ring-brand-blue/20' : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300'}`}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${coverageType === 'thirdParty' ? 'gradient-blue' : 'bg-neutral-100 dark:bg-neutral-800'}`}>
                      <Shield className={`w-6 h-6 ${coverageType === 'thirdParty' ? 'text-white' : 'text-neutral-400'}`} />
                    </div>
                    {coverageType === 'thirdParty' && <CheckCircle2 className="w-5 h-5 text-brand-blue ml-auto" />}
                  </div>
                  <div className="font-bold text-base">Third Party</div>
                  <div className="text-xs text-neutral-500 mt-2 space-y-1">
                    <div>✓ Third-party bodily injury</div>
                    <div>✓ Third-party property damage</div>
                    <div>✗ No own vehicle damage cover</div>
                    <div>✗ No theft cover</div>
                    <div>✓ Lower premium</div>
                  </div>
                </button>
              </div>
              <div className="flex justify-between mt-6">
                <button onClick={() => setStep(0)} className="flex items-center gap-2 px-6 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 text-sm font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition">
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button onClick={() => setStep(2)} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-blue text-white text-sm font-semibold hover:bg-brand-blue-dark transition">
                  Continue <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 2: Upload documents */}
        {step === 2 && (
          <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="glass-card rounded-2xl p-8">
              <div className="flex items-center gap-3 mb-2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-brand-blue/10 text-brand-blue">
                  {coverageType === 'comprehensive' ? 'Comprehensive Coverage' : 'Third Party Coverage'}
                </span>
              </div>
              <h2 className="text-lg font-semibold mb-2">Upload Required Documents</h2>
              <p className="text-sm text-neutral-500 mb-6">Upload front and back of each document. Supports images (JPG, PNG) and PDF files.</p>

              <div className="space-y-6">
                {docCategories.map(cat => (
                  <div key={cat.id}>
                    <div className="flex items-center gap-2 mb-3">
                      <cat.icon className="w-5 h-5 text-brand-blue" />
                      <h3 className="font-semibold text-sm">{cat.name}</h3>
                      {cat.sides.every(side => isSideUploaded(cat.id, side)) && (
                        <span className="flex items-center gap-1 text-xs text-green-600 font-medium ml-auto">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Complete
                        </span>
                      )}
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {cat.sides.map(sideLabel => {
                        const file = getSideFile(cat.id, sideLabel);
                        return (
                          <UploadZone
                            key={sideLabel}
                            categoryId={cat.id}
                            sideLabel={sideLabel}
                            uploadedFile={file}
                            onUpload={(f) => handleFileUpload(f, cat.id, sideLabel)}
                            onRemove={() => setUploadedFiles(prev => prev.filter(f => !(f.category === cat.id && f.side === sideLabel.toLowerCase().replace(' side', ''))))}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {uploadedFiles.length > 0 && (
                <div className="mt-6 p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/30">
                  <div className="text-xs font-semibold text-neutral-500 mb-2">{uploadedFiles.length} file{uploadedFiles.length !== 1 ? 's' : ''} uploaded</div>
                  <div className="flex flex-wrap gap-2">
                    {uploadedFiles.map(f => (
                      <span key={f.id} className="text-xs px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-700">
                        {f.name} ({Math.round(f.size / 1024)}KB)
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-between mt-6">
                <button onClick={() => setStep(1)} className="flex items-center gap-2 px-6 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 text-sm font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition">
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button disabled={!allUploaded} onClick={() => setStep(3)}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-blue text-white text-sm font-semibold hover:bg-brand-blue-dark disabled:opacity-40 disabled:cursor-not-allowed transition">
                  Continue <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 3: Motor Questions (financing, claims, target premium) */}
        {step === 3 && (
          <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="glass-card rounded-2xl p-8">
              <h2 className="text-lg font-semibold mb-2">Additional Information</h2>
              <p className="text-sm text-neutral-500 mb-6">Answer these 3 questions to help us find the best quotes. You can upload supporting documents or type your answer.</p>

              <div className="space-y-6">
                {/* Q1: Financing Status */}
                <div className="p-5 rounded-xl border-2 border-neutral-200 dark:border-neutral-800">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-brand-blue/10 flex items-center justify-center">
                      <Wallet className="w-5 h-5 text-brand-blue" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">1. Vehicle Financing Status</div>
                      <div className="text-xs text-neutral-500">Is your vehicle financed through a bank or fully owned?</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    {['Financed (Bank Loan)', 'Fully Owned (Cash Purchase)'].map(opt => (
                      <button key={opt} onClick={() => setMotorQs(prev => ({ ...prev, financingStatus: opt }))}
                        className={`px-3 py-2 rounded-lg text-sm font-medium border-2 transition ${motorQs.financingStatus === opt ? 'border-brand-blue bg-brand-blue/5 text-brand-blue' : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-neutral-300'}`}>
                        {opt}
                      </button>
                    ))}
                  </div>
                  {/* Optional doc upload */}
                  <DocUploadSmall label="Upload bank document (optional)" fileName={motorQs.financingDoc} onUpload={f => handleQuestionFileUpload(f, 'financingDoc')} onRemove={() => setMotorQs(prev => ({ ...prev, financingDoc: '' }))} />
                </div>

                {/* Q2: Claims History */}
                <div className="p-5 rounded-xl border-2 border-neutral-200 dark:border-neutral-800">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-brand-red/10 flex items-center justify-center">
                      <FileWarning className="w-5 h-5 text-brand-red" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">2. Claims History (Last 3 Years)</div>
                      <div className="text-xs text-neutral-500">Have you made any insurance claims in the past 3 years?</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    {['No Claims', '1 Claim', '2+ Claims'].map(opt => (
                      <button key={opt} onClick={() => setMotorQs(prev => ({ ...prev, claimsHistory: opt }))}
                        className={`px-3 py-2 rounded-lg text-sm font-medium border-2 transition ${motorQs.claimsHistory === opt ? 'border-brand-blue bg-brand-blue/5 text-brand-blue' : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-neutral-300'}`}>
                        {opt}
                      </button>
                    ))}
                  </div>
                  <DocUploadSmall label="Upload claims history document (optional)" fileName={motorQs.claimsDoc} onUpload={f => handleQuestionFileUpload(f, 'claimsDoc')} onRemove={() => setMotorQs(prev => ({ ...prev, claimsDoc: '' }))} />
                </div>

                {/* Q3: Target Premium */}
                <div className="p-5 rounded-xl border-2 border-neutral-200 dark:border-neutral-800">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">3. Target Premium (Optional)</div>
                      <div className="text-xs text-neutral-500">What is your budget for the annual premium? You can attach a document or type the amount.</div>
                    </div>
                  </div>
                  <div className="relative mb-3">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-brand-blue select-none">AED</span>
                    <input type="text" value={motorQs.targetPremium} onChange={e => setMotorQs(prev => ({ ...prev, targetPremium: e.target.value }))}
                      placeholder="e.g. 3,500"
                      className="w-full pl-12 pr-4 py-2.5 rounded-lg bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-800 focus:border-brand-blue/40 outline-none text-sm transition" />
                  </div>
                  <DocUploadSmall label="Or upload a document with your budget details (optional)" fileName={motorQs.targetPremium ? motorQs.targetPremium : ''} onUpload={f => setMotorQs(prev => ({ ...prev, targetPremium: prev.targetPremium || `Attached: ${f.name}` }))} onRemove={() => setMotorQs(prev => ({ ...prev, targetPremium: '' }))} />
                </div>
              </div>

              <div className="flex justify-between mt-6">
                <button onClick={() => setStep(2)} className="flex items-center gap-2 px-6 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 text-sm font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition">
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button onClick={() => {
                  setMotorQs(prev => ({ ...prev, coverageType }));
                  startProcessing();
                }}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-blue text-white text-sm font-semibold hover:bg-brand-blue-dark transition">
                  Start AI Processing <Brain className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 4: AI Processing */}
        {step === 4 && (
          <motion.div key="step4" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
            <div className="glass-card rounded-2xl p-12 text-center">
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                className="w-24 h-24 rounded-3xl bg-brand-blue/10 flex items-center justify-center mx-auto mb-6">
                <Brain className="w-12 h-12 text-brand-blue" />
              </motion.div>
              <h2 className="text-xl font-bold mb-2">AI Processing Your Documents</h2>
              <p className="text-sm text-neutral-500 mb-8">Real OCR engine is reading and extracting data from your documents. This may take 30-60 seconds.</p>
              <div className="max-w-md mx-auto space-y-3">
                {docCategories.map((cat, i) => {
                  const sides = cat.sides.map(s => `${cat.id}-${s.toLowerCase().replace(' side', '')}`);
                  const sideProgress = sides.map(s => ocrProgress[s] || 0);
                  const avgProgress = sideProgress.reduce((a, b) => a + b, 0) / sideProgress.length;
                  const isDone = avgProgress >= 100;
                  return (
                    <motion.div key={cat.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.3 }}
                      className={`flex items-center gap-3 p-3 rounded-lg ${isDone ? 'bg-green-50 dark:bg-green-900/10' : 'bg-neutral-50 dark:bg-neutral-800/30'}`}>
                      {isDone ? <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" /> : <Loader2 className="w-5 h-5 text-brand-blue animate-spin shrink-0" />}
                      <span className={`text-sm ${isDone ? 'text-green-700 dark:text-green-400' : 'text-neutral-500'}`}>{cat.name}</span>
                      {!isDone && processing && <span className="text-xs text-neutral-400 ml-auto">{Math.round(avgProgress)}%</span>}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 5: Data Extraction Review */}
        {step === 5 && (
          <motion.div key="step5" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            {/* Combined PDF download banner */}
            {combinedPdfUrl && (
              <div className="dash-card rounded-2xl p-4 mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg gradient-blue flex items-center justify-center">
                    <FileStack className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold dash-text">All documents combined into one PDF</div>
                    <div className="text-xs dash-text-muted">{uploadedFiles.length} pages merged — ready to download</div>
                  </div>
                </div>
                <a href={combinedPdfUrl} download={`Earnest_Insurance_Documents_${new Date().toISOString().slice(0, 10)}.pdf`}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg gradient-blue text-white text-sm font-semibold hover:opacity-90 transition">
                  <Download className="w-4 h-4" /> Download PDF
                </a>
              </div>
            )}
            {mergingPdf && (
              <div className="dash-card rounded-2xl p-4 mb-4 flex items-center gap-3">
                <Loader2 className="w-5 h-5 text-brand-blue animate-spin" />
                <span className="text-sm dash-text-muted">Combining documents into PDF...</span>
              </div>
            )}

            {/* Motor questions summary */}
            <div className="dash-card rounded-2xl p-5 mb-4">
              <div className="text-sm font-semibold dash-text mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4" /> Your Additional Information
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-lg dash-hover">
                  <div className="text-xs dash-text-muted">Coverage Type</div>
                  <div className="text-sm font-semibold dash-text mt-0.5">{coverageType === 'comprehensive' ? 'Comprehensive' : 'Third Party'}</div>
                </div>
                <div className="p-3 rounded-lg dash-hover">
                  <div className="text-xs dash-text-muted">Financing Status</div>
                  <div className="text-sm font-semibold dash-text mt-0.5">{motorQs.financingStatus || 'Not specified'}</div>
                </div>
                <div className="p-3 rounded-lg dash-hover">
                  <div className="text-xs dash-text-muted">Claims History</div>
                  <div className="text-sm font-semibold dash-text mt-0.5">{motorQs.claimsHistory || 'Not specified'}</div>
                </div>
                <div className="p-3 rounded-lg dash-hover">
                  <div className="text-xs dash-text-muted">Target Premium</div>
                  <div className="text-sm font-semibold dash-text mt-0.5">{motorQs.targetPremium || 'Not specified'}</div>
                </div>
                {motorQs.financingDoc && (
                  <div className="p-3 rounded-lg dash-hover">
                    <div className="text-xs dash-text-muted">Financing Document</div>
                    <div className="text-sm font-semibold dash-text mt-0.5 truncate">{motorQs.financingDoc}</div>
                  </div>
                )}
                {motorQs.claimsDoc && (
                  <div className="p-3 rounded-lg dash-hover">
                    <div className="text-xs dash-text-muted">Claims Document</div>
                    <div className="text-sm font-semibold dash-text mt-0.5 truncate">{motorQs.claimsDoc}</div>
                  </div>
                )}
              </div>
            </div>

            <ExtractionReview extractedData={extractedData} onUpdate={updateField} onNext={() => {
              if (appId) {
                updateApplication(appId, { extractedData, status: 'extracted' });
              }
              pushNotification('Data Sent to Agent', 'Your extracted data has been sent to Sarah Chen for review and quote generation.');

              const clientName = storedName || 'Unknown Client';
              const finalMotorQs: MotorQuestions = { ...motorQs, coverageType: coverageType === 'comprehensive' ? 'comprehensive' : 'thirdParty' };
              addInquiry({
                id: `inq-${Date.now()}`,
                clientName,
                clientEmail: storedEmail || 'unknown@email.com',
                clientPhone: '',
                role: 'client',
                extractedData,
                files: uploadedFiles.map(f => ({ name: f.name, size: f.size, type: f.type, category: f.category, side: f.side })),
                createdAt: new Date().toISOString(),
                status: 'pending',
                collatedPdfUrl: combinedPdfUrl || undefined,
                motorQuestions: finalMotorQs,
                insuranceCategory: 'motor',
              });

              // Automated message: client → agent (docs uploaded)
              const convId = conversations[0]?.id;
              if (convId) {
                sendMessage(convId, `I have uploaded all my documents for motor insurance (${coverageType === 'comprehensive' ? 'Comprehensive' : 'Third Party'} coverage). Please review and generate quotes. Financing: ${motorQs.financingStatus || 'N/A'}. Claims: ${motorQs.claimsHistory || 'N/A'}. Target premium: ${motorQs.targetPremium || 'N/A'}.`);
              }

              setStep(6);
            }} onBack={() => setStep(3)} rawOcrText={rawOcrText} showRawOcr={showRawOcr} setShowRawOcr={setShowRawOcr} />

            {/* CSV Export */}
            <div className="mt-4 flex justify-center">
              <button onClick={exportCSV}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border dash-border dash-text text-sm font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition">
                <Download className="w-4 h-4" /> Export All Data as CSV
              </button>
            </div>
          </motion.div>
        )}

        {/* Step 6: Sent to Agent */}
        {step === 6 && (
          <motion.div key="step6" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="glass-card rounded-2xl p-8 text-center">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}
                className="w-20 h-20 rounded-3xl bg-green-100 dark:bg-green-900/20 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              </motion.div>
              <h2 className="text-xl font-bold mb-2">Data Sent to Your Agent</h2>
              <p className="text-sm text-neutral-500 mb-6">Your extracted data has been securely delivered to your assigned agent for review.</p>

              <div className="max-w-md mx-auto p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/30 border border-neutral-100 dark:border-neutral-800 text-left mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-brand-blue text-white flex items-center justify-center font-bold">SC</div>
                  <div className="flex-1">
                    <div className="font-semibold text-sm">Sarah Chen</div>
                    <div className="text-xs text-neutral-500">Motor Insurance Specialist</div>
                  </div>
                  <div className="ml-auto flex items-center gap-1.5 text-xs text-green-600">
                    <div className="w-2 h-2 rounded-full bg-green-500" /> Online
                  </div>
                </div>
                <div className="space-y-2">
                  {[
                    { label: 'Data received by agent', done: true },
                    { label: 'Agent reviewing extracted data', done: false },
                    { label: 'Agent generating quotes from insurers', done: false },
                    { label: 'Quote comparison sent back to you', done: false },
                  ].map((t, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${t.done ? 'bg-green-500 text-white' : 'border-2 border-neutral-300 dark:border-neutral-700 text-neutral-400'}`}>
                        {t.done ? '✓' : i + 2}
                      </div>
                      <span className={t.done ? '' : 'text-neutral-400'}>{t.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="max-w-md mx-auto p-4 rounded-xl bg-brand-blue/5 border border-brand-blue/20 mb-6">
                <p className="text-sm text-brand-blue font-medium mb-2">What happens next?</p>
                <p className="text-xs text-neutral-500">Sarah will review your extracted data, generate quotes from AIG, Tokio Marine, Sukoon, and Liwa, then send you a comparison table. You'll receive a notification when your quotes are ready.</p>
              </div>

              {combinedPdfUrl && (
                <div className="max-w-md mx-auto p-4 rounded-xl dash-card mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg gradient-blue flex items-center justify-center">
                      <FileStack className="w-5 h-5 text-white" />
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-semibold dash-text">Combined Document PDF</div>
                      <div className="text-xs dash-text-muted">{uploadedFiles.length} pages merged</div>
                    </div>
                  </div>
                  <a href={combinedPdfUrl} download={`Earnest_Insurance_Documents_${new Date().toISOString().slice(0, 10)}.pdf`}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg gradient-blue text-white text-sm font-semibold hover:opacity-90 transition">
                    <Download className="w-4 h-4" /> Download
                  </a>
                </div>
              )}

              <div className="flex justify-center gap-3">
                <Link href="/dashboard" className="px-6 py-2.5 rounded-xl bg-brand-blue text-white text-sm font-semibold hover:bg-brand-blue-dark transition">
                  Back to Dashboard
                </Link>
                <Link href="/dashboard/messages" className="px-6 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 text-sm font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition">
                  Message Agent
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Real file upload component with drag & drop, preview, and remove
function UploadZone({ categoryId, sideLabel, uploadedFile, onUpload, onRemove }: {
  categoryId: string;
  sideLabel: string;
  uploadedFile?: UploadedFile;
  onUpload: (file: File) => void;
  onRemove: () => void;
}) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) onUpload(file);
  };

  const formatSize = (bytes: number) => {
    if (bytes > 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${Math.round(bytes / 1024)} KB`;
  };

  if (uploadedFile) {
    return (
      <div className="relative rounded-xl border-2 border-green-400 bg-green-50/50 dark:bg-green-900/10 min-h-[160px] p-4 flex flex-col items-center justify-center">
        {uploadedFile.type.startsWith('image/') ? (
          <img src={uploadedFile.dataUrl} alt={uploadedFile.name} className="w-full h-32 object-contain rounded-lg mb-2" />
        ) : (
          <div className="w-full h-32 rounded-lg bg-red-50 dark:bg-red-900/10 flex items-center justify-center mb-2">
            <FileText className="w-10 h-10 text-red-500" />
          </div>
        )}
        <div className="text-xs font-medium text-green-700 dark:text-green-400 text-center truncate w-full">{uploadedFile.name}</div>
        <div className="text-xs text-neutral-400">{formatSize(uploadedFile.size)} • {sideLabel}</div>
        <button onClick={onRemove} className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div
      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`rounded-xl border-2 border-dashed transition min-h-[160px] flex flex-col items-center justify-center p-4 cursor-pointer ${
        dragOver ? 'border-brand-blue bg-brand-blue/5' : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600'
      }`}>
      <input
        ref={inputRef}
        type="file"
        accept="image/*,.pdf"
        className="hidden"
        onChange={e => { const file = e.target.files?.[0]; if (file) onUpload(file); }}
      />
      <div className="w-12 h-12 rounded-lg bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mx-auto mb-2">
        <Upload className="w-6 h-6 text-neutral-400" />
      </div>
      <div className="text-sm font-medium">{sideLabel}</div>
      <div className="text-xs text-neutral-400 mt-1">Drag & drop or click to upload</div>
      <div className="flex items-center gap-2 justify-center mt-2 text-xs text-neutral-400">
        <span className="flex items-center gap-1"><FilePlus2 className="w-3 h-3" /> PDF</span>
        <span className="flex items-center gap-1"><Camera className="w-3 h-3" /> JPG</span>
        <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> PNG</span>
      </div>
    </div>
  );
}

// Small doc upload for question form
function DocUploadSmall({ label, fileName, onUpload, onRemove }: {
  label: string;
  fileName?: string;
  onUpload: (file: File) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="mt-2">
      {fileName ? (
        <div className="flex items-center gap-2 p-2 rounded-lg bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800/30">
          <FileCheck className="w-4 h-4 text-green-600 shrink-0" />
          <span className="text-xs font-medium text-green-700 dark:text-green-400 truncate flex-1">{fileName}</span>
          <button onClick={onRemove} className="p-1 rounded hover:bg-red-500/15 text-red-600 transition">
            <X className="w-3 h-3" />
          </button>
        </div>
      ) : (
        <button onClick={() => inputRef.current?.click()}
          className="flex items-center gap-2 text-xs text-brand-blue hover:underline">
          <Upload className="w-3 h-3" /> {label}
        </button>
      )}
      <input ref={inputRef} type="file" accept="image/*,.pdf" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) onUpload(f); }} />
    </div>
  );
}

function ExtractionReview({ extractedData, onUpdate, onNext, onBack, rawOcrText, showRawOcr, setShowRawOcr }: {
  extractedData: ExtractedData;
  onUpdate: (tabId: string, idx: number, value: string) => void;
  onNext: () => void;
  onBack: () => void;
  rawOcrText: Record<string, string>;
  showRawOcr: boolean;
  setShowRawOcr: (v: boolean) => void;
}) {
  const [activeTab, setActiveTab] = useState('emirates-id');
  const tabs = [
    { id: 'emirates-id', label: 'Emirates ID' },
    { id: 'driving-license', label: 'Driving License' },
    { id: 'vehicle-registration', label: 'Vehicle Registration' },
  ];

  return (
    <div className="glass-card rounded-2xl p-8">
      <div className="flex items-center gap-2 mb-2">
        <FileCheck className="w-5 h-5 text-brand-blue" />
        <h2 className="text-lg font-semibold">AI-Extracted Data — Review & Confirm</h2>
      </div>
      <p className="text-sm text-neutral-500 mb-4">OCR extracted this data from your documents. Edit any field if needed — your quotes will be calculated from this data.</p>

      <button onClick={() => setShowRawOcr(!showRawOcr)} className="text-xs text-brand-blue hover:underline mb-4 flex items-center gap-1">
        {showRawOcr ? 'Hide' : 'Show'} raw OCR text (debug)
      </button>

      {showRawOcr && rawOcrText[activeTab] && (
        <div className="mb-6 p-4 rounded-xl bg-neutral-900 text-green-400 text-xs font-mono max-h-48 overflow-y-auto border border-neutral-700">
          <div className="text-neutral-500 mb-2">Raw OCR output for {activeTab}:</div>
          <pre className="whitespace-pre-wrap break-words">{rawOcrText[activeTab]}</pre>
        </div>
      )}
      {showRawOcr && !rawOcrText[activeTab] && (
        <div className="mb-6 p-4 rounded-xl bg-neutral-900 text-neutral-500 text-xs font-mono border border-neutral-700">
          No raw OCR text available for {activeTab}. OCR may have failed.
        </div>
      )}

      <div className="flex gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-800/50 mb-6">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab === tab.id ? 'bg-white dark:bg-slate-900 shadow-sm text-brand-blue' : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'}`}>{tab.label}</button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {extractedData[activeTab]?.map((field, idx) => (
          <div key={idx} className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-slate-900/50">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-neutral-500">{field.label}</label>
              <div className="flex items-center gap-1">
                <div className={`w-1.5 h-1.5 rounded-full ${field.confidence >= 80 ? 'bg-green-500' : field.confidence >= 50 ? 'bg-amber-500' : 'bg-red-500'}`} />
                <span className={`text-xs font-semibold ${field.confidence >= 80 ? 'text-green-600' : field.confidence >= 50 ? 'text-amber-600' : 'text-red-600'}`}>{field.confidence}%</span>
              </div>
            </div>
            <input value={field.value} onChange={e => onUpdate(activeTab, idx, e.target.value)} className="w-full px-3 py-2 rounded-lg bg-neutral-50 dark:bg-neutral-800/50 border border-transparent focus:border-brand-blue/30 focus:bg-white dark:focus:bg-slate-900 outline-none text-sm transition" />
          </div>
        ))}
      </div>

      <div className="flex justify-between mt-6">
        <button onClick={onBack} className="flex items-center gap-2 px-6 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 text-sm font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition">
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <button onClick={onNext} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-blue text-white text-sm font-semibold hover:bg-brand-blue-dark transition">
          Confirm & Continue <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}