import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { MoodType, SelectedRemedy, UserProgram } from '../types';
import { REMEDY_OPTIONS, PREBUILT_CHALLENGES } from '../data/challenges';
import confetti from 'canvas-confetti';
import { 
  Moon, 
  CheckCircle, 
  AlertCircle, 
  Sparkles, 
  BookOpen, 
  X, 
  ArrowRight, 
  ArrowLeft, 
  Heart, 
  Smile, 
  ShieldAlert,
  Flame,
  Check,
  Layers,
  Calendar,
  Clock
} from 'lucide-react';

interface MuhasabaWizardProps {
  isOpen: boolean;
  onClose: () => void;
  targetDayNumber?: number;
  targetProgramId?: string;
}

export const MuhasabaWizard: React.FC<MuhasabaWizardProps> = ({ 
  isOpen, 
  onClose,
  targetDayNumber,
  targetProgramId
}) => {
  const { 
    translate, 
    language, 
    direction, 
    activeChallenge, 
    todayLog, 
    submitMuhasaba,
    program,
    activePrograms,
    activeProgramId,
    sinsList,
    customChallenges
  } = useApp();

  const [selectedTrackId, setSelectedTrackId] = useState<string>(targetProgramId || activeProgramId);
  const targetProgram = activePrograms.find(p => p.id === selectedTrackId) || program;
  const [selectedDayNumber, setSelectedDayNumber] = useState<number>(targetDayNumber || targetProgram.currentDay);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [status, setStatus] = useState<'success' | 'slipped' | 'struggled'>('success');
  const [ratings, setRatings] = useState({
    intentionKept: todayLog.ratings?.intentionKept || 5,
    vigilanceMaintained: todayLog.ratings?.vigilanceMaintained || 4,
    innerPeace: todayLog.ratings?.innerPeace || 5,
  });
  const [slipDetails, setSlipDetails] = useState(todayLog.slipDetails || '');
  
  const [selectedRemediesList, setSelectedRemediesList] = useState<SelectedRemedy[]>(() => {
    if (todayLog.selectedRemedies && todayLog.selectedRemedies.length > 0) {
      return todayLog.selectedRemedies;
    }
    if (todayLog.remedyId) {
      return [{
        id: todayLog.remedyId,
        remedyId: todayLog.remedyId,
        title: todayLog.remedyTitle || 'عمل كفارة وتدارك',
        completed: todayLog.remedyCompleted || false
      }];
    }
    return [];
  });

  const [journalEntry, setJournalEntry] = useState(todayLog.journalEntry || '');
  const [mood, setMood] = useState<MoodType>(todayLog.mood || 'peaceful');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const allKnownChallenges = [...PREBUILT_CHALLENGES, ...(customChallenges || [])];
  const targetChallenge = allKnownChallenges.find(c => c.id === targetProgram.challengeId) || activeChallenge;

  const loadDayLogData = (prog: UserProgram, dayNum: number) => {
    const chosenLog = prog.logs[dayNum];
    if (chosenLog && chosenLog.muhasabaCompleted) {
      setStatus(chosenLog.status === 'slipped_unremedied' || chosenLog.status === 'slipped_remedied' ? 'slipped' : chosenLog.performanceGrade === 'good' ? 'struggled' : 'success');
      setRatings({
        intentionKept: chosenLog.ratings?.intentionKept || 5,
        vigilanceMaintained: chosenLog.ratings?.vigilanceMaintained || 4,
        innerPeace: chosenLog.ratings?.innerPeace || 5,
      });
      setSlipDetails(chosenLog.slipDetails || '');
      if (chosenLog.selectedRemedies && chosenLog.selectedRemedies.length > 0) {
        setSelectedRemediesList(chosenLog.selectedRemedies);
      } else if (chosenLog.remedyId) {
        setSelectedRemediesList([{
          id: chosenLog.remedyId,
          remedyId: chosenLog.remedyId,
          title: chosenLog.remedyTitle || 'عمل كفارة وتدارك',
          completed: chosenLog.remedyCompleted || false
        }]);
      } else {
        setSelectedRemediesList([]);
      }
      setJournalEntry(chosenLog.journalEntry || '');
      setMood(chosenLog.mood || 'peaceful');
    } else {
      setStatus('success');
      setRatings({ intentionKept: 5, vigilanceMaintained: 4, innerPeace: 5 });
      setSlipDetails('');
      setSelectedRemediesList([]);
      setJournalEntry('');
      setMood('peaceful');
    }
  };

  useEffect(() => {
    if (isOpen) {
      const progId = targetProgramId || activeProgramId;
      setSelectedTrackId(progId);
      const chosenProg = activePrograms.find(p => p.id === progId) || program;
      const dayNum = targetDayNumber || chosenProg.currentDay;
      setSelectedDayNumber(dayNum);
      loadDayLogData(chosenProg, dayNum);
      setStep(1);
    }
  }, [isOpen, targetProgramId, targetDayNumber, activeProgramId]);

  const handleSwitchTrack = (trackId: string) => {
    setSelectedTrackId(trackId);
    const chosenProg = activePrograms.find(p => p.id === trackId) || program;
    setSelectedDayNumber(chosenProg.currentDay);
    loadDayLogData(chosenProg, chosenProg.currentDay);
    setStep(1);
  };

  const handleSelectDay = (dayNum: number) => {
    setSelectedDayNumber(dayNum);
    loadDayLogData(targetProgram, dayNum);
  };

  // Identify any past missed days (d < currentDay with no muhasaba)
  const missedDaysList = useMemo(() => {
    const list: number[] = [];
    for (let d = 1; d < targetProgram.currentDay; d++) {
      const l = targetProgram.logs[d];
      if (!l || (!l.muhasabaCompleted && l.status !== 'completed' && l.status !== 'slipped_remedied')) {
        list.push(d);
      }
    }
    return list;
  }, [targetProgram]);

  if (!isOpen) return null;

  const handleToggleRemedy = (item: { id: string; remedyId: string; title: string; punishment?: string }) => {
    setSelectedRemediesList(prev => {
      const exists = prev.some(r => r.remedyId === item.remedyId);
      if (exists) {
        return prev.filter(r => r.remedyId !== item.remedyId);
      } else {
        return [...prev, {
          id: item.id,
          remedyId: item.remedyId,
          title: item.title,
          punishment: item.punishment,
          completed: false,
        }];
      }
    });
  };

  const handleToggleRemedyCompleted = (remedyId: string, completed: boolean) => {
    setSelectedRemediesList(prev => prev.map(r => r.remedyId === remedyId ? {
      ...r,
      completed,
      completedAt: completed ? new Date().toISOString() : undefined
    } : r));
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (status === 'slipped' || status === 'struggled') {
        setStep(2);
      } else {
        setStep(3);
      }
    } else if (step === 2) {
      setStep(3);
    }
  };

  const handlePrevStep = () => {
    if (step === 3) {
      if (status === 'slipped' || status === 'struggled') {
        setStep(2);
      } else {
        setStep(1);
      }
    } else if (step === 2) {
      setStep(1);
    }
  };

  const handleFinalSubmit = () => {
    const isAllCompleted = selectedRemediesList.length > 0
      ? selectedRemediesList.every(r => r.completed)
      : false;

    submitMuhasaba({
      programId: targetProgram.id,
      dayNumber: selectedDayNumber,
      status,
      ratings,
      slipDetails: status === 'slipped' ? slipDetails : undefined,
      selectedRemedies: (status === 'slipped' || status === 'struggled') ? selectedRemediesList : undefined,
      remedyId: selectedRemediesList[0]?.remedyId,
      remedyCompleted: isAllCompleted,
      journalEntry: journalEntry.trim() || undefined,
      mood,
    });

    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#10B981', '#D97706', '#34D399', '#FBBF24'],
      });
    } catch {}

    setSubmittedSuccess(true);
    setTimeout(() => {
      setSubmittedSuccess(false);
      onClose();
    }, 2000);
  };

  const moods: { id: MoodType; labelKey: string; icon: string }[] = [
    { id: 'peaceful', labelKey: 'muhasaba.mood_peaceful', icon: '🕊️' },
    { id: 'grateful', labelKey: 'muhasaba.mood_grateful', icon: '🤲' },
    { id: 'reflective', labelKey: 'muhasaba.mood_reflective', icon: '🌙' },
    { id: 'struggling', labelKey: 'muhasaba.mood_struggling', icon: '⚔️' },
    { id: 'hopeful', labelKey: 'muhasaba.mood_hopeful', icon: '✨' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-black/85 backdrop-blur-md transition-opacity" 
      />

      <div 
        dir={direction}
        className="relative w-full max-w-2xl rounded-3xl border border-white/[0.12] bg-[#161B22] p-6 sm:p-8 shadow-2xl shadow-emerald-950/50 text-slate-100 max-h-[90vh] overflow-y-auto"
      >
        {/* Header with Step Indicator */}
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-emerald-500/20 border border-indigo-500/30 text-indigo-300">
              <Moon className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-cairo text-lg sm:text-xl font-bold text-white">
                {translate('muhasaba.wizard_title')}
              </h2>
              <p className="text-xs text-slate-400 font-cairo flex items-center flex-wrap gap-2">
                <span>{translate('dash.day_progress', { current: selectedDayNumber, total: 40 })} • {targetChallenge.titleArabic || targetChallenge.defaultTitle}</span>
                {selectedDayNumber !== targetProgram.currentDay && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold">
                    {language === 'ar' ? 'تسجيل يوم فائت' : 'Missed Day Entry'}
                  </span>
                )}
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

        {/* MULTI-MASAR SELECTOR TABS (If user has multiple active tracks) */}
        {activePrograms.length > 1 && (
          <div className="mt-4 p-3 rounded-2xl bg-[#0D1117]/80 border border-white/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 font-cairo">
            <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-300">
              <Layers className="h-3.5 w-3.5" />
              <span>{language === 'ar' ? 'حدد المسار للمحاسبة:' : 'Select Track to Log:'}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              {activePrograms.map(p => {
                const isSelected = p.id === targetProgram.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSwitchTrack(p.id)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 font-extrabold'
                        : 'bg-white/[0.04] text-slate-300 border border-white/[0.06] hover:bg-white/[0.08]'
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-slate-950' : 'bg-emerald-400'}`} />
                    <span>{p.title}</span>
                    <span className="text-[10px] opacity-80 font-mono">({language === 'ar' ? `اليوم ${p.currentDay}` : `D${p.currentDay}`})</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* DAY SELECTOR TABS (Switch between current day and any missed past days) */}
        {(missedDaysList.length > 0 || selectedDayNumber !== targetProgram.currentDay) && (
          <div className="mt-3 p-3 rounded-2xl bg-[#0D1117]/80 border border-amber-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 font-cairo">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <Calendar className="h-3.5 w-3.5" />
              <span>{language === 'ar' ? 'اليوم المحاسب عليه:' : 'Day to log:'}</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => handleSelectDay(targetProgram.currentDay)}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                  selectedDayNumber === targetProgram.currentDay
                    ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20 font-extrabold'
                    : 'bg-white/[0.04] text-slate-300 border border-white/[0.06] hover:bg-white/[0.08]'
                }`}
              >
                <span>{language === 'ar' ? `اليوم الحالي (${targetProgram.currentDay})` : `Today (${targetProgram.currentDay})`}</span>
              </button>

              {missedDaysList.map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => handleSelectDay(d)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                    selectedDayNumber === d
                      ? 'bg-amber-500 text-slate-950 font-extrabold shadow-md shadow-amber-500/20'
                      : 'bg-amber-500/10 text-amber-300 border border-amber-500/30 hover:bg-amber-500/20'
                  }`}
                >
                  <Clock className="h-3 w-3" />
                  <span>{language === 'ar' ? `يوم ${d} (لم يُسجل)` : `Day ${d} (Missed)`}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Progress Bar */}
        <div className="my-5 flex items-center justify-between gap-2 font-cairo">
          <div className="flex-1 h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-emerald-500 to-amber-500 transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            {language === 'ar' ? `المرحلة ${step} من ٣` : `Step ${step} of 3`}
          </span>
        </div>

        {/* STEP 1: Core Performance Rating & Intention Evaluation */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h3 className="font-cairo text-base font-bold text-white">
                {translate('muhasaba.step1_title')}
              </h3>
              <p className="text-xs text-slate-400 mt-1 font-cairo">
                {translate('muhasaba.step1_subtitle', { program: targetChallenge.titleArabic || targetChallenge.defaultTitle })}
              </p>
            </div>

            {/* Status Selection Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => setStatus('success')}
                className={`p-4 rounded-2xl border transition-all text-left rtl:text-right font-cairo ${
                  status === 'success'
                    ? 'border-emerald-500 bg-emerald-500/15 shadow-lg shadow-emerald-950/40 text-white'
                    : 'border-white/[0.06] bg-white/[0.02] text-slate-400 hover:border-emerald-500/30'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <CheckCircle className={`h-5 w-5 ${status === 'success' ? 'text-emerald-400' : 'text-slate-500'}`} />
                  <span className="text-[10px] font-bold text-emerald-400">
                    {language === 'ar' ? 'وفاء تام' : 'Pure'}
                  </span>
                </div>
                <div className="text-xs font-bold text-white">
                  {translate('muhasaba.status_success')}
                </div>
              </button>

              <button
                onClick={() => setStatus('struggled')}
                className={`p-4 rounded-2xl border transition-all text-left rtl:text-right font-cairo ${
                  status === 'struggled'
                    ? 'border-amber-500 bg-amber-500/15 shadow-lg shadow-amber-950/40 text-white'
                    : 'border-white/[0.06] bg-white/[0.02] text-slate-400 hover:border-amber-500/30'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Flame className={`h-5 w-5 ${status === 'struggled' ? 'text-amber-400' : 'text-slate-500'}`} />
                  <span className="text-[10px] font-bold text-amber-400">
                    {language === 'ar' ? 'مجاهدة وصبر' : 'Mujahadah'}
                  </span>
                </div>
                <div className="text-xs font-bold text-white">
                  {translate('muhasaba.status_struggled')}
                </div>
              </button>

              <button
                onClick={() => setStatus('slipped')}
                className={`p-4 rounded-2xl border transition-all text-left rtl:text-right font-cairo ${
                  status === 'slipped'
                    ? 'border-red-500/80 bg-red-500/15 shadow-lg shadow-red-950/40 text-white'
                    : 'border-white/[0.06] bg-white/[0.02] text-slate-400 hover:border-red-500/30'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <AlertCircle className={`h-5 w-5 ${status === 'slipped' ? 'text-red-400' : 'text-slate-500'}`} />
                  <span className="text-[10px] font-bold text-red-400">
                    {language === 'ar' ? 'عثرة وغفلة' : 'Slip'}
                  </span>
                </div>
                <div className="text-xs font-bold text-white">
                  {translate('muhasaba.status_slipped')}
                </div>
              </button>
            </div>

            {/* Detailed Sliders */}
            <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#0D1117]/60 p-5 font-cairo">
              {/* Intention Kept Slider */}
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-300 mb-2">
                  <span>{translate('muhasaba.rate_intention')}</span>
                  <span className="font-bold text-emerald-400">{ratings.intentionKept} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={ratings.intentionKept}
                  onChange={(e) => setRatings({ ...ratings, intentionKept: parseInt(e.target.value, 10) })}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Vigilance Maintained Slider */}
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-300 mb-2">
                  <span>{translate('muhasaba.rate_vigilance')}</span>
                  <span className="font-bold text-emerald-400">{ratings.vigilanceMaintained} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={ratings.vigilanceMaintained}
                  onChange={(e) => setRatings({ ...ratings, vigilanceMaintained: parseInt(e.target.value, 10) })}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Inner Peace Slider */}
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-300 mb-2">
                  <span>{translate('muhasaba.rate_peace')}</span>
                  <span className="font-bold text-emerald-400">{ratings.innerPeace} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={ratings.innerPeace}
                  onChange={(e) => setRatings({ ...ratings, innerPeace: parseInt(e.target.value, 10) })}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Stumble Handler & Gentle Spiritual Remedy Selection */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h3 className="font-cairo text-base font-bold text-white">
                {translate('muhasaba.step2_title')}
              </h3>
              <p className="text-xs text-slate-400 mt-1 font-cairo">
                {translate('muhasaba.step2_desc')}
              </p>
            </div>

            {/* Mercy Principle Banner */}
            <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-transparent p-4 text-xs text-amber-200 font-cairo">
              <div className="font-semibold text-amber-300 mb-1 flex items-center gap-1.5 font-amiri text-sm">
                <Sparkles className="h-4 w-4" />
                <span>«إِنَّ الْحَسَنَاتِ يُذْهِبْنَ السَّيِّئَاتِ»</span>
              </div>
              <p className="opacity-90">
                {language === 'ar'
                  ? 'لا تجعل العثرة تكسر عزيمتك. امح أثر الغفلة بطاعة فورية، واستمر في مسيرتك دون انقطاع.'
                  : 'Never allow a slip to break your spirit. Dissolve heedlessness with immediate devotion and keep your 40 days advancing.'}
              </p>
            </div>

            {/* Remedy Selection */}
            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1 font-cairo">
              <div className="flex items-center justify-between px-1 mb-1">
                <span className="text-[11px] font-bold text-amber-400">
                  {language === 'ar' ? 'كفارات جدول الذنوب والعقوبات (الشيخ طالب الساعدي):' : 'Al-Saadi Sins & Remedies Table:'}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {language === 'ar' ? `محدد: ${selectedRemediesList.length}` : `Selected: ${selectedRemediesList.length}`}
                </span>
              </div>

              {sinsList.slice(0, 12).map((sinItem) => {
                const remId = `sin_${sinItem.id}`;
                const isSelected = selectedRemediesList.some(r => r.remedyId === remId);
                return (
                  <button
                    key={sinItem.id}
                    type="button"
                    onClick={() => handleToggleRemedy({
                      id: remId,
                      remedyId: remId,
                      title: sinItem.sin,
                      punishment: sinItem.punishment,
                    })}
                    className={`w-full text-left rtl:text-right p-3.5 rounded-2xl border transition-all ${
                      isSelected
                        ? 'border-amber-500 bg-amber-500/20 shadow-md shadow-amber-950/40 text-white'
                        : 'border-white/[0.06] bg-[#0D1117]/80 text-slate-300 hover:border-amber-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-bold text-amber-300 flex items-center gap-2">
                        <div className={`h-4 w-4 rounded border flex items-center justify-center transition-all ${isSelected ? 'bg-amber-500 border-amber-400 text-black font-bold' : 'border-white/20'}`}>
                          {isSelected && <Check className="h-3 w-3" />}
                        </div>
                        <span>{sinItem.sin}</span>
                      </div>
                      {isSelected && (
                        <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-bold">
                          {language === 'ar' ? 'محدد' : 'Selected'}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1 font-amiri pr-6 rtl:pr-6 ltr:pl-6">
                      {sinItem.punishment}
                    </div>
                  </button>
                );
              })}

              <span className="text-[11px] font-bold text-slate-400 block px-1 pt-2">
                {language === 'ar' ? 'كفارات وأعمال عامة:' : 'General Spiritual Remedies:'}
              </span>
              {REMEDY_OPTIONS.map((remedy) => {
                const remId = remedy.id;
                const isSelected = selectedRemediesList.some(r => r.remedyId === remId);
                const remedyTitle = translate(remedy.titleKey);
                const remedyDesc = translate(remedy.descriptionKey);
                return (
                  <button
                    key={remedy.id}
                    type="button"
                    onClick={() => handleToggleRemedy({
                      id: remId,
                      remedyId: remId,
                      title: remedyTitle,
                      punishment: remedyDesc,
                    })}
                    className={`w-full text-left rtl:text-right p-3.5 rounded-2xl border transition-all ${
                      isSelected
                        ? 'border-amber-500 bg-amber-500/20 shadow-md shadow-amber-950/40 text-white'
                        : 'border-white/[0.06] bg-[#0D1117]/80 text-slate-300 hover:border-amber-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-bold text-amber-300 flex items-center gap-2">
                        <div className={`h-4 w-4 rounded border flex items-center justify-center transition-all ${isSelected ? 'bg-amber-500 border-amber-400 text-black font-bold' : 'border-white/20'}`}>
                          {isSelected && <Check className="h-3 w-3" />}
                        </div>
                        <span>{remedyTitle}</span>
                      </div>
                      {isSelected && (
                        <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-bold">
                          {language === 'ar' ? 'محدد' : 'Selected'}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1 pr-6 rtl:pr-6 ltr:pl-6">
                      {remedyDesc}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Checklist of Selected Remedies Completion */}
            {selectedRemediesList.length > 0 && (
              <div className="rounded-2xl border border-amber-500/30 bg-[#0D1117] p-4 space-y-3 font-cairo">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <ShieldAlert className="h-4 w-4 text-amber-400" />
                    <span>{language === 'ar' ? 'حالة إنجاز الكفارات المحددة:' : 'Selected Remedies Completion Status:'}</span>
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {selectedRemediesList.filter(r => r.completed).length} / {selectedRemediesList.length} {language === 'ar' ? 'مكتمل' : 'done'}
                  </span>
                </div>

                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {selectedRemediesList.map(remedy => (
                    <label
                      key={remedy.remedyId}
                      className={`flex items-start gap-3 p-2.5 rounded-xl border transition-all cursor-pointer ${
                        remedy.completed
                          ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200'
                          : 'border-white/[0.08] bg-white/[0.02] text-amber-200/90 hover:border-amber-500/40'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={remedy.completed}
                        onChange={(e) => handleToggleRemedyCompleted(remedy.remedyId, e.target.checked)}
                        className="h-4 w-4 rounded accent-emerald-500 mt-0.5 shrink-0"
                      />
                      <div className="text-xs flex-1">
                        <div className="font-bold flex items-center justify-between">
                          <span>{remedy.title}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full ${remedy.completed ? 'bg-emerald-500/20 text-emerald-300 font-semibold' : 'bg-amber-500/20 text-amber-300 font-semibold'}`}>
                            {remedy.completed ? (language === 'ar' ? 'تم الإنجاز' : 'Done') : (language === 'ar' ? 'قائم / معلق' : 'Pending')}
                          </span>
                        </div>
                        {remedy.punishment && (
                          <p className="text-[11px] text-slate-400 font-amiri mt-0.5">
                            {remedy.punishment}
                          </p>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 3: Private Journal (Kashkul) & Mood Selector */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h3 className="font-cairo text-base font-bold text-white">
                {translate('muhasaba.step3_title')}
              </h3>
              <p className="text-xs text-slate-400 mt-1 font-cairo">
                {translate('muhasaba.step3_desc')}
              </p>
            </div>

            {/* Mood selector */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2 font-cairo">
                {translate('muhasaba.mood_label')}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-cairo">
                {moods.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setMood(m.id)}
                    className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border transition-all text-center ${
                      mood === m.id
                        ? 'border-emerald-500 bg-emerald-500/15 text-white'
                        : 'border-white/[0.06] bg-[#0D1117] text-slate-400 hover:border-emerald-500/30'
                    }`}
                  >
                    <span className="text-xl">{m.icon}</span>
                    <span className="text-[10px] font-medium leading-tight line-clamp-1">
                      {translate(m.labelKey)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Journal Input */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2 font-cairo">
                {language === 'ar' ? 'تدوينة الكشكول وسريرة النفس:' : 'Kashkul Reflection Note:'}
              </label>
              <textarea
                rows={4}
                value={journalEntry}
                onChange={(e) => setJournalEntry(e.target.value)}
                placeholder={translate('muhasaba.journal_placeholder')}
                className="w-full rounded-2xl border border-white/[0.1] bg-[#0D1117] p-4 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none transition-all leading-relaxed font-cairo"
              />
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-400 bg-white/[0.02] border border-white/[0.04] p-2.5 rounded-xl font-cairo">
              <BookOpen className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>
                {language === 'ar'
                  ? 'يتم تخزين تدويناتك بخصوصية تامة محلياً على جهازك.'
                  : 'Your journal reflections are stored securely & privately on your device.'}
              </span>
            </div>
          </div>
        )}

        {/* Footer Navigation Buttons */}
        <div className="mt-8 flex items-center justify-between border-t border-white/[0.08] pt-5 font-cairo">
          {step > 1 ? (
            <button
              onClick={handlePrevStep}
              className="flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/[0.08] transition-colors"
            >
              {direction === 'rtl' ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
              <span>{language === 'ar' ? 'السابق' : 'Previous'}</span>
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              onClick={handleNextStep}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-900/30 hover:brightness-110 transition-all"
            >
              <span>{language === 'ar' ? 'التالي' : 'Next'}</span>
              {direction === 'rtl' ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
            </button>
          ) : (
            <button
              onClick={handleFinalSubmit}
              disabled={submittedSuccess}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-amber-500 px-7 py-3 text-xs font-bold text-white shadow-xl shadow-emerald-900/40 hover:brightness-110 transition-all"
            >
              <CheckCircle className="h-4 w-4" />
              <span>{submittedSuccess ? translate('muhasaba.complete_celebration') : translate('muhasaba.submit_btn')}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
