import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { DAILY_WISDOM_COLLECTION, DAILY_AYAH_IRFAN_COLLECTION } from '../data/wisdom';
import { PillarType, DayLog, UserProgram } from '../types';
import { 
  Sun, 
  Compass, 
  Moon, 
  ShieldCheck, 
  CheckCircle, 
  Sparkles, 
  Copy, 
  ChevronRight, 
  ChevronLeft,
  CircleDot,
  BookOpen,
  Eye,
  CheckCheck,
  ShieldAlert,
  RotateCcw,
  AlertTriangle,
  Check,
  Layers,
  Plus,
  Clock,
  Calendar
} from 'lucide-react';

interface HomeDashboardProps {
  onOpenPillar: (pillar: PillarType) => void;
  onOpenMuhasabaWizard: () => void;
  onOpenMuhasabaForDay?: (dayNumber: number, programId?: string) => void;
  onNavigateToCatalog: () => void;
  onNavigateToAnalytics: () => void;
  onNavigateToMuraqaba: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  onOpenPillar,
  onOpenMuhasabaWizard,
  onOpenMuhasabaForDay,
  onNavigateToCatalog,
  onNavigateToAnalytics,
  onNavigateToMuraqaba,
}) => {
  const { 
    translate, 
    language, 
    direction, 
    program, 
    activePrograms,
    activeProgramId,
    switchActiveProgram,
    resetTrackToDayOne,
    activeChallenge, 
    allChallenges,
    todayLog, 
    recordMuraqabaCheckIn,
    dailyWisdom,
    dailyAyah,
    pendingRemediesList,
    toggleDayRemedyItem,
    resetAllData
  } = useApp();

  const [wisdomIdx, setWisdomIdx] = useState(0);
  const [ayahIdx, setAyahIdx] = useState(0);
  const [copiedWisdom, setCopiedWisdom] = useState(false);
  const [copiedAyah, setCopiedAyah] = useState(false);
  const [justCheckedIn, setJustCheckedIn] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [trackToReset, setTrackToReset] = useState<UserProgram | null>(null);

  const activeWisdom = DAILY_WISDOM_COLLECTION[wisdomIdx % DAILY_WISDOM_COLLECTION.length] || dailyWisdom;
  const activeAyah = DAILY_AYAH_IRFAN_COLLECTION[ayahIdx % DAILY_AYAH_IRFAN_COLLECTION.length] || dailyAyah;

  const wisdomTranslation = activeWisdom.translations[language] || activeWisdom.translations.en;
  const ayahTranslation = activeAyah.translations[language] || activeAyah.translations.en;

  const handleNextWisdom = () => {
    setWisdomIdx((prev) => (prev + 1) % DAILY_WISDOM_COLLECTION.length);
  };

  const handlePrevWisdom = () => {
    setWisdomIdx((prev) => (prev - 1 + DAILY_WISDOM_COLLECTION.length) % DAILY_WISDOM_COLLECTION.length);
  };

  const handleNextAyah = () => {
    setAyahIdx((prev) => (prev + 1) % DAILY_AYAH_IRFAN_COLLECTION.length);
  };

  const handlePrevAyah = () => {
    setAyahIdx((prev) => (prev - 1 + DAILY_AYAH_IRFAN_COLLECTION.length) % DAILY_AYAH_IRFAN_COLLECTION.length);
  };

  const handleCopyWisdom = () => {
    const textToCopy = `«${activeWisdom.arabicText}»\n— ${activeWisdom.sourceArabic}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedWisdom(true);
    setTimeout(() => setCopiedWisdom(false), 2000);
  };

  const handleCopyAyah = () => {
    const reflectionText = ayahTranslation?.irfaniReflection || activeAyah.irfaniReflectionArabic;
    const scholarText = ayahTranslation?.scholar || activeAyah.irfaniScholarArabic;
    const textToCopy = `﴿${activeAyah.ayahArabic}﴾ [${ayahTranslation?.surah || activeAyah.surahArabic}]\n${translate('dash.irfani_insight')} (${scholarText}):\n${reflectionText}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedAyah(true);
    setTimeout(() => setCopiedAyah(false), 2000);
  };

  const handleQuickPresence = () => {
    recordMuraqabaCheckIn();
    setJustCheckedIn(true);
    setTimeout(() => setJustCheckedIn(false), 2500);
  };

  // Helper to calculate progress metrics for any program track
  const getProgramMetrics = (prog: UserProgram) => {
    const logs = Object.values(prog.logs || {}) as DayLog[];
    const completedDays = logs.filter(
      (l) => l.status === 'completed' || l.status === 'slipped_remedied'
    ).length;
    const percent = Math.round((completedDays / 40) * 100);
    const left = Math.max(0, 40 - completedDays);
    return { completedDays, percent, left };
  };

  // Active Program metrics
  const { completedDays: completedDaysCount, percent: progressPercent, left: daysRemaining } = getProgramMetrics(program);

  // Identify missed days in the active track (days before currentDay with no accounting)
  const missedDaysList = useMemo(() => {
    const list: number[] = [];
    for (let d = 1; d < program.currentDay; d++) {
      const l = program.logs[d];
      if (!l || (!l.muhasabaCompleted && l.status !== 'completed' && l.status !== 'slipped_remedied')) {
        list.push(d);
      }
    }
    return list;
  }, [program]);

  // SVG Circular Gauge calculations for primary track
  const radius = 88;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6 pb-24" dir={direction}>
      
      {/* 0. SPIRITUAL HEADER BANNER: أربعين النفوس */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-500/30 bg-gradient-to-b from-[#151c24] via-[#161B22] to-[#0D1117] p-5 sm:p-7 shadow-2xl backdrop-blur-xl text-center">
        {/* Subtle ambient glow lights */}
        <div className="absolute top-0 right-1/4 -mt-10 h-32 w-32 rounded-full bg-amber-500/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 -mb-10 h-32 w-32 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center justify-center space-y-3">
          {/* App Icon Emblem */}
          <div className="relative group">
            <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-amber-500 to-emerald-500 opacity-30 blur-lg transition duration-500 group-hover:opacity-60" />
            <div className="relative h-20 w-20 sm:h-24 sm:w-24 rounded-2xl overflow-hidden border-2 border-amber-400/50 shadow-[0_0_30px_rgba(245,158,11,0.25)] bg-[#0D1117]">
              <img 
                src="/assets/aistudio/arbaeen_al_nofoos_icon_9cd76c42.jpeg" 
                alt="أربعين النفوس" 
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-[11px] font-semibold text-emerald-300 font-cairo">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>منهاج السلوك وتزكية النفس</span>
          </div>

          <h1 className="font-amiri text-3xl sm:text-4xl lg:text-5xl font-bold tracking-wide text-white drop-shadow-sm">
            أربعين النفوس
          </h1>

          <div className="pt-0.5 space-y-1">
            <p className="font-amiri text-lg sm:text-2xl text-amber-300 font-bold leading-relaxed">
              «لستَ أنتَ ما تظنّ أنّك أنت»
            </p>
            <p className="font-amiri text-xs sm:text-sm text-emerald-400 font-semibold tracking-wider">
              فَابْدَأْ بالسَّفَر
            </p>
          </div>
        </div>
      </div>

      {/* 0.5. MULTI-MASAR TABS (When more than 1 track is active) */}
      {activePrograms.length > 1 && (
        <div className="rounded-2xl border border-white/[0.08] bg-[#12161C]/90 p-3 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-cairo">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
            <Layers className="h-4 w-4 text-cyan-400" />
            <span>{language === 'ar' ? 'المسارات الأربعينية المتزامنة:' : 'Active Parallel Tracks:'}</span>
            <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-mono border border-cyan-500/30">
              {activePrograms.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {activePrograms.map((prog, idx) => {
              const isCurrent = prog.id === activeProgramId;
              const { percent, completedDays } = getProgramMetrics(prog);
              return (
                <button
                  key={prog.id}
                  onClick={() => switchActiveProgram(prog.id)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    isCurrent
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-md shadow-emerald-500/20'
                      : 'border border-white/[0.08] bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${isCurrent ? 'bg-slate-950 animate-pulse' : 'bg-emerald-400'}`} />
                  <span className="truncate max-w-[140px] sm:max-w-[180px]">{prog.title}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${isCurrent ? 'bg-slate-950/20 text-slate-950' : 'bg-white/[0.08] text-slate-400'}`}>
                    {percent}%
                  </span>
                </button>
              );
            })}

            <button
              onClick={onNavigateToCatalog}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-dashed border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/10 text-xs font-semibold transition-colors"
              title={language === 'ar' ? 'إضافة مسار موازٍ جديد' : 'Add another parallel track'}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{language === 'ar' ? 'مسار جديد' : 'New Track'}</span>
            </button>
          </div>
        </div>
      )}

      {/* 1. HERO BANNER: Active Selected 40-Day Journey Card */}
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#161B22] via-[#161B22]/90 to-[#0D1117] p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        {/* Background glow accents */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Track Details & Current Intention */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 font-cairo">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                {translate('dash.active_journey')}
              </span>
              <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-xs text-slate-300 font-cairo">
                {activeChallenge.category === 'tazkiyah' ? (language === 'ar' ? 'تزكية النفس' : 'Tazkiyah') :
                 activeChallenge.category === 'ibadah' ? (language === 'ar' ? 'رياضة العبادة' : 'Ibadah') :
                 (language === 'ar' ? 'مكارم الأخلاق' : 'Akhlaq')}
              </span>
              {activePrograms.length > 1 && (
                <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300 font-cairo">
                  {language === 'ar' ? 'مسار نشط ومحدد حالياً للتدوين' : 'Currently Active for Logging'}
                </span>
              )}
            </div>

            <div>
              <h2 className="font-cairo text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
                {language === 'ar' || language === 'ur' ? (program.title || activeChallenge.titleArabic) : (program.title || activeChallenge.defaultTitle)}
              </h2>
              {language !== 'ar' && (
                <p className="font-arabic text-base sm:text-lg text-amber-300/90 mt-1">
                  {activeChallenge.titleArabic}
                </p>
              )}
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl font-cairo">
              {activeChallenge.defaultDescription}
            </p>

            {/* Quick stats pills */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="rounded-2xl border border-white/[0.08] bg-[#0D1117]/80 px-4 py-2.5 flex items-center gap-2.5">
                <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-semibold text-slate-200 font-cairo">
                  {translate('dash.day_progress', { current: program.currentDay, total: 40 })}
                </span>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#0D1117]/80 px-4 py-2.5 flex items-center gap-2.5">
                <span className="text-xs text-slate-400 font-cairo">{translate('dash.remedies_used')}:</span>
                <span className="font-mono text-sm font-bold text-amber-400">
                  {program.mercyRecoveriesUsed}
                </span>
              </div>

              <button
                onClick={onNavigateToCatalog}
                className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-all font-cairo"
              >
                {activePrograms.length > 1 ? (language === 'ar' ? 'إضافة / إدارة المسارات' : 'Manage Tracks') : translate('dash.switch_track')}
              </button>

              <button
                onClick={() => {
                  setTrackToReset(program);
                  setIsResetConfirmOpen(true);
                }}
                className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 transition-all font-cairo flex items-center gap-1.5"
                title={language === 'ar' ? 'إعادة ضبط المسار لليوم الأول وتصفير العداد' : 'Restart from Day 1'}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{language === 'ar' ? 'بدء من اليوم ١' : 'Restart Day 1'}</span>
              </button>
            </div>
          </div>

          {/* Right Column: 40-Day Circular Progress Gauge */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div className="relative flex items-center justify-center">
              <svg className="h-52 w-52 sm:h-56 sm:w-56 transform -rotate-90">
                <circle
                  cx="50%"
                  cy="50%"
                  r={radius}
                  className="stroke-white/[0.06]"
                  strokeWidth="12"
                  fill="transparent"
                />
                <circle
                  cx="50%"
                  cy="50%"
                  r={radius}
                  className="stroke-emerald-500 transition-all duration-1000 ease-out"
                  strokeWidth="12"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>

              <div className="absolute flex flex-col items-center justify-center text-center p-4">
                <span className="font-mono text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  {progressPercent}%
                </span>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider mt-1 font-cairo">
                  {translate('dash.journey_complete')}
                </span>
                <span className="text-[11px] text-slate-400 mt-0.5 font-cairo">
                  {daysRemaining} {translate('dash.days_left')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Missed Days Notice (if user forgot to input on past days) */}
      {missedDaysList.length > 0 && (
        <div className="rounded-3xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-[#161B22] to-[#0D1117] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-cairo shadow-xl">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500/20 border border-amber-500/30 text-amber-400">
              <Clock className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-sm font-bold text-white">
                  {language === 'ar' 
                    ? `أنت الآن في اليوم ${program.currentDay} من ٤٠` 
                    : `You are currently on Day ${program.currentDay} of 40`}
                </h4>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {language === 'ar' ? `${missedDaysList.length} أيام لم يُسجل فيها (يوم ${missedDaysList.join('، ')})` : `${missedDaysList.length} missed days`}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {language === 'ar'
                  ? 'مسارك مستمر ومحفوظ دون انقطاع. الأيام التي نسيت تسجيلها تظهر كأيام فائتة ويمكنك تسجيل محاسبتها أو تداركها بالكفارة في أي وقت.'
                  : 'Your journey is continuously ongoing and saved. Unrecorded days appear as missed and can be logged or remedied anytime.'}
              </p>

              {/* Direct clickable pills for each missed day */}
              {missedDaysList.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] text-amber-300 font-bold">
                    {language === 'ar' ? 'اختر يوماً لتسجيله:' : 'Select day to log:'}
                  </span>
                  {missedDaysList.map((d) => (
                    <button
                      key={d}
                      onClick={() => onOpenMuhasabaForDay && onOpenMuhasabaForDay(d, program.id)}
                      className="px-2.5 py-1 rounded-lg bg-black/40 hover:bg-emerald-500/20 text-slate-200 hover:text-emerald-300 text-[11px] font-mono font-bold border border-white/[0.08] hover:border-emerald-500/40 transition-colors"
                      title={language === 'ar' ? `تسجيل ومحاسبة اليوم ${d}` : `Log day ${d}`}
                    >
                      {language === 'ar' ? `يوم ${d}` : `Day ${d}`}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            <button
              onClick={() => {
                if (onOpenMuhasabaForDay && missedDaysList.length > 0) {
                  onOpenMuhasabaForDay(missedDaysList[0], program.id);
                } else {
                  onOpenMuhasabaWizard();
                }
              }}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-all shadow-md shadow-emerald-950/30"
            >
              <Moon className="h-4 w-4" />
              <span>{language === 'ar' ? `تسجيل يوم ${missedDaysList[0]}` : `Log Day ${missedDaysList[0]}`}</span>
            </button>
            <button
              onClick={onNavigateToAnalytics}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold transition-all"
            >
              <Calendar className="h-4 w-4" />
              <span>{language === 'ar' ? 'عرض جدول الأيام' : 'View Journey Grid'}</span>
            </button>
          </div>
        </div>
      )}

      {/* 1.5. PARALLEL TRACKS KPI OVERVIEW CARDS (When multiple tracks are running) */}
      {activePrograms.length > 1 && (
        <div className="space-y-3 font-cairo">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-emerald-400" />
              <h3 className="font-cairo text-lg font-extrabold text-white">
                {language === 'ar' ? 'لوحة مؤشرات المسارات المتزامنة' : 'Parallel Tracks KPI Dashboard'}
              </h3>
            </div>
            <span className="text-xs text-slate-400">
              {language === 'ar' ? 'متابعة حية لكل أربعينية على حدة' : 'Live progress per 40-day track'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activePrograms.map((prog) => {
              const isSelected = prog.id === activeProgramId;
              const { completedDays, percent, left } = getProgramMetrics(prog);
              const chInfo = allChallenges.find(c => c.id === prog.challengeId);
              
              // Local circular gauge for this card
              const cardRadius = 40;
              const cardCircumference = 2 * Math.PI * cardRadius;
              const cardStrokeOffset = cardCircumference - (percent / 100) * cardCircumference;

              return (
                <div
                  key={prog.id}
                  className={`rounded-3xl border p-5 transition-all relative overflow-hidden flex flex-col justify-between ${
                    isSelected
                      ? 'border-emerald-500/50 bg-gradient-to-br from-[#161B22] to-[#0E1719] shadow-xl shadow-emerald-950/30 ring-1 ring-emerald-500/30'
                      : 'border-white/[0.08] bg-[#161B22]/70 hover:border-white/20'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-white/[0.08] bg-white/[0.04] text-slate-400 inline-block">
                          {chInfo?.category === 'tazkiyah' ? (language === 'ar' ? 'تزكية النفس' : 'Tazkiyah') :
                           chInfo?.category === 'ibadah' ? (language === 'ar' ? 'رياضة العبادة' : 'Ibadah') :
                           (language === 'ar' ? 'مكارم الأخلاق' : 'Akhlaq')}
                        </span>
                        <h4 className="text-sm font-extrabold text-white truncate">
                          {prog.title}
                        </h4>
                      </div>

                      {/* Mini Circle KPI Gauge */}
                      <div className="relative flex items-center justify-center shrink-0">
                        <svg className="h-24 w-24 transform -rotate-90">
                          <circle
                            cx="50%"
                            cy="50%"
                            r={cardRadius}
                            className="stroke-white/[0.06]"
                            strokeWidth="6"
                            fill="transparent"
                          />
                          <circle
                            cx="50%"
                            cy="50%"
                            r={cardRadius}
                            className={`transition-all duration-700 ease-out ${isSelected ? 'stroke-emerald-400' : 'stroke-teal-500'}`}
                            strokeWidth="6"
                            strokeDasharray={cardCircumference}
                            strokeDashoffset={cardStrokeOffset}
                            strokeLinecap="round"
                            fill="transparent"
                          />
                        </svg>
                        <div className="absolute flex flex-col items-center justify-center">
                          <span className="font-mono text-xs font-extrabold text-white">
                            {percent}%
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-white/[0.06]">
                      <div className="bg-[#0D1117]/80 rounded-xl p-2 border border-white/[0.04]">
                        <span className="text-slate-400 block text-[10px]">{language === 'ar' ? 'اليوم الحالي:' : 'Current Day:'}</span>
                        <span className="font-bold text-slate-200">
                          {language === 'ar' ? `يوم ${prog.currentDay} من ٤٠` : `Day ${prog.currentDay}/40`}
                        </span>
                      </div>
                      <div className="bg-[#0D1117]/80 rounded-xl p-2 border border-white/[0.04]">
                        <span className="text-slate-400 block text-[10px]">{language === 'ar' ? 'الأيام المنجزة:' : 'Completed Days:'}</span>
                        <span className="font-bold text-emerald-400">
                          {completedDays} {language === 'ar' ? 'يوم' : 'days'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
                    {isSelected ? (
                      <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-xl">
                        <Check className="h-3.5 w-3.5" />
                        <span>{language === 'ar' ? 'المسار المختار' : 'Active View'}</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => switchActiveProgram(prog.id)}
                        className="flex-1 py-1.5 px-3 rounded-xl bg-white/[0.06] hover:bg-emerald-500 hover:text-black text-slate-200 text-xs font-bold transition-all text-center"
                      >
                        {language === 'ar' ? 'تفعيل للتدوين' : 'Switch to this Track'}
                      </button>
                    )}

                    <button
                      onClick={() => {
                        setTrackToReset(prog);
                        setIsResetConfirmOpen(true);
                      }}
                      className="p-2 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 transition-colors"
                      title={language === 'ar' ? 'إعادة ضبط هذا المسار لليوم ١' : 'Reset this track to day 1'}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PENDING REMEDIES / KASAS BANNER ("IN YOUR FACE" REMINDER) */}
      {pendingRemediesList.length > 0 && (
        <div className="rounded-3xl border border-amber-500/40 bg-gradient-to-r from-amber-950/40 via-[#161B22] to-[#0D1117] p-5 sm:p-6 shadow-2xl space-y-4 font-cairo relative overflow-hidden">
          <div className="absolute top-0 right-0 h-1.5 w-full bg-gradient-to-r from-amber-500 via-emerald-500 to-amber-500 animate-pulse" />
          
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                <ShieldAlert className="h-5 w-5 animate-bounce" />
              </div>
              <div>
                <h3 className="text-base font-bold text-amber-300 flex items-center gap-2">
                  <span>{language === 'ar' ? 'العثرات والكفارات المعلقة للتدارك' : 'Pending Remedies & Slips to Repair'}</span>
                  <span className="bg-amber-500/30 text-amber-300 text-xs px-2.5 py-0.5 rounded-full border border-amber-500/40 font-mono">
                    {pendingRemediesList.length}
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  {language === 'ar' 
                    ? 'لديك عثرات وتداركات في سجل الكفارات لم تكتمل بعد، تداركها بالعمل الصالح لجبر أيامك.'
                    : 'You have pending remedies in your ledger. Complete them to repair your 40-day path.'}
                </p>
              </div>
            </div>

            <button
              onClick={onOpenMuhasabaWizard}
              className="text-xs font-bold text-amber-400 hover:text-amber-300 border border-amber-500/30 bg-amber-500/10 px-3.5 py-1.5 rounded-xl transition-all"
            >
              {language === 'ar' ? 'المحاسبة اليومية' : 'Daily Review'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
            {pendingRemediesList.map(({ dayNumber, remedy, programId, programTitle, slipDetails }, idx) => (
              <div
                key={`${programId || 'prog'}_${dayNumber}_${remedy.remedyId || remedy.id || 'rem'}_${idx}`}
                className="flex items-start gap-3 p-3.5 rounded-2xl border border-amber-500/20 bg-black/40 hover:border-amber-500/40 transition-all"
              >
                <input
                  type="checkbox"
                  checked={remedy.completed}
                  onChange={(e) => toggleDayRemedyItem(dayNumber, remedy.remedyId, e.target.checked, programId)}
                  className="h-5 w-5 rounded accent-emerald-500 mt-0.5 cursor-pointer shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-amber-200 truncate">
                      {remedy.title}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {programTitle && (
                        <span className="text-[10px] text-cyan-300/90 bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-500/20 font-mono">
                          {programTitle}
                        </span>
                      )}
                      <span className="text-[10px] text-amber-400/80 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20 font-mono">
                        {language === 'ar' ? `يوم ${dayNumber}` : `Day ${dayNumber}`}
                      </span>
                    </div>
                  </div>
                  {slipDetails && (
                    <p className="text-[11px] text-rose-300/80 mt-1 font-cairo line-clamp-1">
                      {language === 'ar' ? `سبب العثرة: ${slipDetails}` : `Slip reason: ${slipDetails}`}
                    </p>
                  )}
                  {remedy.punishment && (
                    <p className="text-[11px] text-slate-400 mt-1 font-amiri line-clamp-2">
                      {remedy.punishment}
                    </p>
                  )}
                  <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
                    <span className="text-amber-500/90 font-semibold">
                      {language === 'ar' ? '⚠️ يلزم الإنجاز لتدارك اليوم' : '⚠️ Must complete to repair day'}
                    </span>
                    <button
                      onClick={() => toggleDayRemedyItem(dayNumber, remedy.remedyId, true, programId)}
                      className="text-emerald-400 hover:underline font-bold"
                    >
                      {language === 'ar' ? 'تحديد كـ "تم الإنجاز"' : 'Mark as Done'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. THE FOUR PILLARS INTERACTIVE GRID */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-cairo text-lg sm:text-xl font-extrabold text-white">
            {translate('dash.pillars_title')}
          </h3>
          <span className="text-xs font-semibold text-slate-400 font-cairo">
            {language === 'ar' ? 'الأركان الأربعة لتزكية النفس' : '4 Pillars of Soul Purification'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Pillar 1: Musharata */}
          <div 
            onClick={() => onOpenPillar('musharata')}
            className={`glass-card glass-card-hover cursor-pointer rounded-2xl p-5 border relative overflow-hidden transition-all ${
              todayLog.musharataCompleted
                ? 'border-amber-500/40 bg-amber-500/5'
                : 'border-white/[0.08] hover:border-amber-500/30'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <Sun className="h-5 w-5" />
              </div>
              {todayLog.musharataCompleted ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-400 font-cairo">
                  <CheckCircle className="h-3 w-3" />
                  <span>{todayLog.musharataTime || 'تم العهد'}</span>
                </span>
              ) : (
                <span className="rounded-full bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-[10px] text-amber-300 font-bold font-cairo">
                  {translate('pillar.musharata.action')}
                </span>
              )}
            </div>

            <h4 className="font-cairo text-sm font-bold text-white mb-1">
              {translate('pillar.musharata.title')}
            </h4>
            <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed font-cairo">
              {translate('pillar.musharata.desc')}
            </p>

            <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs font-semibold text-amber-400 font-cairo">
              <span>{todayLog.musharataCompleted ? translate('pillar.musharata.done') : translate('pillar.musharata.action')}</span>
              <ChevronRight className="h-4 w-4 rtl:rotate-180" />
            </div>
          </div>

          {/* Pillar 2: Muraqaba */}
          <div 
            onClick={() => onOpenPillar('muraqaba')}
            className="glass-card glass-card-hover cursor-pointer rounded-2xl p-5 border border-white/[0.08] hover:border-emerald-500/30 transition-all relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                <Compass className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] text-emerald-300 font-bold font-mono">
                {todayLog.muraqabaCheckInsCount || 0} {language === 'ar' ? 'وقفات' : 'Checks'}
              </span>
            </div>

            <h4 className="font-cairo text-sm font-bold text-white mb-1">
              {translate('pillar.muraqaba.title')}
            </h4>
            <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed font-cairo">
              {translate('pillar.muraqaba.desc')}
            </p>

            <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs font-semibold text-emerald-400 font-cairo">
              <span>{translate('pillar.muraqaba.action')}</span>
              <ChevronRight className="h-4 w-4 rtl:rotate-180" />
            </div>
          </div>

          {/* Pillar 3: Muhasaba */}
          <div 
            onClick={onOpenMuhasabaWizard}
            className={`glass-card glass-card-hover cursor-pointer rounded-2xl p-5 border relative overflow-hidden transition-all ${
              todayLog.muhasabaCompleted
                ? 'border-indigo-500/40 bg-indigo-500/5'
                : 'border-white/[0.08] hover:border-indigo-500/30'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
                <Moon className="h-5 w-5" />
              </div>
              {todayLog.muhasabaCompleted ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 px-2 py-0.5 text-[10px] font-bold text-indigo-300 font-cairo">
                  <CheckCircle className="h-3 w-3" />
                  <span>{todayLog.muhasabaTime || 'تمت المحاسبة'}</span>
                </span>
              ) : (
                <span className="rounded-full bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 text-[10px] text-indigo-300 font-bold font-cairo">
                  {language === 'ar' ? 'مفتوح للمحاسبة' : 'Open for Review'}
                </span>
              )}
            </div>

            <h4 className="font-cairo text-sm font-bold text-white mb-1">
              {translate('pillar.muhasaba.title')}
            </h4>
            <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed font-cairo">
              {translate('pillar.muhasaba.desc')}
            </p>

            <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs font-semibold text-indigo-400 font-cairo">
              <span>{todayLog.muhasabaCompleted ? translate('pillar.muhasaba.done') : translate('pillar.muhasaba.action')}</span>
              <ChevronRight className="h-4 w-4 rtl:rotate-180" />
            </div>
          </div>

          {/* Pillar 4: Mu'aqaba */}
          <div 
            onClick={() => onOpenPillar('muaqaba')}
            className={`glass-card glass-card-hover cursor-pointer rounded-2xl p-5 border relative overflow-hidden transition-all ${
              todayLog.remedyCompleted
                ? 'border-emerald-500/40 bg-emerald-500/5'
                : todayLog.remedyRequired
                ? 'border-amber-500 bg-amber-500/10 animate-pulse'
                : 'border-white/[0.08] hover:border-amber-500/30'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] text-slate-300 font-medium font-cairo">
                {todayLog.remedyCompleted ? 'تم الجبر' : 'باب الرحمة'}
              </span>
            </div>

            <h4 className="font-cairo text-sm font-bold text-white mb-1">
              {translate('pillar.muaqaba.title')}
            </h4>
            <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed font-cairo">
              {todayLog.remedyCompleted ? translate('pillar.muaqaba.done') : translate('pillar.muaqaba.desc')}
            </p>

            <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs font-semibold text-amber-400 font-cairo">
              <span>{todayLog.remedyCompleted ? translate('pillar.muaqaba.done') : translate('pillar.muaqaba.action')}</span>
              <ChevronRight className="h-4 w-4 rtl:rotate-180" />
            </div>
          </div>
        </div>
      </div>

      {/* 3. SHIA HADITH WISDOM & IRFANI AYAH CONTEMPLATION SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Card 1: Shia Hadith Wisdom from Nahj al-Balagha, Al-Kafi, Bihar al-Anwar */}
        <div className="lg:col-span-6 rounded-3xl border border-white/[0.08] bg-[#161B22] p-6 sm:p-7 relative overflow-hidden shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-4 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-cairo text-sm font-bold text-white">
                    {translate('dash.daily_wisdom_title')}
                  </h3>
                  <span className="text-[10px] text-amber-400 font-cairo">
                    من تراث أهل البيت (ع) ونهج البلاغة
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyWisdom}
                  className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-xs text-slate-300 hover:text-white transition-colors"
                  title="نسخ الحكمة"
                >
                  {copiedWisdom ? <CheckCheck className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  <span className="text-[11px] font-cairo">{copiedWisdom ? translate('dash.copied') : translate('dash.share_quote')}</span>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    onClick={handlePrevWisdom}
                    className="rounded-lg p-1 text-slate-400 hover:bg-white/[0.06] hover:text-white transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
                  </button>
                  <button
                    onClick={handleNextWisdom}
                    className="rounded-lg p-1 text-slate-400 hover:bg-white/[0.06] hover:text-white transition-colors"
                  >
                    <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                  </button>
                </div>
              </div>
            </div>

            {/* Hadith Arabic Text */}
            <div className="space-y-3 py-2 text-right">
              <blockquote className="font-arabic text-lg sm:text-xl font-bold leading-relaxed text-amber-200/95">
                «{activeWisdom.arabicText}»
              </blockquote>

              <div className="text-xs font-semibold text-amber-400 font-cairo">
                — {activeWisdom.sourceArabic}
              </div>
            </div>
          </div>

          {/* Explanation Box */}
          <div className="mt-4 rounded-2xl border border-white/[0.06] bg-[#0D1117]/60 p-4">
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-cairo">
              {wisdomTranslation.text}
            </p>
            {wisdomTranslation.explanation && (
              <p className="text-[11px] text-slate-400 mt-2 border-t border-white/[0.04] pt-2 font-cairo">
                💡 {wisdomTranslation.explanation}
              </p>
            )}
          </div>
        </div>

        {/* Card 2: Daily Quran Ayah & Irfani Reflection (Mulla Sadra / Tabatabai) */}
        <div className="lg:col-span-6 rounded-3xl border border-white/[0.08] bg-[#161B22] p-6 sm:p-7 relative overflow-hidden shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-4 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <BookOpen className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-cairo text-sm font-bold text-white">
                    {translate('dash.daily_ayah_title')}
                  </h3>
                  <span className="text-[10px] text-emerald-400 font-cairo">
                    تدبر قرآني ونفحات من حكمة العرفاء
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyAyah}
                  className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-xs text-slate-300 hover:text-white transition-colors"
                  title="نسخ الآية والنفحة"
                >
                  {copiedAyah ? <CheckCheck className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  <span className="text-[11px] font-cairo">{copiedAyah ? translate('dash.copied') : translate('dash.share_quote')}</span>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    onClick={handlePrevAyah}
                    className="rounded-lg p-1 text-slate-400 hover:bg-white/[0.06] hover:text-white transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
                  </button>
                  <button
                    onClick={handleNextAyah}
                    className="rounded-lg p-1 text-slate-400 hover:bg-white/[0.06] hover:text-white transition-colors"
                  >
                    <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                  </button>
                </div>
              </div>
            </div>

            {/* Ayah Quranic Text */}
            <div className="space-y-3 py-2 text-right rtl:text-right ltr:text-left">
              <blockquote className="font-arabic text-lg sm:text-xl font-bold leading-relaxed text-emerald-300">
                ﴿{activeAyah.ayahArabic}﴾
              </blockquote>

              {language !== 'ar' && ayahTranslation?.ayahText && (
                <p className="text-xs sm:text-sm text-slate-300 italic leading-relaxed">
                  "{ayahTranslation.ayahText}"
                </p>
              )}

              <div className="text-xs font-semibold text-emerald-400 font-cairo">
                — {ayahTranslation?.surah || activeAyah.surahArabic}
              </div>
            </div>
          </div>

          {/* Irfani Reflection */}
          <div className="mt-4 rounded-2xl border border-amber-500/20 bg-amber-500/[0.04] p-4">
            <div className="flex items-center gap-1.5 text-amber-300 text-xs font-bold font-cairo mb-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <span>{translate('dash.irfani_insight')} • {ayahTranslation?.scholar || activeAyah.irfaniScholarArabic}</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-cairo font-medium">
              {ayahTranslation?.irfaniReflection || activeAyah.irfaniReflectionArabic}
            </p>
          </div>
        </div>
      </div>

      {/* 4. QUICK TASBIH & MURAQABA ACCESS */}
      <div className="rounded-3xl border border-white/[0.08] bg-gradient-to-r from-[#161B22] to-[#12161C] p-6 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <CircleDot className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-cairo text-base font-bold text-white">
              {translate('muraqaba.tool_title')}
            </h4>
            <p className="text-xs text-slate-400 font-cairo mt-0.5">
              تسبيح فاطمة الزهراء (ع)، مناجاة الصحيفة السجادية، وتفقد الجوارح.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={handleQuickPresence}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20 transition-colors text-xs font-bold font-cairo"
          >
            <Eye className="h-4 w-4" />
            <span>{justCheckedIn ? 'تم توثيق الحضور!' : 'وقفة حضور سريعة'}</span>
          </button>

          <button
            onClick={onNavigateToMuraqaba}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-black hover:bg-emerald-400 transition-colors text-xs font-bold font-cairo shadow-lg shadow-emerald-950/40"
          >
            <CircleDot className="h-4 w-4" />
            <span>فتح المسبحة والمناجاة</span>
          </button>
        </div>
      </div>

      {/* In-App Confirmation Modal for Restarting from Day 1 */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div 
            onClick={() => setIsResetConfirmOpen(false)}
            className="fixed inset-0 bg-black/85 backdrop-blur-md" 
          />

          <div 
            dir={direction}
            className="relative w-full max-w-md rounded-3xl border border-rose-500/30 bg-[#161B22] p-6 sm:p-7 shadow-2xl shadow-rose-950/50 text-slate-100 font-cairo space-y-5"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">
                  {language === 'ar' ? 'تأكيد إعادة البدء من اليوم الأول' : 'Confirm Restart from Day 1'}
                </h3>
                <p className="text-xs text-slate-400">
                  {language === 'ar' ? 'تصفير تقدم المسار الحالي والبدء من جديد' : 'Reset progress and start anew'}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 space-y-2">
              <div className="text-[11px] text-slate-400">
                {language === 'ar' ? 'المسار المستهدف:' : 'Target Track:'}
              </div>
              <div className="text-sm font-bold text-emerald-400">
                {(trackToReset || program).title}
              </div>
              <div className="text-xs text-slate-400">
                {language === 'ar' ? `الوضع الحالي: اليوم ${(trackToReset || program).currentDay} من ٤٠` : `Current status: Day ${(trackToReset || program).currentDay} of 40`}
              </div>
            </div>

            <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-3.5 text-xs text-slate-200 leading-relaxed space-y-1.5">
              <div className="font-semibold text-rose-300">
                {language === 'ar' ? '⚠️ ماذا سيحدث عند التأكيد؟' : '⚠️ What will happen upon confirmation?'}
              </div>
              <p className="text-[11px] text-slate-300">
                {language === 'ar'
                  ? '• إعادة اليوم إلى اليوم الأول (اليوم ١ من ٤٠) وتصفير نسبة الإنجاز لهذا المسار إلى ٠٪.'
                  : '• Day resets to Day 1 of 40 with 0% completion for this track.'}
              </p>
              <p className="text-[11px] text-slate-300">
                {language === 'ar'
                  ? '• تصفير عداد السبحة ومشارطة اليوم الجديد لهذا المسار.'
                  : '• Tasbih counter and daily intention reset for this track.'}
              </p>
              <p className="text-[11px] text-emerald-300/90 font-medium">
                {language === 'ar'
                  ? '✓ كل كتاباتك وملاحظاتك في الكشكول وسجل الكفارات السابقة وباقي المسارات تبقى محفوظة بأمان.'
                  : '✓ All your Kashkul reflections, other parallel tracks, and past remedies remain safely preserved.'}
              </p>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsResetConfirmOpen(false);
                  setTrackToReset(null);
                }}
                className="px-4 py-2.5 rounded-xl border border-white/[0.1] bg-white/[0.05] text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/[0.1] transition-colors"
              >
                {translate('common.cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetId = (trackToReset || program).id;
                  resetTrackToDayOne(targetId);
                  setIsResetConfirmOpen(false);
                  setTrackToReset(null);
                }}
                className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold shadow-lg shadow-rose-950/40 transition-colors flex items-center justify-center gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{language === 'ar' ? 'نعم، أعد البدء من اليوم ١' : 'Yes, Restart Day 1'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
