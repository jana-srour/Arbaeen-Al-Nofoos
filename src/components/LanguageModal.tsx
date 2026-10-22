import React from 'react';
import { useApp } from '../context/AppContext';
import { Language } from '../types';
import { LANGUAGE_METADATA } from '../i18n/translations';
import { X, Check, Globe } from 'lucide-react';

interface LanguageModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LanguageModal: React.FC<LanguageModalProps> = ({ isOpen, onClose }) => {
  const { language, setLanguage, translate, direction } = useApp();

  if (!isOpen) return null;

  const languagesList: Language[] = ['ar', 'fa', 'ur', 'en', 'fr', 'tr', 'id'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity" 
      />

      {/* Modal Dialog */}
      <div 
        dir={direction}
        className="relative w-full max-w-lg rounded-3xl border border-white/[0.1] bg-[#161B22] p-6 shadow-2xl shadow-emerald-950/40 text-slate-100"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-cairo text-lg font-bold text-white">
                {translate('settings.language')}
              </h2>
              <p className="text-xs text-slate-400 font-cairo">
                {language === 'ar' ? 'اختر لغة التطبيق وتنسيق الاتجاه' : 'Choose your preferred language'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-white/[0.06] hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Language Options Grid */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
          {languagesList.map((langKey) => {
            const meta = LANGUAGE_METADATA[langKey];
            if (!meta) return null;
            const isSelected = language === langKey;
            const isRtl = meta.dir === 'rtl';

            return (
              <button
                key={langKey}
                onClick={() => {
                  setLanguage(langKey);
                  onClose();
                }}
                className={`relative flex items-center justify-between p-4 rounded-2xl border transition-all text-left rtl:text-right ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-500/15 shadow-lg shadow-emerald-950/30'
                    : 'border-white/[0.06] bg-white/[0.02] hover:border-emerald-500/30 hover:bg-white/[0.05]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{meta.flag}</span>
                  <div>
                    <div className="font-semibold text-white flex items-center gap-2">
                      <span className={isRtl ? 'font-arabic text-base' : 'text-sm font-cairo'}>
                        {meta.nativeName}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                      <span>{meta.name}</span>
                      <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 rounded bg-white/[0.06] text-slate-400">
                        {meta.dir.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>

                {isSelected && (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-black">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Directionality Info */}
        <div className="mt-5 pt-4 border-t border-white/[0.06] text-[11px] text-slate-400 flex items-center justify-between font-cairo">
          <span>{language === 'ar' ? 'يدعم التطبيق توجيه الواجهة بالكامل من اليمين لليسار (RTL).' : 'Supports full dynamic RTL/LTR layouts.'}</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-white text-xs font-semibold"
          >
            {translate('common.close')}
          </button>
        </div>
      </div>
    </div>
  );
};
