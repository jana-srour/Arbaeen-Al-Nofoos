import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PillarType } from '../types';
import { REMEDY_OPTIONS } from '../data/challenges';
import { 
  Sun, 
  Compass, 
  Moon, 
  ShieldCheck, 
  X, 
  CheckCircle, 
  Sparkles, 
  HeartHandshake, 
  Feather
} from 'lucide-react';

interface PillarModalProps {
  pillar: PillarType | null;
  onClose: () => void;
  onOpenMuhasabaWizard: (dayNumber?: number, programId?: string) => void;
  targetDayNumber?: number;
  targetProgramId?: string;
}

export const PillarModal: React.FC<PillarModalProps> = ({
  pillar,
  onClose,
  onOpenMuhasabaWizard,
  targetDayNumber,
  targetProgramId,
}) => {
  const { 
    translate, 
    language, 
    direction, 
    activeChallenge, 
    todayLog, 
    sealMusharata, 
    recordMuraqabaCheckIn,
    applyMercyRemedy,
    program,
    activePrograms,
    activeProgramId
  } = useApp();

  const targetDay = targetDayNumber || program.currentDay;
  const targetProgram = activePrograms.find(p => p.id === (targetProgramId || activeProgramId)) || program;
  const dayLog = targetProgram.logs[targetDay] || todayLog;

  const [customAffirmation, setCustomAffirmation] = useState(
    dayLog.intentionAffirmation || activeChallenge.focusPillars.defaultMusharataPrompt
  );
  const [muraqabaNote, setMuraqabaNote] = useState('');
  const [selectedRemedyId, setSelectedRemedyId] = useState(dayLog.remedyId || 'istighfar_100');

  // Update local state when target day/pillar changes
  React.useEffect(() => {
    setCustomAffirmation(dayLog.intentionAffirmation || activeChallenge.focusPillars.defaultMusharataPrompt);
    setSelectedRemedyId(dayLog.remedyId || 'istighfar_100');
    setMuraqabaNote('');
  }, [dayLog.intentionAffirmation, dayLog.remedyId, targetDay, activeChallenge.focusPillars.defaultMusharataPrompt]);

  if (!pillar) return null;

  const handleSealMusharata = () => {
    sealMusharata(customAffirmation, targetDay, targetProgram.id);
    onClose();
  };

  const handleLogMuraqaba = () => {
    recordMuraqabaCheckIn(muraqabaNote.trim() || undefined, undefined, targetDay, targetProgram.id);
    setMuraqabaNote('');
    onClose();
  };

  const handleCompleteRemedy = () => {
    applyMercyRemedy(targetDay, selectedRemedyId, undefined, targetProgram.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm" 
      />

      <div 
        dir={direction}
        className="relative w-full max-w-lg rounded-3xl border border-white/[0.12] bg-[#161B22] p-6 sm:p-7 shadow-2xl shadow-emerald-950/40 text-slate-100 font-cairo"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 rtl:right-auto rtl:left-4 rounded-xl p-2 text-slate-400 hover:bg-white/[0.06] hover:text-white transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* 1. MUSHARATA (Dawn Intention) */}
        {pillar === 'musharata' && (
          <div>
            <div className="flex items-center gap-3 border-b border-white/[0.08] pb-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <Sun className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-cairo text-lg font-bold text-white">
                  {translate('pillar.musharata.title')}
                </h3>
                <span className="text-xs text-amber-400 font-medium">
                  {translate('dash.musharata_badge')}
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              <p className="text-xs leading-relaxed text-slate-300">
                {translate('pillar.musharata.desc')}
              </p>

              {/* Sacred Covenant Box */}
              <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-amber-950/20 to-transparent p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-300 mb-1.5">
                  <Feather className="h-4 w-4" />
                  <span>عهد الصباح والمشارطة</span>
                </div>
                <p className="font-amiri text-sm leading-relaxed text-amber-100/90 italic">
                  «{translate('pillar.musharata.covenant_prompt')}»
                </p>
              </div>

              {/* Editable Intention */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {language === 'ar' ? 'شرطك على نفسك في مسار اليوم:' : 'Your specific condition for today\'s track:'}
                </label>
                <textarea
                  rows={3}
                  value={customAffirmation}
                  onChange={(e) => setCustomAffirmation(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-3 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="mt-5 flex gap-3">
                <button
                  onClick={handleSealMusharata}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 py-3 text-xs font-bold text-white shadow-lg shadow-amber-900/30 hover:brightness-110 transition-all"
                >
                  <CheckCircle className="h-4 w-4" />
                  <span>{translate('pillar.musharata.action')}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. MURAQABA (Daily Vigilance) */}
        {pillar === 'muraqaba' && (
          <div>
            <div className="flex items-center gap-3 border-b border-white/[0.08] pb-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                <Compass className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-cairo text-lg font-bold text-white">
                  {translate('pillar.muraqaba.title')}
                </h3>
                <span className="text-xs text-emerald-400 font-medium">
                  {translate('dash.muraqaba_badge')}
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              <p className="text-xs leading-relaxed text-slate-300">
                {translate('pillar.muraqaba.desc')}
              </p>

              {/* Checklist from current active challenge */}
              <div className="rounded-2xl border border-white/[0.06] bg-[#0D1117]/60 p-4 space-y-2">
                <h4 className="text-xs font-bold text-emerald-400">
                  {language === 'ar' ? 'نقاط التثبت للمسار الحالي:' : 'Active Track Vigilance Anchors:'}
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {activeChallenge.focusPillars.defaultMuraqabaChecklist.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Optional brief note */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {language === 'ar' ? 'خاطرة حضور أو ملاحظة يقظة (اختياري):' : 'Mindful reflection note (optional):'}
                </label>
                <input
                  type="text"
                  value={muraqabaNote}
                  onChange={(e) => setMuraqabaNote(e.target.value)}
                  placeholder={language === 'ar' ? 'تجنبت مجادلة، استحضرت مراقبة الله...' : 'Avoided an argument, remembered Allah\'s sight...'}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-2.5 text-center text-xs text-emerald-300">
                {translate('dash.check_ins_today', { count: todayLog.muraqabaCheckInsCount || 0 })}
              </div>

              <button
                onClick={handleLogMuraqaba}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 py-3 text-xs font-bold text-white shadow-lg shadow-emerald-900/30 hover:brightness-110 transition-all"
              >
                <HeartHandshake className="h-4 w-4" />
                <span>{translate('pillar.muraqaba.action')}</span>
              </button>
            </div>
          </div>
        )}

        {/* 3. MUHASABA (Nightly Review) */}
        {pillar === 'muhasaba' && (
          <div>
            <div className="flex items-center gap-3 border-b border-white/[0.08] pb-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
                <Moon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-cairo text-lg font-bold text-white">
                  {translate('pillar.muhasaba.title')}
                </h3>
                <span className="text-xs text-indigo-400 font-medium">
                  {translate('dash.muhasaba_badge')}
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              <p className="text-xs leading-relaxed text-slate-300">
                {translate('pillar.muhasaba.desc')}
              </p>

              <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-4 text-xs text-indigo-200">
                {language === 'ar'
                  ? 'حان وقت الخلوة والمصارحة مع النفس. تفضل ببدء المعالج الكامل للمحاسبة الليلية وتوثيق الكشكول.'
                  : 'It is time for evening solitude and honest accounting. Launch the interactive nightly Muhasaba wizard to record your day.'}
              </div>

              <button
                onClick={() => {
                  onClose();
                  onOpenMuhasabaWizard(targetDay, targetProgram.id);
                }}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 py-3 text-xs font-bold text-white shadow-lg shadow-indigo-900/30 hover:brightness-110 transition-all"
              >
                <Sparkles className="h-4 w-4" />
                <span>{translate('pillar.muhasaba.action')}</span>
              </button>
            </div>
          </div>
        )}

        {/* 4. MU'AQABA (Gentle Correction) */}
        {pillar === 'muaqaba' && (
          <div>
            <div className="flex items-center gap-3 border-b border-white/[0.08] pb-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-cairo text-lg font-bold text-white">
                  {translate('pillar.muaqaba.title')}
                </h3>
                <span className="text-xs text-amber-400 font-medium">
                  {translate('dash.muaqaba_badge')}
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              <p className="text-xs leading-relaxed text-slate-300">
                {translate('pillar.muaqaba.desc')}
              </p>

              {/* Remedy selector */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-amber-300">
                  {language === 'ar' ? 'اختر عملاً تداركياً صالحاً:' : 'Select a devotional remedy:'}
                </label>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {REMEDY_OPTIONS.map((remedy) => {
                    const isSelected = selectedRemedyId === remedy.id;
                    return (
                      <button
                        key={remedy.id}
                        onClick={() => setSelectedRemedyId(remedy.id)}
                        className={`w-full text-left rtl:text-right p-3 rounded-2xl border transition-all ${
                          isSelected
                            ? 'border-amber-500 bg-amber-500/15 text-white'
                            : 'border-white/[0.06] bg-[#0D1117] text-slate-300 hover:border-amber-500/30'
                        }`}
                      >
                        <div className="text-xs font-bold text-amber-300">
                          {translate(remedy.titleKey)}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {translate(remedy.descriptionKey)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={handleCompleteRemedy}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 py-3 text-xs font-bold text-white shadow-lg shadow-amber-900/30 hover:brightness-110 transition-all"
              >
                <CheckCircle className="h-4 w-4" />
                <span>{translate('pillar.muaqaba.action')}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
