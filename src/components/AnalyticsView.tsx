import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { DayLog, DayStatus, MoodType, KashkulEntry, SelectedRemedy } from '../types';
import { REMEDY_OPTIONS } from '../data/challenges';
import { 
  Grid, 
  Sparkles, 
  CheckCircle, 
  AlertCircle, 
  ShieldCheck, 
  Download, 
  Search, 
  BookOpen, 
  Calendar, 
  Heart, 
  Flame, 
  X, 
  Clock,
  Compass,
  Plus,
  Trash2,
  Tag,
  PenTool,
  Filter,
  Smile,
  Edit2,
  History,
  AlertTriangle,
  Check,
  Moon,
  Sun,
  Eye,
  Layers,
  HeartHandshake
} from 'lucide-react';

interface AnalyticsViewProps {
  onOpenMuhasabaForDay?: (dayNumber: number, programId?: string) => void;
  onOpenPillarForDay?: (pillar: 'musharata' | 'muraqaba' | 'muhasaba' | 'muaqaba', dayNumber: number, programId?: string) => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ 
  onOpenMuhasabaForDay,
  onOpenPillarForDay
}) => {
  const { 
    translate, 
    language, 
    direction, 
    program, 
    activeChallenge,
    sealMusharata,
    recordMuraqabaCheckIn,
    addMuraqabaEntry,
    deleteMuraqabaEntry,
    applyMercyRemedy, 
    kashkulEntries,
    addKashkulEntry,
    updateKashkulEntry,
    deleteKashkulEntry,
    sinsList,
    remediesHistoryList,
    toggleDayRemedyItem,
    deleteDayRemedyItem,
    editDayRemedyItem,
    clearAllRemediesHistory,
    activePrograms,
    activeProgramId,
    switchActiveProgram,
    clearAllKashkulEntries
  } = useApp();

  const [selectedTrackId, setSelectedTrackId] = useState<string>(activeProgramId);
  const [selectedDay, setSelectedDay] = useState<DayLog | null>(null);
  const [repairRemedyId, setRepairRemedyId] = useState('istighfar_100');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMood, setFilterMood] = useState<string>('all');
  const [showClearKashkulConfirm, setShowClearKashkulConfirm] = useState(false);

  // Active viewed program for matrix & analytics
  const viewedProgram = activePrograms.find(p => p.id === selectedTrackId) || program;

  // Active selected day log synchronized with the program state
  const activeDayLog = useMemo(() => {
    if (!selectedDay) return null;
    return viewedProgram.logs[selectedDay.dayNumber] || selectedDay;
  }, [selectedDay, viewedProgram]);

  // Selected Day Inline Editing State
  const [dayMusharataText, setDayMusharataText] = useState('');
  const [isEditingMusharata, setIsEditingMusharata] = useState(false);
  const [dayMuraqabaNote, setDayMuraqabaNote] = useState('');
  const [dayMuraqabaOrgan, setDayMuraqabaOrgan] = useState<string>('presence');
  const [daySavedToast, setDaySavedToast] = useState<string | null>(null);

  // Sync day editing inputs when activeDayLog changes
  useEffect(() => {
    if (activeDayLog) {
      setDayMusharataText(activeDayLog.intentionAffirmation || activeChallenge.focusPillars.defaultMusharataPrompt);
      setDayMuraqabaNote('');
      setIsEditingMusharata(false);
    }
  }, [activeDayLog?.dayNumber, activeChallenge.focusPillars.defaultMusharataPrompt]);


  // Kashkul Add Note Modal / Form state
  const [showAddNote, setShowAddNote] = useState(false);
  const [editingKashkulId, setEditingKashkulId] = useState<string | null>(null);
  
  // Slips & Remedies History Modal / Form state
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [editingHistoryId, setEditingHistoryId] = useState<string | null>(null);
  const [editingHistoryTitle, setEditingHistoryTitle] = useState('');
  const [editingHistoryDetails, setEditingHistoryDetails] = useState('');
  const [editingHistoryProgramId, setEditingHistoryProgramId] = useState('');
  const [editingHistoryDayNumber, setEditingHistoryDayNumber] = useState<number>(0);
  const [editingHistoryRemedyId, setEditingHistoryRemedyId] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteMood, setNoteMood] = useState<MoodType>('peaceful');
  const [noteTags, setNoteTags] = useState('');
  const [noteDayNumber, setNoteDayNumber] = useState<number>(viewedProgram.currentDay);
  const [highlightedNoteId, setHighlightedNoteId] = useState<string | null>(null);
  const [kashkulToast, setKashkulToast] = useState<string | null>(null);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [kashkulToDelete, setKashkulToDelete] = useState<KashkulEntry | null>(null);

  // Stats for the viewed program
  const allLogs = Object.values(viewedProgram.logs) as DayLog[];

  // Unified 40-day metrics matching HomeDashboard circular gauge
  const { completedDays, percent, daysRemaining } = useMemo(() => {
    const logs = Object.values(viewedProgram.logs || {}) as DayLog[];
    const comp = logs.filter(
      (l) => l.status === 'completed' || l.status === 'slipped_remedied'
    ).length;
    const p = Math.round((comp / 40) * 100);
    const left = Math.max(0, 40 - comp);
    return { completedDays: comp, percent: p, daysRemaining: left };
  }, [viewedProgram]);

  const completedCount = completedDays;

  // Real dynamic count of completed remedies across active & viewed program
  const completedRemediesCount = useMemo(() => {
    let count = 0;
    const targetPrograms = activePrograms && activePrograms.length > 0 ? activePrograms : [program];
    targetPrograms.forEach(prog => {
      Object.values(prog.logs || {}).forEach((log: DayLog) => {
        if (log.selectedRemedies && log.selectedRemedies.length > 0) {
          count += log.selectedRemedies.filter((r: SelectedRemedy) => r.completed).length;
        } else if (log.remedyCompleted || log.status === 'slipped_remedied') {
          count += 1;
        }
      });
    });
    return count;
  }, [activePrograms, program]);

  const totalPauses = allLogs.reduce(
    (acc, l) => acc + (l.muraqabaCheckInsCount || 0), 
    0
  );

  // Calculate longest steadfast streak
  let currentRun = 0;
  let longestStreak = 0;
  for (let d = 1; d <= 40; d++) {
    const l = viewedProgram.logs[d];
    if (l && (l.status === 'completed' || l.status === 'slipped_remedied')) {
      currentRun++;
      if (currentRun > longestStreak) longestStreak = currentRun;
    } else if (d < viewedProgram.currentDay) {
      currentRun = 0;
    }
  }
  if (longestStreak === 0 && completedCount > 0) longestStreak = completedCount;

  const handleRepairDay = () => {
    if (!activeDayLog) return;
    const matchedSin = sinsList.find(s => s.id.toString() === repairRemedyId);
    const remedyTitle = matchedSin ? `${matchedSin.sin}: ${matchedSin.punishment}` : undefined;
    applyMercyRemedy(activeDayLog.dayNumber, repairRemedyId, remedyTitle, viewedProgram.id);
    setDaySavedToast(language === 'ar' ? 'تم جبر وتدارك هذا اليوم بالكفارة بنجاح ✨' : 'Day repaired with remedy ✨');
    setTimeout(() => setDaySavedToast(null), 3000);
  };

  const handleSaveDayMusharata = () => {
    if (!activeDayLog) return;
    sealMusharata(dayMusharataText.trim(), activeDayLog.dayNumber, viewedProgram.id);
    setIsEditingMusharata(false);
    setDaySavedToast(language === 'ar' ? 'تم حفظ وتثبيت مشارطة وعهد هذا اليوم بنجاح ✨' : 'Morning intention saved ✨');
    setTimeout(() => setDaySavedToast(null), 3000);
  };

  const handleAddDayMuraqabaPause = () => {
    if (!activeDayLog || !dayMuraqabaNote.trim()) return;
    addMuraqabaEntry({
      note: dayMuraqabaNote.trim(),
      organ: dayMuraqabaOrgan,
      dayNumber: activeDayLog.dayNumber,
      programId: viewedProgram.id,
    });
    setDayMuraqabaNote('');
    setDaySavedToast(language === 'ar' ? 'تمت إضافة وقفة المراقبة لهذا اليوم بنجاح ✨' : 'Mindful pause recorded ✨');
    setTimeout(() => setDaySavedToast(null), 3000);
  };

  const handleOpenAddNote = () => {
    setEditingKashkulId(null);
    setNoteTitle('');
    setNoteContent('');
    setNoteTags('');
    setNoteDayNumber(program.currentDay);
    setShowAddNote(true);
    setTimeout(() => {
      document.getElementById('kashkul-input-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      document.getElementById('kashkul-content-textarea')?.focus();
    }, 100);
  };

  const handleStartEditKashkul = (entry: KashkulEntry) => {
    setEditingKashkulId(entry.id);
    setNoteTitle(entry.title || '');
    setNoteContent(entry.content);
    setNoteMood(entry.mood || 'peaceful');
    setNoteTags(entry.tags ? entry.tags.join(', ') : '');
    setNoteDayNumber(entry.dayNumber || program.currentDay);
    setShowAddNote(true);
    setTimeout(() => {
      document.getElementById('kashkul-input-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      document.getElementById('kashkul-content-textarea')?.focus();
    }, 100);
  };

  const handleCancelNoteForm = () => {
    setNoteTitle('');
    setNoteContent('');
    setNoteTags('');
    setEditingKashkulId(null);
    setShowAddNote(false);
  };

  const handleCreateKashkulNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim()) return;

    const tagsArray = noteTags
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    if (editingKashkulId) {
      updateKashkulEntry(editingKashkulId, {
        title: noteTitle.trim() || undefined,
        content: noteContent.trim(),
        mood: noteMood,
        tags: tagsArray,
        dayNumber: noteDayNumber,
      });

      handleCancelNoteForm();
      setKashkulToast(language === 'ar' ? 'تم تعديل الخاطرة بنجاح ✨' : 'Journal entry updated successfully ✨');
      setTimeout(() => setKashkulToast(null), 3000);
    } else {
      const newId = addKashkulEntry({
        title: noteTitle.trim() || undefined,
        content: noteContent.trim(),
        mood: noteMood,
        tags: tagsArray,
        dayNumber: noteDayNumber,
      });

      handleCancelNoteForm();

      if (newId) {
        setHighlightedNoteId(newId);
        setKashkulToast(language === 'ar' ? 'تم توثيق الخاطرة في كشكولك الروحي بنجاح ✨' : 'Note added to your journal ✨');
        setTimeout(() => {
          const el = document.getElementById(`kashkul-${newId}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 150);

        setTimeout(() => {
          setHighlightedNoteId(null);
          setKashkulToast(null);
        }, 6000);
      }
    }
  };

  // Filter combined Kashkul entries & Muhasaba notes
  const filteredKashkul = kashkulEntries.filter((entry) => {
    const matchesSearch = searchQuery === '' || 
      (entry.title && entry.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
      entry.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (entry.tags && entry.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())));
    
    const matchesMood = filterMood === 'all' || entry.mood === filterMood;
    return matchesSearch && matchesMood;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6 pb-24" dir={direction}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <h2 className="font-cairo text-2xl sm:text-3xl font-extrabold text-white">
            {translate('analytics.title')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl font-cairo">
            {translate('analytics.subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAddNote(true)}
            className="flex items-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2.5 text-xs font-bold text-black shadow-lg shadow-emerald-950/40 transition-all shrink-0 font-cairo"
          >
            <Plus className="h-4 w-4" />
            <span>{language === 'ar' ? 'تدوين خاطرة جديدة' : 'New Kashkul Note'}</span>
          </button>
        </div>
      </div>

      {/* Multi-Masar Switcher Tabs if multiple tracks exist */}
      {activePrograms.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 p-3.5 rounded-2xl bg-[#161B22] border border-white/[0.08] font-cairo">
          <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5 ltr:mr-2 rtl:ml-2">
            <Sparkles className="h-4 w-4" />
            <span>{language === 'ar' ? 'اختر المسار لعرض إحصائياته:' : 'Select Masar track to analyze:'}</span>
          </span>
          {activePrograms.map((p) => {
            const isSelected = p.id === viewedProgram.id;
            const pLogs = Object.values(p.logs) as DayLog[];
            const pCompleted = pLogs.filter(l => l.status === 'completed' || l.status === 'slipped_remedied').length;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedTrackId(p.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  isSelected
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 font-extrabold'
                    : 'bg-[#0D1117] text-slate-300 border border-white/[0.06] hover:bg-white/[0.06]'
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${isSelected ? 'bg-slate-950' : 'bg-emerald-400'}`} />
                <span>{p.title}</span>
                <span className="text-[10px] font-mono opacity-80">({pCompleted}/40)</span>
              </button>
            );
          })}
        </div>
      )}

      {/* 1. THE 40-DAY MATRIX (8x5 GRID) */}
      <div className="rounded-3xl border border-white/[0.08] bg-[#161B22] p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/[0.06] pb-4 mb-6">
          <div>
            <h3 className="font-cairo text-base font-bold text-white flex items-center gap-2">
              <Grid className="h-5 w-5 text-emerald-400" />
              <span>{translate('analytics.matrix_title')}</span>
              <span className="text-xs text-emerald-300 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-lg">
                {viewedProgram.title}
              </span>
            </h3>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <p className="text-xs text-slate-400 font-cairo">
                {translate('dash.day_progress', { current: viewedProgram.currentDay, total: 40 })}
              </p>
              <span className="h-1 w-1 rounded-full bg-slate-600" />
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-bold font-cairo text-[11px]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>{percent}% {translate('dash.journey_complete')}</span>
                <span>•</span>
                <span>{daysRemaining} {translate('dash.days_left')}</span>
              </span>
            </div>
          </div>

          {/* Color Legend */}
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300 font-cairo">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-amber-400 border border-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
              <span>{language === 'ar' ? 'اليوم الحالي' : 'Current Day'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-emerald-500 border border-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              <span>{translate('analytics.legend_completed')}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-amber-500 border border-amber-400" />
              <span>{translate('analytics.legend_remedied')}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-red-500 border border-red-400" />
              <span>{translate('analytics.legend_unremedied')}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-slate-900 border border-dashed border-amber-400" />
              <span>{language === 'ar' ? 'لم يتم التسجيل (فائت)' : 'No Input (Missed)'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-slate-800 border border-white/[0.08]" />
              <span>{translate('analytics.legend_pending')}</span>
            </div>
          </div>
        </div>

        {/* 8 Columns x 5 Rows Grid */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
          {Array.from({ length: 40 }, (_, i) => i + 1).map((dayNumber) => {
            const dayLog = viewedProgram.logs[dayNumber];
            const isToday = dayNumber === viewedProgram.currentDay;
            const isCompleted = dayLog?.status === 'completed';
            const isRemedied = dayLog?.status === 'slipped_remedied';
            const isSlippedUnremedied = dayLog?.status === 'slipped_unremedied';
            const isPast = dayNumber < viewedProgram.currentDay;
            const isMissed = (dayLog?.status === 'missed') || (isPast && !isCompleted && !isRemedied && !isSlippedUnremedied && !dayLog?.muhasabaCompleted);

            let cellBg = 'bg-[#0D1117] border-white/[0.06] text-slate-500';
            if (isToday) {
              cellBg = 'bg-amber-400/15 border-amber-400 text-amber-300 ring-2 ring-amber-400/40 shadow-lg shadow-amber-950/40';
            } else if (isCompleted) {
              cellBg = 'bg-emerald-500/15 border-emerald-500/60 text-emerald-300 shadow-md shadow-emerald-950/30';
            } else if (isRemedied) {
              cellBg = 'bg-amber-500/15 border-amber-500/60 text-amber-300 shadow-md shadow-amber-950/30';
            } else if (isSlippedUnremedied) {
              cellBg = 'bg-red-500/15 border-red-500/60 text-red-300 animate-pulse';
            } else if (isMissed) {
              cellBg = 'bg-slate-900/90 border border-dashed border-amber-500/40 text-amber-200/90 hover:border-amber-400/80';
            }

            return (
              <button
                key={dayNumber}
                onClick={() => {
                  if (dayLog) {
                    setSelectedDay(dayLog);
                  } else {
                    setSelectedDay({
                      dayNumber,
                      date: new Date(new Date(viewedProgram.startDate || Date.now()).getTime() + (dayNumber - 1) * 86400000).toISOString().split('T')[0],
                      status: isMissed ? 'missed' : 'pending',
                      musharataCompleted: false,
                      muraqabaCheckInsCount: 0,
                      muhasabaCompleted: false,
                      performanceGrade: 'excellent',
                      ratings: { intentionKept: 5, vigilanceMaintained: 5, innerPeace: 5 },
                      remedyRequired: false,
                      remedyCompleted: false
                    });
                  }
                }}
                className={`relative flex flex-col items-center justify-between p-3 rounded-2xl border transition-all hover:scale-105 active:scale-95 text-center ${cellBg}`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-[10px] font-mono opacity-60">D{dayNumber}</span>
                  {isToday && <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />}
                  {isCompleted && !isToday && <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />}
                  {isRemedied && !isToday && <Sparkles className="h-3.5 w-3.5 text-amber-400" />}
                  {isSlippedUnremedied && !isToday && <AlertCircle className="h-3.5 w-3.5 text-red-400" />}
                  {isMissed && !isToday && <Clock className="h-3.5 w-3.5 text-amber-400/80" />}
                </div>

                <span className="font-cairo text-lg font-bold my-1">
                  {dayNumber}
                </span>

                <span className="text-[9px] font-medium opacity-85 capitalize line-clamp-1 font-cairo">
                  {isToday 
                    ? (language === 'ar' ? 'اليوم الحالي' : 'Today')
                    : isCompleted 
                    ? (language === 'ar' ? 'وفاء' : 'Pure')
                    : isRemedied 
                    ? (language === 'ar' ? 'تدارك' : 'Remedied')
                    : isSlippedUnremedied
                    ? (language === 'ar' ? 'يحتاج تدارك' : 'Needs Repair')
                    : isMissed
                    ? (language === 'ar' ? 'لم يُسجل' : 'No Input')
                    : (language === 'ar' ? 'قادم' : 'Pending')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. MERCY POLICY CARD & SPIRITUAL STATS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Islamic Mercy & Recovery Policy Card */}
        <div className="lg:col-span-7 rounded-3xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-[#161B22] to-[#0D1117] p-6 sm:p-8 relative overflow-hidden shadow-xl">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/20 border border-amber-500/30 text-amber-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-cairo text-base font-bold text-white">
                {translate('analytics.mercy_policy_title')}
              </h4>
              <span className="font-amiri text-xs text-amber-300">
                «إِنَّ الْحَسَنَاتِ يُذْهِبْنَ السَّيِّئَاتِ»
              </span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4 font-cairo">
            {translate('analytics.mercy_policy_desc')}
          </p>

          <div className="rounded-2xl border border-white/[0.06] bg-[#0D1117]/70 p-4 flex items-center justify-between text-xs text-amber-200 font-cairo">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <span>{translate('analytics.stat_remedies')}:</span>
            </div>
            <span className="font-mono text-sm font-bold text-amber-300">
              {completedRemediesCount} {language === 'ar' ? 'كفارات وتداركات' : 'Remedies'}
            </span>
          </div>

          <button
            onClick={() => setShowHistoryModal(true)}
            className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 hover:bg-[#1f1e18] transition-colors text-xs font-bold text-amber-300 font-cairo shadow-lg shadow-amber-950/20"
          >
            <History className="h-4 w-4 text-amber-400" />
            <span>{language === 'ar' ? 'عرض سجل وتاريخ الكفارات والتدارك' : 'View Slips & Remedies History'}</span>
          </button>
        </div>

        {/* Growth Stats Overview - Synchronized with Main Page circle & days left */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-3">
          {/* Card 1: Days Left & Circle Percentage (Matching Main Dashboard Circle) */}
          <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-[#161B22] to-[#0D1117] p-5 flex flex-col justify-between col-span-2 sm:col-span-1 shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-emerald-300 font-cairo">
                {translate('dash.days_left')}
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {percent}%
              </span>
            </div>
            <div className="my-2 flex items-baseline gap-1.5">
              <span className="font-cairo text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                {daysRemaining}
              </span>
              <span className="text-xs text-emerald-300 font-cairo font-bold">
                {translate('dash.days_left')}
              </span>
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-400 font-cairo">
              <span>{completedDays}/40 {language === 'ar' ? 'منجز' : 'completed'}</span>
              <span>{language === 'ar' ? `اليوم ${viewedProgram.currentDay}` : `Day ${viewedProgram.currentDay}`}</span>
            </div>
          </div>

          {/* Card 2: Completed Days in 40-Day Continuum */}
          <div className="rounded-3xl border border-white/[0.08] bg-[#161B22] p-5 flex flex-col justify-between col-span-2 sm:col-span-1">
            <span className="text-[11px] font-semibold text-slate-400 font-cairo">
              {translate('analytics.stat_streak')}
            </span>
            <div className="my-2 flex items-baseline gap-1">
              <span className="font-cairo text-3xl font-extrabold text-emerald-400">
                {completedDays}
              </span>
              <span className="text-xs text-slate-400 font-cairo">{translate('common.days')}</span>
            </div>
            <span className="text-[10px] text-emerald-300 font-medium font-cairo">
              {language === 'ar' ? 'مسيرة ٤٠ يوماً' : '40-Day Continuum'}
            </span>
          </div>

          {/* Card 3: Daily Muraqaba Pauses */}
          <div className="rounded-3xl border border-white/[0.08] bg-[#161B22] p-5 flex flex-col justify-between">
            <span className="text-[11px] font-semibold text-slate-400 font-cairo">
              {translate('analytics.stat_checkins')}
            </span>
            <div className="my-2 flex items-baseline gap-1">
              <span className="font-cairo text-3xl font-extrabold text-amber-400">
                {totalPauses}
              </span>
              <span className="text-xs text-slate-400 font-cairo">{language === 'ar' ? 'وقفة' : 'Pauses'}</span>
            </div>
            <span className="text-[10px] text-amber-300 font-medium font-cairo">
              {language === 'ar' ? 'مراقبة يومية' : 'Daily Muraqaba'}
            </span>
          </div>

          {/* Card 4: Kashkul Reflections Count */}
          <div className="rounded-3xl border border-white/[0.08] bg-[#161B22] p-5 flex flex-col justify-between">
            <span className="text-[11px] font-semibold text-slate-400 font-cairo">
              {translate('analytics.stat_journal_entries')}
            </span>
            <div className="my-2 flex items-baseline gap-1">
              <span className="font-cairo text-3xl font-extrabold text-white">
                {kashkulEntries.length}
              </span>
              <span className="text-xs text-slate-400 font-cairo">
                {language === 'ar' ? 'خاطرة' : 'Notes'}
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-cairo">
              {language === 'ar' ? 'تدوينات الكشكول' : 'Kashkul entries'}
            </span>
          </div>
        </div>
      </div>

      {/* 3. KASHKUL ARCHIVE (DIARY & SPATIAL REFLECTION LOGS) */}
      <div className="rounded-3xl border border-white/[0.08] bg-[#161B22] p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-5 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-cairo text-lg font-bold text-white flex items-center gap-2">
                <span>{translate('analytics.journal_archive_title')}</span>
                <span className="text-xs text-emerald-400 font-normal">({kashkulEntries.length})</span>
              </h3>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <p className="text-xs text-slate-400 font-cairo">
                  {language === 'ar' ? 'دفتر الخلوات واليوميات والخواطر الروحية في أي وقت' : 'Private Spiritual Journal & Reflections'}
                </p>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-cairo">
                  {daysRemaining} {translate('dash.days_left')} ({percent}%)
                </span>
              </div>
            </div>
          </div>

          {/* Search bar & Add button */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute top-2.5 left-3 rtl:left-auto rtl:right-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={language === 'ar' ? 'بحث في التدوينات والوسوم...' : 'Search entries...'}
                className="w-full rounded-xl border border-white/[0.08] bg-[#0D1117] px-9 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none font-cairo"
              />
            </div>
            <button
              onClick={handleOpenAddNote}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 text-black text-xs font-bold hover:bg-emerald-400 transition-all font-cairo shrink-0 shadow-lg shadow-emerald-950/30"
            >
              <Plus className="h-4 w-4" />
              <span>تدوين خاطرة</span>
            </button>
            <button
              onClick={() => setShowClearKashkulConfirm(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold hover:bg-rose-500/20 transition-all font-cairo shrink-0"
              title="حذف جميع التدوينات"
            >
              <Trash2 className="h-4 w-4" />
              <span>{language === 'ar' ? 'حذف الكل' : 'Clear All'}</span>
            </button>
          </div>
        </div>

        {/* Clear All Kashkul Confirmation Modal */}
        {showClearKashkulConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="relative w-full max-w-md rounded-3xl border border-rose-500/30 bg-[#161B22] p-6 text-slate-100 space-y-4 font-cairo shadow-2xl">
              <div className="flex items-center gap-3 text-rose-400">
                <AlertTriangle className="h-6 w-6 shrink-0" />
                <h3 className="text-base font-bold text-white">
                  {language === 'ar' ? 'تأكيد حذف جميع تدوينات الكشكول' : 'Confirm Clear All Kashkul Notes'}
                </h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-cairo">
                {language === 'ar' 
                  ? 'هل أنت متأكد تماماً من رغبتك في حذف كافة الخواطر والتدوينات الروحية في الكشكول؟ لا يمكن التراجع عن هذا الإجراء بعد تنفيذه.' 
                  : 'Are you sure you want to delete all Kashkul notes? This action cannot be undone.'}
              </p>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowClearKashkulConfirm(false)}
                  className="px-4 py-2 rounded-xl text-xs font-cairo text-slate-400 hover:text-white"
                >
                  {language === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearAllKashkulEntries();
                    setShowClearKashkulConfirm(false);
                    setKashkulToast(language === 'ar' ? 'تم حذف جميع تدوينات الكشكول بنجاح.' : 'All Kashkul notes cleared successfully.');
                  }}
                  className="px-5 py-2 rounded-xl bg-rose-500 text-white text-xs font-bold hover:bg-rose-400 transition-all shadow-lg shadow-rose-950/40"
                >
                  {language === 'ar' ? 'نعم، حذف الكل' : 'Yes, Delete All'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Kashkul Success Toast */}
        {kashkulToast && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 text-xs font-bold flex items-center justify-between font-cairo animate-bounce">
            <span className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-400" />
              <span>{kashkulToast}</span>
            </span>
            <button onClick={() => setKashkulToast(null)} className="text-emerald-400 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Add Note Modal/Card */}
        {showAddNote && (
          <form 
            id="kashkul-input-form"
            onSubmit={handleCreateKashkulNote} 
            className="mb-6 rounded-3xl border-2 border-emerald-500/60 bg-[#0D1117] p-6 space-y-4 font-cairo shadow-2xl ring-4 ring-emerald-500/10 animate-in fade-in zoom-in-95 duration-200"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <span className="text-sm font-bold text-emerald-300 flex items-center gap-2">
                <PenTool className="h-4 w-4" />
                <span>{editingKashkulId ? (language === 'ar' ? 'تعديل تدوينة الكشكول الروحي' : 'Edit Journal Note') : (language === 'ar' ? 'تدوين في الكشكول الروحي (متاح في أي وقت)' : 'New Kashkul Note')}</span>
              </span>
              <button
                type="button"
                onClick={handleCancelNoteForm}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="عنوان التدوينة أو الخاطرة (اختياري)"
                className="w-full rounded-xl border border-white/[0.1] bg-[#161B22] p-3 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 shrink-0">مرتبط باليوم:</span>
                <input
                  type="number"
                  min="1"
                  max="40"
                  value={noteDayNumber}
                  onChange={(e) => setNoteDayNumber(parseInt(e.target.value) || program.currentDay)}
                  className="w-20 rounded-xl border border-white/[0.1] bg-[#161B22] p-3 text-xs text-white font-mono focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <textarea
              id="kashkul-content-textarea"
              required
              rows={4}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="اكتب هنا ما يفيض به قلبك في خلوتك، عثرة تتوب منها، أو نفحة إيمانية ترغب بتخليدها..."
              className="w-full rounded-xl border border-white/[0.1] bg-[#161B22] p-3 text-xs text-white focus:border-emerald-500 focus:outline-none leading-relaxed font-amiri text-sm"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={noteTags}
                onChange={(e) => setNoteTags(e.target.value)}
                placeholder="وسوم مفصولة بفاصلة (مثال: صلاة الليل، استغفار، تدبر)"
                className="w-full rounded-xl border border-white/[0.1] bg-[#161B22] p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 shrink-0">حالة القلب:</span>
                <select
                  value={noteMood}
                  onChange={(e) => setNoteMood(e.target.value as MoodType)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#161B22] p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                >
                  <option value="peaceful">طمأنينة وسكينة</option>
                  <option value="struggling">مجاهدة وتدارك</option>
                  <option value="contrite">انكسار واستغفار</option>
                  <option value="uplifted">شوق واستبشار</option>
                  <option value="distracted">تشتت وغفلة</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/[0.06]">
              <button
                type="button"
                onClick={handleCancelNoteForm}
                className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-emerald-500 text-black text-xs font-bold hover:bg-emerald-400 shadow-lg shadow-emerald-950/40"
              >
                {editingKashkulId ? (language === 'ar' ? 'حفظ التعديلات' : 'Save Changes') : (language === 'ar' ? 'حفظ في الكشكول' : 'Save in Journal')}
              </button>
            </div>
          </form>
        )}

        {/* Journal Entries List */}
        {filteredKashkul.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.06] bg-[#0D1117]/40 p-8 text-center text-xs text-slate-400 font-cairo space-y-3">
            <p>{translate('analytics.no_entries')}</p>
            <button
              onClick={handleOpenAddNote}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-bold hover:bg-emerald-500/30 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>أضف أول خاطرة في كشكولك الروحي الآن</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredKashkul.map((entry) => {
              const isHighlighted = highlightedNoteId === entry.id;
              return (
                <div
                  id={`kashkul-${entry.id}`}
                  key={entry.id}
                  className={`rounded-2xl border p-5 space-y-3 transition-all duration-300 font-cairo relative group ${
                    isHighlighted 
                      ? 'border-emerald-400 bg-emerald-950/30 ring-4 ring-emerald-500/30 shadow-2xl shadow-emerald-950/50 scale-[1.02]' 
                      : 'border-white/[0.06] bg-[#0D1117] hover:border-emerald-500/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {entry.dayNumber && (
                        <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                          {language === 'ar' ? `اليوم ${entry.dayNumber}` : `Day ${entry.dayNumber}`}
                        </span>
                      )}
                      <span className="text-xs text-slate-400 font-mono">
                        {entry.dateStr}
                      </span>
                      {isHighlighted && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500 text-black font-bold animate-pulse">
                          ✨ أضيفت للتو
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {entry.mood && (
                        <span className="text-[11px] px-2 py-0.5 rounded-lg bg-white/[0.04] text-slate-300">
                          {entry.mood === 'peaceful' ? 'طمأنينة' : entry.mood === 'struggling' ? 'مجاهدة' : entry.mood}
                        </span>
                      )}
                      <button
                        onClick={() => handleStartEditKashkul(entry)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-amber-400 transition-opacity"
                        title="تعديل الخاطرة"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setKashkulToDelete(entry)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-rose-400 transition-opacity"
                        title="حذف الخاطرة"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {entry.title && (
                    <h5 className="text-xs font-bold text-white">
                      {entry.title}
                    </h5>
                  )}

                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-amiri border-l-2 rtl:border-l-0 rtl:border-r-2 border-emerald-500/40 pl-3 rtl:pl-0 rtl:pr-3">
                    «{entry.content}»
                  </p>

                  {entry.tags && entry.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {entry.tags.map((tag, idx) => (
                        <span key={idx} className="text-[10px] px-2 py-0.5 rounded-md bg-white/[0.04] text-slate-400 border border-white/[0.06]">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected Day Details & Repair Modal */}
      {selectedDay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            onClick={() => setSelectedDay(null)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm" 
          />

          <div 
            dir={direction}
            className="relative w-full max-w-xl rounded-3xl border border-white/[0.12] bg-[#161B22] p-5 sm:p-7 shadow-2xl shadow-emerald-950/50 text-slate-100 max-h-[88vh] overflow-y-auto space-y-5"
          >
            {/* Top Close Button */}
            <button
              onClick={() => setSelectedDay(null)}
              className="absolute top-4 right-4 rtl:right-auto rtl:left-4 rounded-xl p-2 text-slate-400 hover:bg-white/[0.06] hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Notification Toast for in-modal actions */}
            {daySavedToast && (
              <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/15 p-3 text-xs font-bold text-emerald-300 font-cairo flex items-center gap-2 animate-in fade-in">
                <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>{daySavedToast}</span>
              </div>
            )}

            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 shrink-0">
                  <Calendar className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-cairo text-lg font-bold text-white">
                      {translate('dash.day_progress', { current: activeDayLog.dayNumber, total: 40 })}
                    </h3>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border font-cairo ${
                      activeDayLog.dayNumber === viewedProgram.currentDay
                        ? 'bg-amber-400/20 border-amber-400 text-amber-300'
                        : activeDayLog.status === 'completed'
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                        : activeDayLog.status === 'slipped_remedied'
                        ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                        : activeDayLog.status === 'slipped_unremedied'
                        ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                        : activeDayLog.status === 'missed' || activeDayLog.dayNumber < viewedProgram.currentDay
                        ? 'bg-slate-900 border-dashed border-amber-400/60 text-amber-300'
                        : 'bg-slate-800 border-white/[0.1] text-slate-400'
                    }`}>
                      {activeDayLog.dayNumber === viewedProgram.currentDay
                        ? (language === 'ar' ? 'اليوم الحالي' : 'Current Day')
                        : activeDayLog.status === 'completed'
                        ? (language === 'ar' ? 'مكتمل (وفاء بالعهد)' : 'Completed')
                        : activeDayLog.status === 'slipped_remedied'
                        ? (language === 'ar' ? 'مكتمل (تدارك العثرة)' : 'Remedied')
                        : activeDayLog.status === 'slipped_unremedied'
                        ? (language === 'ar' ? 'عثرة بحاجة لتدارك' : 'Needs Repair')
                        : (activeDayLog.status === 'missed' || activeDayLog.dayNumber < viewedProgram.currentDay)
                        ? (language === 'ar' ? 'لم يتم التسجيل (فائت)' : 'No Input (Missed)')
                        : (language === 'ar' ? 'قادم' : 'Pending')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">{activeDayLog.date}</p>
                </div>
              </div>
            </div>

            {/* Missed Day Info Callout */}
            {(activeDayLog.status === 'missed' || (activeDayLog.dayNumber < viewedProgram.currentDay && !activeDayLog.muhasabaCompleted && activeDayLog.status !== 'completed' && activeDayLog.status !== 'slipped_remedied')) && (
              <div className="rounded-2xl border border-amber-500/40 bg-gradient-to-r from-amber-500/10 via-[#161B22] to-[#0D1117] p-4 text-xs font-cairo text-amber-200/90 space-y-1.5 shadow-md">
                <div className="flex items-center gap-2 font-bold text-amber-300">
                  <Clock className="h-4 w-4 shrink-0" />
                  <span>{language === 'ar' ? 'تدوين وتعديل اليوم الفائت (تماماً كالصفحة الرئيسية)' : 'Log & Edit Missed Day (Same as Main Page)'}</span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-300">
                  {language === 'ar'
                    ? 'يمكنك تسجيل وتعديل أي ركن من أركان هذا اليوم (المشارطة، وقفات المراقبة، المحاسبة الليلية، أو الكفارة والتدارك) مباشرة وسيتحدث مسارك تلقائياً.'
                    : 'You can record and edit any pillar for this missed day (Musharata intention, Muraqaba pauses, Muhasaba review, or Remedy) directly.'}
                </p>
              </div>
            )}

            {/* THE FOUR PILLARS DAY SUITE (SAME AS MAIN) */}
            <div className="space-y-4 font-cairo">

              {/* PILLAR 1: MUSHARATA (Dawn Intention & Covenant) */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#0D1117] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                      <Sun className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">
                        {translate('pillar.musharata.title')} (نية وعهد اليوم)
                      </h4>
                      <span className="text-[10px] text-slate-400">
                        {activeDayLog.musharataCompleted ? (activeDayLog.musharataTime ? `تم التثبيت الساعة ${activeDayLog.musharataTime}` : 'تم العقد بنجاح') : 'لم يُعقد العهد بعد'}
                      </span>
                    </div>
                  </div>

                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                    activeDayLog.musharataCompleted
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                      : 'bg-amber-500/10 border-amber-500/20 text-amber-300'
                  }`}>
                    {activeDayLog.musharataCompleted ? 'تم العهد ✓' : 'غير مسجل'}
                  </span>
                </div>

                {/* Content / Edit Section */}
                {isEditingMusharata ? (
                  <div className="space-y-2 pt-1 animate-in fade-in">
                    <label className="text-[10px] font-medium text-slate-400 block">
                      {language === 'ar' ? 'صيغة العهد والنية لهذا اليوم:' : 'Intention affirmation for this day:'}
                    </label>
                    <textarea
                      value={dayMusharataText}
                      onChange={(e) => setDayMusharataText(e.target.value)}
                      rows={2}
                      className="w-full rounded-xl border border-white/10 bg-[#161B22] p-2.5 text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleSaveDayMusharata}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all shadow-md"
                      >
                        {language === 'ar' ? 'حفظ وتثبيت المشارطة' : 'Save Intention'}
                      </button>
                      <button
                        onClick={() => setIsEditingMusharata(false)}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white text-xs transition-all"
                      >
                        {language === 'ar' ? 'إلغاء' : 'Cancel'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3 pt-1">
                    <p className="text-xs text-slate-200 leading-relaxed italic bg-white/[0.02] p-2.5 rounded-xl border border-white/[0.04] flex-1">
                      «{activeDayLog.intentionAffirmation || activeChallenge.focusPillars.defaultMusharataPrompt}»
                    </p>
                    <div className="flex flex-col gap-1.5 shrink-0">
                      <button
                        onClick={() => setIsEditingMusharata(true)}
                        className="px-3 py-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[11px] font-bold transition-all flex items-center justify-center gap-1"
                      >
                        <Edit2 className="h-3 w-3" />
                        <span>{language === 'ar' ? 'تعديل النية' : 'Edit'}</span>
                      </button>
                      {onOpenPillarForDay && (
                        <button
                          onClick={() => {
                            setSelectedDay(null);
                            onOpenPillarForDay('musharata', activeDayLog.dayNumber, viewedProgram.id);
                          }}
                          className="px-3 py-1.5 rounded-xl border border-white/[0.08] bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 text-[11px] font-bold transition-all"
                        >
                          {language === 'ar' ? 'فتح النافذة' : 'Modal'}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* PILLAR 2: MURAQABA (Daily Mindful Pauses & Check-ins) */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#0D1117] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                      <Compass className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">
                        {translate('pillar.muraqaba.title')} (وقفات الحضور واليقظة)
                      </h4>
                      <span className="text-[10px] text-slate-400">
                        {language === 'ar' ? `${activeDayLog.muraqabaCheckInsCount || 0} وقفات مسجلة في هذا اليوم` : `${activeDayLog.muraqabaCheckInsCount || 0} pauses recorded`}
                      </span>
                    </div>
                  </div>

                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
                    {activeDayLog.muraqabaCheckInsCount || 0} وقفة
                  </span>
                </div>

                {/* List of recorded entries for this day */}
                {activeDayLog.muraqabaEntries && activeDayLog.muraqabaEntries.length > 0 && (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                    {activeDayLog.muraqabaEntries.map((mqEntry) => (
                      <div 
                        key={mqEntry.id}
                        className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white/[0.03] border border-white/[0.04] text-xs text-slate-200"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {mqEntry.time && (
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-black/40 text-slate-400 shrink-0">
                              {mqEntry.time}
                            </span>
                          )}
                          <span className="truncate">{mqEntry.note}</span>
                        </div>
                        <button
                          onClick={() => deleteMuraqabaEntry(activeDayLog.dayNumber, mqEntry.id)}
                          className="p-1 rounded text-slate-500 hover:text-rose-400 transition-colors shrink-0"
                          title="حذف هذه الوقفة"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Quick Add Muraqaba Pause */}
                <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="text"
                    value={dayMuraqabaNote}
                    onChange={(e) => setDayMuraqabaNote(e.target.value)}
                    placeholder={language === 'ar' ? 'أضف وقفة حضور أو ذكر لهذا اليوم...' : 'Add mindful note for this day...'}
                    className="flex-1 rounded-xl border border-white/10 bg-[#161B22] px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddDayMuraqabaPause();
                      }
                    }}
                  />
                  <select
                    value={dayMuraqabaOrgan}
                    onChange={(e) => setDayMuraqabaOrgan(e.target.value)}
                    className="rounded-xl border border-white/10 bg-[#161B22] px-2.5 py-1.5 text-xs text-slate-300"
                  >
                    <option value="presence">{language === 'ar' ? 'حضور قلبي عام' : 'General'}</option>
                    <option value="tongue">{language === 'ar' ? 'حفظ اللسان' : 'Tongue'}</option>
                    <option value="eye">{language === 'ar' ? 'غض البصر' : 'Eye'}</option>
                    <option value="heart">{language === 'ar' ? 'طهارة القلب' : 'Heart'}</option>
                  </select>
                  <button
                    onClick={handleAddDayMuraqabaPause}
                    disabled={!dayMuraqabaNote.trim()}
                    className="px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 font-bold text-xs transition-all shadow-md shrink-0 flex items-center justify-center gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{language === 'ar' ? 'تسجيل وقفة' : 'Add'}</span>
                  </button>
                </div>
              </div>

              {/* PILLAR 3: MUHASABA (Nightly Review & Ratings) */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#0D1117] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
                      <Moon className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">
                        {translate('pillar.muhasaba.title')} (المحاسبة والمكاشفة المسائية)
                      </h4>
                      <span className="text-[10px] text-slate-400">
                        {activeDayLog.muhasabaCompleted ? (activeDayLog.muhasabaTime ? `سُجلت في ${activeDayLog.muhasabaTime}` : 'أتممت المحاسبة بنجاح') : 'لم تُسجل المحاسبة بعد'}
                      </span>
                    </div>
                  </div>

                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                    activeDayLog.muhasabaCompleted
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                      : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-300'
                  }`}>
                    {activeDayLog.muhasabaCompleted ? 'تمت المحاسبة ✓' : 'غير مسجلة'}
                  </span>
                </div>

                {/* Ratings preview if completed */}
                {activeDayLog.muhasabaCompleted && (
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="rounded-xl border border-white/[0.06] bg-[#161B22] p-2.5 text-center">
                      <span className="text-[10px] text-slate-400 block mb-0.5">
                        {language === 'ar' ? 'الوفاء بالعهد' : 'Intention'}
                      </span>
                      <span className="text-sm font-bold text-emerald-400">
                        {activeDayLog.ratings?.intentionKept || 0}/5
                      </span>
                    </div>
                    <div className="rounded-xl border border-white/[0.06] bg-[#161B22] p-2.5 text-center">
                      <span className="text-[10px] text-slate-400 block mb-0.5">
                        {language === 'ar' ? 'يقظة المراقبة' : 'Vigilance'}
                      </span>
                      <span className="text-sm font-bold text-emerald-400">
                        {activeDayLog.ratings?.vigilanceMaintained || 0}/5
                      </span>
                    </div>
                    <div className="rounded-xl border border-white/[0.06] bg-[#161B22] p-2.5 text-center">
                      <span className="text-[10px] text-slate-400 block mb-0.5">
                        {language === 'ar' ? 'طمأنينة القلب' : 'Peace'}
                      </span>
                      <span className="text-sm font-bold text-emerald-400">
                        {activeDayLog.ratings?.innerPeace || 0}/5
                      </span>
                    </div>
                  </div>
                )}

                {/* Journal entry preview if completed */}
                {activeDayLog.journalEntry && (
                  <div className="rounded-xl border border-white/[0.04] bg-[#161B22] p-3 text-xs space-y-1">
                    <span className="font-semibold text-emerald-400 block text-[11px]">
                      {language === 'ar' ? 'خاطرة الكشكول الروحي:' : 'Kashkul Reflection:'}
                    </span>
                    <p className="italic text-slate-200">«{activeDayLog.journalEntry}»</p>
                  </div>
                )}

                {/* Launch full interactive Muhasaba Wizard button */}
                {onOpenMuhasabaForDay && (
                  <button
                    onClick={() => {
                      const targetD = activeDayLog.dayNumber;
                      setSelectedDay(null);
                      onOpenMuhasabaForDay(targetD, viewedProgram.id);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-950/40"
                  >
                    <Moon className="h-4 w-4" />
                    <span>
                      {activeDayLog.muhasabaCompleted 
                        ? (language === 'ar' ? `تعديل المحاسبة الليلية الكاملة لليوم ${activeDayLog.dayNumber}` : `Edit Full Muhasaba for Day ${activeDayLog.dayNumber}`)
                        : (language === 'ar' ? `تسجيل المحاسبة الليلية الكاملة لليوم ${activeDayLog.dayNumber}` : `Record Full Muhasaba for Day ${activeDayLog.dayNumber}`)}
                    </span>
                  </button>
                )}
              </div>

              {/* PILLAR 4: MU'AQABA & MERCY REMEDIES (Correction & Reparation) */}
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
                      <ShieldCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-amber-200">
                        {translate('pillar.muaqaba.title')} (تدارك العثرات والكفارة)
                      </h4>
                      <span className="text-[10px] text-amber-300/80">
                        «إِنَّ الْحَسَنَاتِ يُذْهِبْنَ السَّيِّئَاتِ»
                      </span>
                    </div>
                  </div>

                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    activeDayLog.status === 'slipped_remedied' || activeDayLog.remedyCompleted
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                  }`}>
                    {activeDayLog.status === 'slipped_remedied' || activeDayLog.remedyCompleted ? 'تم التدارك ✓' : 'متاح للتدارك'}
                  </span>
                </div>

                {/* Slipped details if present */}
                {activeDayLog.slipDetails && (
                  <p className="text-[11px] text-rose-300 bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-xl">
                    {language === 'ar' ? `سبب العثرة: ${activeDayLog.slipDetails}` : `Slip reason: ${activeDayLog.slipDetails}`}
                  </p>
                )}

                {/* Existing selected remedies if any */}
                {activeDayLog.selectedRemedies && activeDayLog.selectedRemedies.length > 0 && (
                  <div className="space-y-1.5">
                    {activeDayLog.selectedRemedies.map((remItem) => (
                      <div 
                        key={remItem.id || remItem.remedyId}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-[#0D1117] border border-amber-500/20 text-xs text-slate-200"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={remItem.completed}
                            onChange={(e) => toggleDayRemedyItem(activeDayLog.dayNumber, remItem.remedyId, e.target.checked, viewedProgram.id)}
                            className="h-4 w-4 rounded accent-emerald-500 cursor-pointer"
                          />
                          <span className={remItem.completed ? 'line-through opacity-60' : 'font-bold text-amber-200'}>
                            {remItem.title}
                          </span>
                        </div>
                        {remItem.punishment && (
                          <span className="text-[10px] text-slate-400 font-amiri truncate max-w-[140px]">
                            {remItem.punishment}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Remedy Selection and Repair action */}
                <div className="space-y-2 pt-1">
                  <label className="text-[10px] text-amber-300 block">
                    {language === 'ar' 
                      ? 'اختر عملاً صالحاً من جدول الشيخ طالب الساعدي أو كفارة عامة لتدارك هذا اليوم:' 
                      : 'Select a spiritual remedy to repair this day:'}
                  </label>
                  <select
                    value={repairRemedyId}
                    onChange={(e) => setRepairRemedyId(e.target.value)}
                    className="w-full rounded-xl border border-amber-500/40 bg-[#0D1117] p-2.5 text-xs text-white focus:outline-none"
                  >
                    <optgroup label="جدول الذنوب والعقوبات للشيخ طالب الساعدي">
                      {sinsList.map((item) => (
                        <option key={item.id} value={item.id.toString()}>
                          {item.sin} — {item.punishment}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="كفارات عامة">
                      {REMEDY_OPTIONS.map((remedy) => (
                        <option key={remedy.id} value={remedy.id}>
                          {translate(remedy.titleKey)}
                        </option>
                      ))}
                    </optgroup>
                  </select>

                  <button
                    onClick={handleRepairDay}
                    className="w-full rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 py-2.5 text-xs font-bold text-white shadow-lg shadow-amber-950/40 hover:brightness-110 transition-all flex items-center justify-center gap-2"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{translate('analytics.repair_action')}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end border-t border-white/[0.08] pt-4 font-cairo">
              <button
                onClick={() => setSelectedDay(null)}
                className="px-6 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.12] text-white text-xs font-bold transition-colors"
              >
                {language === 'ar' ? 'إغلاق ومتابعة' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. SLIPS & REMEDIES HISTORY LEDGER MODAL */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-3xl border border-amber-500/30 bg-[#161B22] p-6 space-y-4 shadow-2xl flex flex-col max-h-[85vh]">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
                  <History className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-cairo font-bold text-base text-white">
                    {language === 'ar' ? 'سجل تدارك العثرات والكفارات' : 'Slips & Remedies Ledger'}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-cairo">
                    {language === 'ar' ? 'أرشيف تراكمي لكافة العثرات والجهاد طوال مسيرتك الروحية' : 'Cumulative ledger of all spiritual slips and remedies across your journeys'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="rounded-xl p-1.5 hover:bg-white/[0.06] text-slate-400 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Clear History Panel */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 font-cairo">
              <span>
                {language === 'ar' ? 'تريد بدء سجل جديد وتصفير الأرشيف بالكامل؟' : 'Clear all historic items to start fresh?'}
              </span>
              <button
                onClick={() => setConfirmClearHistory(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-[11px] transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{language === 'ar' ? 'مسح السجل بالكامل' : 'Clear Ledger'}</span>
              </button>
            </div>

            {/* List Body */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {remediesHistoryList.length === 0 ? (
                <div className="text-center py-12 space-y-2 text-slate-500 font-cairo">
                  <History className="h-10 w-10 mx-auto opacity-30 text-slate-400" />
                  <p className="text-sm font-semibold">{language === 'ar' ? 'لا يوجد سجل كفارات بعد.' : 'No remedies history found.'}</p>
                  <p className="text-[10px]">{language === 'ar' ? 'عند تسجيل أي عثرة وتداركها، ستظهر هنا تلقائياً.' : 'Slipped days and remedy actions will be logged here.'}</p>
                </div>
              ) : (
                remediesHistoryList.map((item) => {
                  const isEditingThis = editingHistoryId === item.id;
                  return (
                    <div 
                      key={item.id} 
                      className={`p-4 rounded-2xl border transition-all ${
                        item.completed 
                          ? 'border-emerald-500/20 bg-emerald-500/5 hover:border-emerald-500/40' 
                          : 'border-amber-500/20 bg-amber-500/5 hover:border-amber-500/40'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 flex-1">
                          {/* Badges / Program Details */}
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-cairo border border-slate-700">
                              {language === 'ar' ? `اليوم ${item.dayNumber}` : `Day ${item.dayNumber}`}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 font-cairo border border-amber-500/20">
                              {item.programTitle}
                            </span>
                            {item.date && (
                              <span className="text-[9px] text-slate-400 font-mono">
                                {item.date}
                              </span>
                            )}
                          </div>

                          {/* Remedy Info */}
                          {isEditingThis ? (
                            <div className="space-y-2 pt-2 animate-in slide-in-from-top duration-200">
                              <div>
                                <label className="text-[10px] text-slate-400 font-cairo block mb-1">اسم الكفارة/التدارك:</label>
                                <input
                                  type="text"
                                  value={editingHistoryTitle}
                                  onChange={(e) => setEditingHistoryTitle(e.target.value)}
                                  className="w-full rounded-xl border border-white/10 bg-[#0D1117] px-3 py-2 text-xs text-white font-cairo"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] text-slate-400 font-cairo block mb-1">تفاصيل أو مبرر العثرة (اختياري):</label>
                                <textarea
                                  value={editingHistoryDetails}
                                  onChange={(e) => setEditingHistoryDetails(e.target.value)}
                                  rows={2}
                                  className="w-full rounded-xl border border-white/10 bg-[#0D1117] px-3 py-2 text-xs text-white font-cairo"
                                />
                              </div>
                              <div className="flex items-center gap-2 pt-1">
                                <button
                                  onClick={() => {
                                    editDayRemedyItem(
                                      item.programId,
                                      item.dayNumber,
                                      item.remedyId,
                                      editingHistoryTitle,
                                      editingHistoryDetails
                                    );
                                    setEditingHistoryId(null);
                                  }}
                                  className="px-3 py-1.5 rounded-lg bg-emerald-500 text-black font-bold text-[10px] font-cairo"
                                >
                                  {language === 'ar' ? 'حفظ التعديلات' : 'Save Changes'}
                                </button>
                                <button
                                  onClick={() => setEditingHistoryId(null)}
                                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white text-[10px] font-cairo"
                                >
                                  {language === 'ar' ? 'تراجع' : 'Cancel'}
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="pt-1.5 font-cairo">
                              <h5 className="font-bold text-xs text-white leading-relaxed">
                                {item.title}
                              </h5>
                              {item.punishment && (
                                <p className="text-[10px] text-amber-200 leading-normal mt-0.5 opacity-90">
                                  {language === 'ar' ? `العقوبة المحددة: ${item.punishment}` : `Punishment: ${item.punishment}`}
                                </p>
                              )}
                              {item.slipDetails && (
                                <p className="text-[10px] text-slate-400 leading-normal mt-1 border-t border-white/[0.04] pt-1 italic">
                                  {language === 'ar' ? `مبرر/تفاصيل العثرة: ${item.slipDetails}` : `Details: ${item.slipDetails}`}
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Interactive Checkbox / Check Action & Delete / Edit Controls */}
                        {!isEditingThis && (
                          <div className="flex items-center gap-1 bg-slate-900/60 p-1.5 rounded-xl border border-white/[0.04]">
                            {/* Toggle Completion */}
                            <button
                              onClick={() => toggleDayRemedyItem(item.dayNumber, item.remedyId, !item.completed, item.programId)}
                              className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-all ${
                                item.completed 
                                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' 
                                  : 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20'
                              }`}
                              title={item.completed ? 'وضع علامة غير منجز' : 'تحديد كمنجز'}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </button>

                            {/* Edit Button */}
                            <button
                              onClick={() => {
                                setEditingHistoryId(item.id);
                                setEditingHistoryTitle(item.title);
                                setEditingHistoryDetails(item.slipDetails || '');
                              }}
                              className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-all"
                              title="تعديل"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>

                            {/* Delete Button */}
                            <button
                              onClick={() => {
                                deleteDayRemedyItem(item.programId, item.dayNumber, item.id);
                              }}
                              className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 transition-all"
                              title={language === 'ar' ? 'حذف هذه الكفارة' : 'Delete remedy'}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end border-t border-white/[0.06] pt-4 font-cairo">
              <button
                onClick={() => setShowHistoryModal(false)}
                className="px-6 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold font-cairo shadow-lg shadow-amber-950/20 transition-all"
              >
                {language === 'ar' ? 'إغلاق' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In-App Confirmation Modal for Clearing All Remedies History */}
      {confirmClearHistory && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div 
            onClick={() => setConfirmClearHistory(false)}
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
                  {language === 'ar' ? 'تأكيد مسح وتصفير سجل الكفارات' : 'Confirm Clearing Remedy History'}
                </h3>
                <p className="text-xs text-slate-400">
                  {language === 'ar' ? 'مسح سجل كفارات وتدارك العثرات بالكامل' : 'Clear all historic remedy entries'}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-3.5 text-xs text-slate-200 leading-relaxed space-y-1.5">
              <div className="font-semibold text-rose-300">
                {language === 'ar' ? '⚠️ تنبيه هام:' : '⚠️ Warning:'}
              </div>
              <p className="text-[11px] text-slate-300">
                {language === 'ar'
                  ? 'سيتم مسح وتصفير كل سجل الكفارات والأعمال التداركية المسجلة في هذا المسار والمسارات السابقة. لا يمكن التراجع عن هذه الخطوة.'
                  : 'All recorded remedies and compensations across all days will be cleared. This action cannot be undone.'}
              </p>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmClearHistory(false)}
                className="px-4 py-2.5 rounded-xl border border-white/[0.1] bg-white/[0.05] text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/[0.1] transition-colors"
              >
                {translate('common.cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  clearAllRemediesHistory();
                  setConfirmClearHistory(false);
                }}
                className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold shadow-lg shadow-rose-950/40 transition-colors flex items-center justify-center gap-2"
              >
                <Trash2 className="h-4 w-4" />
                <span>{language === 'ar' ? 'نعم، امسح السجل بالكامل' : 'Yes, Clear Entire Ledger'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Kashkul Note Delete Confirmation Modal */}
      {kashkulToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-md rounded-3xl border border-rose-500/30 bg-[#161B22] p-6 space-y-4 shadow-2xl font-cairo">
            <div className="flex items-start gap-3.5 text-rose-400">
              <div className="p-2.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 shrink-0">
                <AlertTriangle className="h-6 w-6 text-rose-400" />
              </div>
              <div>
                <h4 className="font-bold text-base text-white">
                  {language === 'ar' ? 'تأكيد حذف الخاطرة من الكشكول الروحي' : 'Confirm Kashkul Note Deletion'}
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  {language === 'ar' ? 'هل أنت متأكد من رغبتك في حذف هذه الخاطرة نهائياً من سجل يومياتك؟' : 'Are you sure you want to permanently remove this spiritual reflection note?'}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-black/50 border border-white/[0.06] text-xs text-slate-300 font-amiri space-y-1">
              {kashkulToDelete.title && (
                <span className="font-bold text-amber-300 block font-cairo text-xs">
                  {kashkulToDelete.title}
                </span>
              )}
              <p className="line-clamp-3 leading-relaxed">
                «{kashkulToDelete.content}»
              </p>
              <div className="flex items-center gap-2 pt-1 text-[10px] text-slate-500 font-cairo">
                <span>{kashkulToDelete.dateStr}</span>
                {kashkulToDelete.dayNumber && <span>• {language === 'ar' ? `اليوم ${kashkulToDelete.dayNumber}` : `Day ${kashkulToDelete.dayNumber}`}</span>}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setKashkulToDelete(null)}
                className="px-4 py-2.5 rounded-xl border border-white/[0.1] bg-white/[0.05] text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/[0.1] transition-colors"
              >
                {translate('common.cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteKashkulEntry(kashkulToDelete.id);
                  setKashkulToDelete(null);
                  setKashkulToast(language === 'ar' ? 'تم حذف الخاطرة من الكشكول بنجاح' : 'Kashkul note deleted successfully');
                  setTimeout(() => setKashkulToast(null), 3000);
                }}
                className="px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold shadow-lg shadow-rose-950/40 transition-colors flex items-center justify-center gap-2"
              >
                <Trash2 className="h-4 w-4" />
                <span>{language === 'ar' ? 'نعم، حذف الخاطرة' : 'Yes, Delete Note'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
