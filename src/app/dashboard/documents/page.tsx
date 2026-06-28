'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Image as ImageIcon, Download, FolderOpen, X, Trash2 } from 'lucide-react';
import { useApp } from '@/lib/store';
import { useState } from 'react';

export default function DocumentsPage() {
  const { applications, updateApplication } = useApp();
  const [previewFile, setPreviewFile] = useState<{ dataUrl: string; name: string; type: string } | null>(null);

  const allFiles = applications.flatMap(a => a.files.map(f => ({ ...f, appName: a.insuranceType, appId: a.id })));

  const formatSize = (bytes: number) => {
    if (bytes > 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${Math.round(bytes / 1024)} KB`;
  };

  const deleteFile = (fileId: string, appId: string) => {
    const app = applications.find(a => a.id === appId);
    if (!app) return;
    updateApplication(appId, { files: app.files.filter(f => f.id !== fileId) });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight dash-text">Documents</h1>
        <p className="dash-text-muted text-sm mt-1">All your uploaded documents across applications. Click the × to remove a document.</p>
      </div>

      {allFiles.length === 0 ? (
        <div className="dash-card rounded-2xl p-12 text-center">
          <div className="w-16 h-16 rounded-2xl dash-hover flex items-center justify-center mx-auto mb-4">
            <FolderOpen className="w-8 h-8 dash-text-muted" />
          </div>
          <h3 className="font-semibold dash-text mb-1">No documents yet</h3>
          <p className="text-sm dash-text-muted">Upload documents through a new insurance application.</p>
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Documents', value: String(allFiles.length), icon: FolderOpen },
              { label: 'Images', value: String(allFiles.filter(f => f.type.startsWith('image/')).length), icon: ImageIcon },
              { label: 'PDFs', value: String(allFiles.filter(f => f.type.includes('pdf')).length), icon: FileText },
              { label: 'Applications', value: String(applications.length), icon: FolderOpen },
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="dash-card rounded-2xl p-5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg gradient-blue flex items-center justify-center">
                    <s.icon className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold dash-text">{s.value}</div>
                    <div className="text-xs dash-text-muted">{s.label}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Document grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {allFiles.map((file, i) => (
              <motion.div key={file.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="dash-card rounded-2xl overflow-hidden hover:border-brand-blue/30 transition group relative">
                {/* Delete button */}
                <button
                  onClick={() => deleteFile(file.id, file.appId)}
                  className="absolute top-2 right-2 z-10 w-7 h-7 rounded-lg bg-brand-red/80 text-white flex items-center justify-center hover:bg-brand-red transition opacity-0 group-hover:opacity-100"
                  title="Delete document"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <div className="aspect-square dash-hover flex items-center justify-center cursor-pointer"
                  onClick={() => setPreviewFile({ dataUrl: file.dataUrl, name: file.name, type: file.type })}>
                  {file.type.startsWith('image/') ? (
                    <img src={file.dataUrl} alt={file.name} className="w-full h-full object-cover" />
                  ) : (
                    <FileText className="w-12 h-12 text-brand-red" />
                  )}
                </div>
                <div className="p-3">
                  <div className="text-xs font-semibold truncate dash-text">{file.name}</div>
                  <div className="text-xs dash-text-muted mt-0.5">{formatSize(file.size)} • {file.category}</div>
                  <div className="text-xs dash-text-muted capitalize">{file.side}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}

      {/* Preview modal */}
      {previewFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-8" onClick={() => setPreviewFile(null)}>
          <button className="absolute top-4 right-4 p-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition">
            <X className="w-5 h-5" />
          </button>
          <div className="max-w-3xl max-h-full" onClick={e => e.stopPropagation()}>
            {previewFile.type.startsWith('image/') ? (
              <img src={previewFile.dataUrl} alt={previewFile.name} className="max-w-full max-h-[80vh] rounded-xl" />
            ) : (
              <div className="bg-white rounded-xl p-12 text-center">
                <FileText className="w-16 h-16 text-red-500 mx-auto mb-4" />
                <div className="font-semibold">{previewFile.name}</div>
                <p className="text-sm text-neutral-500 mt-2">PDF preview not available in demo</p>
              </div>
            )}
            <div className="text-white text-sm mt-3 text-center">{previewFile.name}</div>
          </div>
        </div>
      )}
    </div>
  );
}