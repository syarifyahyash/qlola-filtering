import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, History, Sparkles, Wrench } from 'lucide-react';
import { CHANGELOG_ENTRIES, LATEST_VERSION } from '../data/changelog';

const SECTION_STYLE = {
  added: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: <Sparkles className="w-3 h-3" />,
  },
  changed: {
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: <Wrench className="w-3 h-3" />,
  },
};

export default function ChangelogModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="changelog-modal-title"
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h2 id="changelog-modal-title" className="text-sm sm:text-base font-bold text-slate-900">
                Riwayat Update Aplikasi
              </h2>
              <p className="text-xs text-slate-500">
                Versi terbaru: <span className="font-semibold text-blue-600">v{LATEST_VERSION}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup riwayat update"
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 space-y-6">
          {CHANGELOG_ENTRIES.map((entry, idx) => (
            <div key={entry.version} className={idx > 0 ? 'pt-5 border-t border-slate-100' : ''}>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-600 text-white">
                  v{entry.version}
                </span>
                {idx === 0 && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-700">
                    Terbaru
                  </span>
                )}
                <span className="text-xs text-slate-400 font-mono">{entry.date}</span>
              </div>
              <h3 className="text-sm font-semibold text-slate-800 mb-3">{entry.title}</h3>

              <div className="space-y-3">
                {entry.sections.map((sec) => {
                  const style = SECTION_STYLE[sec.type] || SECTION_STYLE.changed;
                  return (
                    <div key={sec.label} className="space-y-1.5">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${style.badge}`}>
                        {style.icon}
                        {sec.label}
                      </span>
                      <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {sec.items.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
