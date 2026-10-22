import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { SinsRemediesTable } from './SinsRemediesTable';
import { TasbihCounter, MuraqabaEntry, VigilancePillar } from '../types';
import { 
  RotateCcw, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Vibrate, 
  Check, 
  CircleDot,
  BookOpen,
  Eye,
  MessageSquare,
  ShieldCheck,
  Copy,
  CheckCheck,
  Heart,
  ZoomIn,
  ZoomOut,
  Search,
  Bookmark,
  Scale,
  Plus,
  Trash2,
  Edit3,
  Edit2,
  Clock,
  AlertTriangle,
  X,
  Flame,
  Star,
  Sun,
  Moon,
  Zap,
  Compass,
  Anchor,
  Feather,
  Smile
} from 'lucide-react';

export const MuraqabaToolbox: React.FC = () => {
  const { 
    translate, 
    language, 
    direction, 
    tasbihState, 
    incrementTasbih, 
    resetTasbih, 
    setTasbihConfig,
    tasbihCounters,
    addTasbihCounter,
    updateTasbihCounter,
    deleteTasbihCounter,
    settings,
    updateSettings,
    recordMuraqabaCheckIn,
    addMuraqabaEntry,
    updateMuraqabaEntry,
    deleteMuraqabaEntry,
    vigilancePillars,
    addVigilancePillar,
    updateVigilancePillar,
    deleteVigilancePillar,
    todayLog,
    program
  } = useApp();

  const [activeTab, setActiveTab] = useState<'tasbih' | 'sins_remedies' | 'vigilance'>('tasbih');

  // Pillar Modal State
  const [showPillarModal, setShowPillarModal] = useState(false);
  const [editingPillarId, setEditingPillarId] = useState<string | null>(null);
  const [pillarTitle, setPillarTitle] = useState('');
  const [pillarDesc, setPillarDesc] = useState('');
  const [pillarColor, setPillarColor] = useState('cyan');
  const [pillarIcon, setPillarIcon] = useState('CircleDot');
  const [pillarToDelete, setPillarToDelete] = useState<VigilancePillar | null>(null);
  
  // Muraqaba Log State
  const [checkInNote, setCheckInNote] = useState('');
  const [selectedOrgan, setSelectedOrgan] = useState<MuraqabaEntry['organ']>('presence');
  const [justCheckedIn, setJustCheckedIn] = useState(false);
  const [editingMuraqabaEntry, setEditingMuraqabaEntry] = useState<MuraqabaEntry | null>(null);
  const [muraqabaToDelete, setMuraqabaToDelete] = useState<MuraqabaEntry | null>(null);
  const [showAddMuraqabaModal, setShowAddMuraqabaModal] = useState(false);
  const [manualTime, setManualTime] = useState('');

  // Custom Tasbih Modal State
  const [isTasbihModalOpen, setIsTasbihModalOpen] = useState(false);
  const [editingCounterId, setEditingCounterId] = useState<string | null>(null);
  const [counterTitleAr, setCounterTitleAr] = useState('');
  const [counterTarget, setCounterTarget] = useState(100);
  const [counterDescAr, setCounterDescAr] = useState('');

  const currentPreset = tasbihCounters.find((p) => p.id === tasbihState.selectedDhikrId) || tasbihCounters[0];
  const isZahra = tasbihState.selectedDhikrId === 'zahra';

  const getZahraStageLabel = () => {
    const stage = tasbihState.zahraStage || 0;
    if (stage === 0) return { title: '٣٤ مرة: اللَّهُ أَكْبَرُ', limit: 34, current: tasbihState.currentCount };
    if (stage === 1) return { title: '٣٣ مرة: الْحَمْدُ لِلَّهِ', limit: 33, current: tasbihState.currentCount };
    return { title: '٣٣ مرة: سُبْحَانَ اللَّهِ', limit: 33, current: tasbihState.currentCount };
  };

  const zahraInfo = getZahraStageLabel();
  const currentLimit = isZahra ? zahraInfo.limit : (currentPreset?.target || tasbihState.targetCount || 100);
  const targetProgress = Math.min(100, Math.round((tasbihState.currentCount / currentLimit) * 100));

  const handleOpenAddCounter = () => {
    setEditingCounterId(null);
    setCounterTitleAr('');
    setCounterTarget(100);
    setCounterDescAr('');
    setIsTasbihModalOpen(true);
  };

  const handleOpenEditCounter = (e: React.MouseEvent, counter: TasbihCounter) => {
    e.stopPropagation();
    setEditingCounterId(counter.id);
    setCounterTitleAr(counter.titleAr);
    setCounterTarget(counter.target);
    setCounterDescAr(counter.descAr);
    setIsTasbihModalOpen(true);
  };

  const handleSaveCounter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!counterTitleAr.trim()) return;

    if (editingCounterId) {
      updateTasbihCounter(editingCounterId, {
        titleAr: counterTitleAr.trim(),
        target: counterTarget,
        descAr: counterDescAr.trim() || 'ذكر مبارك مخصص',
      });
      if (tasbihState.selectedDhikrId === editingCounterId) {
        setTasbihConfig(editingCounterId, counterTarget);
      }
    } else {
      addTasbihCounter({
        titleAr: counterTitleAr.trim(),
        target: counterTarget,
        descAr: counterDescAr.trim() || 'ورد خاص للمناجاة والذكر',
      });
    }

    setIsTasbihModalOpen(false);
  };

  const handleDeleteCounter = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteTasbihCounter(id);
    if (tasbihState.selectedDhikrId === id) {
      setTasbihConfig('zahra', 34);
    }
  };

  const handleQuickCheckIn = () => {
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    addMuraqabaEntry(program.currentDay, {
      note: checkInNote.trim() || undefined,
      organ: selectedOrgan,
      timeStr: manualTime.trim() || timeStr
    });

    setCheckInNote('');
    setManualTime('');
    setJustCheckedIn(true);
    setTimeout(() => setJustCheckedIn(false), 3000);
  };

  const handleStartEditMuraqaba = (entry: MuraqabaEntry) => {
    setEditingMuraqabaEntry(entry);
    setCheckInNote(entry.note || '');
    setSelectedOrgan(entry.organ || 'presence');
    setManualTime(entry.timeStr);
  };

  const handleSaveEditMuraqaba = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMuraqabaEntry) return;

    updateMuraqabaEntry(program.currentDay, editingMuraqabaEntry.id, {
      note: checkInNote.trim() || undefined,
      organ: selectedOrgan,
      timeStr: manualTime.trim() || editingMuraqabaEntry.timeStr
    });

    setEditingMuraqabaEntry(null);
    setCheckInNote('');
    setManualTime('');
  };

  const renderPillarIcon = (iconName: string, className: string = "h-5 w-5") => {
    switch (iconName) {
      case 'ShieldCheck': return <ShieldCheck className={className} />;
      case 'Eye': return <Eye className={className} />;
      case 'Heart': return <Heart className={className} />;
      case 'CircleDot': return <CircleDot className={className} />;
      case 'Sparkles': return <Sparkles className={className} />;
      case 'Flame': return <Flame className={className} />;
      case 'Star': return <Star className={className} />;
      case 'BookOpen': return <BookOpen className={className} />;
      case 'Sun': return <Sun className={className} />;
      case 'Moon': return <Moon className={className} />;
      case 'Zap': return <Zap className={className} />;
      case 'Compass': return <Compass className={className} />;
      case 'Anchor': return <Anchor className={className} />;
      case 'Feather': return <Feather className={className} />;
      case 'Smile': return <Smile className={className} />;
      default: return <CircleDot className={className} />;
    }
  };

  const getPillarColorClasses = (color: string, isSelected: boolean) => {
    switch (color) {
      case 'amber': return isSelected ? 'border-amber-500/60 bg-amber-500/15' : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]';
      case 'cyan': return isSelected ? 'border-cyan-500/60 bg-cyan-500/15' : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]';
      case 'rose': return isSelected ? 'border-rose-500/60 bg-rose-500/15' : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]';
      case 'emerald': return isSelected ? 'border-emerald-500/60 bg-emerald-500/15' : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]';
      case 'purple': return isSelected ? 'border-purple-500/60 bg-purple-500/15' : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]';
      case 'indigo': return isSelected ? 'border-indigo-500/60 bg-indigo-500/15' : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]';
      case 'orange': return isSelected ? 'border-orange-500/60 bg-orange-500/15' : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]';
      case 'teal': return isSelected ? 'border-teal-500/60 bg-teal-500/15' : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]';
      default: return isSelected ? 'border-cyan-500/60 bg-cyan-500/15' : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]';
    }
  };

  const getBadgeColorClasses = (color: string) => {
    switch (color) {
      case 'amber': return 'bg-amber-500/10 border-amber-500/25 text-amber-400';
      case 'cyan': return 'bg-cyan-500/10 border-cyan-500/25 text-cyan-400';
      case 'rose': return 'bg-rose-500/10 border-rose-500/25 text-rose-400';
      case 'emerald': return 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400';
      case 'purple': return 'bg-purple-500/10 border-purple-500/25 text-purple-400';
      case 'indigo': return 'bg-indigo-500/10 border-indigo-500/25 text-indigo-400';
      case 'orange': return 'bg-orange-500/10 border-orange-500/25 text-orange-400';
      case 'teal': return 'bg-teal-500/10 border-teal-500/25 text-teal-400';
      default: return 'bg-cyan-500/10 border-cyan-500/25 text-cyan-400';
    }
  };

  const organLabels = useMemo(() => {
    const map: Record<string, { label: string; icon: any; color: string }> = {};
    vigilancePillars.forEach(p => {
      map[p.id] = {
        label: p.title,
        icon: (props: any) => renderPillarIcon(p.iconName, props?.className || "h-5 w-5"),
        color: getBadgeColorClasses(p.color)
      };
    });
    map['general'] = { label: 'وقفة عامة', icon: Sparkles, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' };
    return map;
  }, [vigilancePillars]);

  const currentMuraqabaEntries = todayLog.muraqabaEntries || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6 pb-24" dir={direction}>
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <h2 className="font-cairo text-2xl sm:text-3xl font-extrabold text-white">
            {translate('muraqaba.tool_title')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl font-cairo">
            {translate('muraqaba.tool_desc')}
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex items-center gap-1.5 rounded-2xl border border-white/[0.08] bg-[#161B22] p-1.5 shadow-lg">
          <button
            onClick={() => setActiveTab('tasbih')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold font-cairo transition-all ${
              activeTab === 'tasbih'
                ? 'bg-emerald-500 text-black shadow-md shadow-emerald-950/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <CircleDot className="h-4 w-4" />
            <span>{translate('muraqaba.tasbih_tab')}</span>
          </button>

          <button
            onClick={() => setActiveTab('sins_remedies')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold font-cairo transition-all ${
              activeTab === 'sins_remedies'
                ? 'bg-rose-500 text-white shadow-md shadow-rose-950/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Scale className="h-4 w-4" />
            <span>{language === 'ar' ? 'جدول الكفارات والتدارك' : 'Sins & Remedies'}</span>
          </button>

          <button
            onClick={() => setActiveTab('vigilance')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold font-cairo transition-all ${
              activeTab === 'vigilance'
                ? 'bg-cyan-500 text-black shadow-md shadow-cyan-950/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Eye className="h-4 w-4" />
            <span>{language === 'ar' ? 'سجل المراقبة' : 'Vigilance Log'}</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Smart Electronic Tasbih & Ahl al-Bayt Dhikr */}
      {activeTab === 'tasbih' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Panel: Tasbih Presets & Custom Counters */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold font-mono tracking-wider text-slate-400 uppercase">
                {language === 'ar' ? 'الأوراد وقوائم الأذكار' : 'Litanies & Counters'} ({tasbihCounters.length})
              </h3>
              <button
                onClick={handleOpenAddCounter}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-cairo font-bold hover:bg-emerald-500/20 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{language === 'ar' ? 'إضافة ذكر' : 'Add Dhikr'}</span>
              </button>
            </div>

            <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1">
              {tasbihCounters.map((preset) => {
                const isSelected = tasbihState.selectedDhikrId === preset.id;
                return (
                  <div
                    key={preset.id}
                    onClick={() => setTasbihConfig(preset.id, preset.target)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all flex flex-col gap-1 cursor-pointer ${
                      isSelected
                        ? 'border-emerald-500/50 bg-emerald-500/10 shadow-lg shadow-emerald-950/20'
                        : 'border-white/[0.06] bg-[#161B22]/60 hover:bg-[#161B22] hover:border-white/[0.12]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-arabic font-bold text-sm text-emerald-300">
                        {preset.titleAr}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/[0.06] text-slate-300">
                          {preset.target}×
                        </span>
                        {!preset.isDefault && (
                          <button
                            type="button"
                            onClick={(e) => handleOpenEditCounter(e, preset)}
                            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08]"
                            title="تعديل الورد"
                          >
                            <Edit3 className="h-3 w-3" />
                          </button>
                        )}
                        {!preset.isDefault && (
                          <button
                            type="button"
                            onClick={(e) => handleDeleteCounter(e, preset.id)}
                            className="p-1 rounded-lg text-rose-400/80 hover:text-rose-300 hover:bg-rose-500/10"
                            title="حذف الورد"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                        {isSelected && <Check className="h-4 w-4 text-emerald-400 ml-1" />}
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-400 font-cairo">
                      {preset.descAr}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Panel: Interactive Tasbih Clicker */}
          <div className="lg:col-span-8 p-6 sm:p-10 rounded-3xl border border-white/[0.08] bg-[#161B22] shadow-2xl flex flex-col items-center justify-between min-h-[480px] relative overflow-hidden">
            {/* Background ambient glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="text-center space-y-2 z-10 w-full max-w-lg">
              <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                {isZahra ? 'مسبحة الزهراء عليها السلام' : 'الورد المختار'}
              </span>
              <h3 className="font-arabic text-xl sm:text-2xl font-bold text-white pt-2 leading-relaxed">
                {isZahra ? zahraInfo.title : currentPreset.titleAr}
              </h3>
            </div>

            {/* Huge Interactive Bead Button */}
            <div className="my-8 z-10 flex flex-col items-center">
              <button
                onClick={incrementTasbih}
                className="relative group w-48 h-48 sm:w-56 sm:h-56 rounded-full border-4 border-emerald-500/40 bg-gradient-to-b from-[#1E293B] to-[#0F172A] shadow-[0_0_50px_rgba(16,185,129,0.25)] flex flex-col items-center justify-center transition-all duration-150 active:scale-95 hover:border-emerald-400"
              >
                {/* SVG Radial Progress Ring */}
                <svg className="absolute inset-0 w-full h-full -rotate-90">
                  <circle
                    cx="50%"
                    cy="50%"
                    r="44%"
                    className="stroke-slate-800"
                    strokeWidth="6"
                    fill="transparent"
                  />
                  <circle
                    cx="50%"
                    cy="50%"
                    r="44%"
                    className="stroke-emerald-400 transition-all duration-300"
                    strokeWidth="6"
                    strokeDasharray={300}
                    strokeDashoffset={300 - (300 * targetProgress) / 100}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>

                <span className="font-mono text-5xl sm:text-6xl font-black text-white group-hover:text-emerald-300 transition-colors">
                  {tasbihState.currentCount}
                </span>
                <span className="text-xs font-mono text-slate-400 mt-1">
                  {isZahra ? `المرحلة ${(tasbihState.zahraStage || 0) + 1} من ٣` : `الهدف: ${currentLimit}`}
                </span>
              </button>
            </div>

            {/* Quick Controls below counter */}
            <div className="flex items-center gap-3 mt-6 z-10">
              <button
                onClick={resetTasbih}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] text-xs font-semibold text-slate-300 hover:bg-white/[0.08] hover:text-white transition-colors font-cairo"
              >
                <RotateCcw className="h-4 w-4 text-slate-400" />
                <span>{translate('muraqaba.reset_count')}</span>
              </button>

              <button
                onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                className={`p-2.5 rounded-xl border transition-colors ${
                  settings.soundEnabled 
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400' 
                    : 'border-white/[0.08] bg-white/[0.03] text-slate-500'
                }`}
                title="الصوت"
              >
                {settings.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>

              <button
                onClick={() => updateSettings({ hapticEnabled: !settings.hapticEnabled })}
                className={`p-2.5 rounded-xl border transition-colors ${
                  settings.hapticEnabled 
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400' 
                    : 'border-white/[0.08] bg-white/[0.03] text-slate-500'
                }`}
                title="الاهتزاز اللمسي"
              >
                <Vibrate className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}



      {/* Tab 3: Mindful Organ Vigilance (Muraqaba Check & Record Log) */}
      {activeTab === 'vigilance' && (
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl border border-white/[0.08] bg-[#161B22] shadow-2xl space-y-6">
            <div className="border-b border-white/[0.08] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-cairo text-xl font-bold text-white flex items-center gap-2">
                  <Eye className="h-5 w-5 text-cyan-400" />
                  <span>وقفة المراقبة وتفقد الجوارح الأربعة</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1 font-cairo">
                  قف برهة في خلوتك أو أثناء عملك، وتفقد حضورك الإلهي ونقاء جوارحك من الغفلة.
                </p>
              </div>

              <button
                onClick={() => {
                  setEditingMuraqabaEntry(null);
                  setCheckInNote('');
                  setSelectedOrgan('presence');
                  const now = new Date();
                  setManualTime(`${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`);
                  setShowAddMuraqabaModal(true);
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/30 text-xs font-bold font-cairo transition-all shrink-0"
              >
                <Plus className="h-4 w-4" />
                <span>إضافة وقفة مراقبة جديدة</span>
              </button>
            </div>

            {/* Organ Vigilance Pillars Cards */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-300 font-cairo">أركان وجوارح المراقبة (اضغط للتحديد السريع أو التعديل):</span>
              <button
                onClick={() => {
                  setEditingPillarId(null);
                  setPillarTitle('');
                  setPillarDesc('');
                  setPillarColor('cyan');
                  setPillarIcon('CircleDot');
                  setShowPillarModal(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/30 text-xs font-bold font-cairo transition-all"
              >
                <Plus className="h-4 w-4" />
                <span>إضافة ركن مراقبة جديد</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {vigilancePillars.map((pillar) => {
                const isSelected = selectedOrgan === pillar.id;
                const colors = getPillarColorClasses(pillar.color, isSelected);
                const badgeColors = getBadgeColorClasses(pillar.color);

                return (
                  <div 
                    key={pillar.id}
                    onClick={() => setSelectedOrgan(pillar.id)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer relative group flex items-start justify-between gap-3 ${colors}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-xl border shrink-0 ${badgeColors}`}>
                        {renderPillarIcon(pillar.iconName, "h-5 w-5")}
                      </div>
                      <div>
                        <h4 className="font-cairo font-bold text-sm text-white">{pillar.title}</h4>
                        <p className="text-xs text-slate-400 mt-0.5 font-cairo line-clamp-2">
                          {pillar.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingPillarId(pillar.id);
                          setPillarTitle(pillar.title);
                          setPillarDesc(pillar.description);
                          setPillarColor(pillar.color);
                          setPillarIcon(pillar.iconName);
                          setShowPillarModal(true);
                        }}
                        className="p-1.5 rounded-lg bg-white/10 text-slate-300 hover:text-white hover:bg-white/20 transition-all"
                        title="تعديل الركن"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setPillarToDelete(pillar);
                        }}
                        className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-all"
                        title="حذف الركن"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Record Input Box */}
            <div className="p-5 rounded-2xl border border-cyan-500/20 bg-cyan-500/5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-cairo text-sm font-bold text-cyan-300">
                  تسجيل وقفة المراقبة اليومية ({currentMuraqabaEntries.length} وقفات مسجلة اليوم)
                </h4>
                <div className="flex items-center gap-1">
                  {(Object.entries(organLabels) as [string, { label: string; icon: any; color: string }][]).map(([key, item]) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedOrgan(key as MuraqabaEntry['organ'])}
                        className={`p-1.5 rounded-lg text-xs font-cairo transition-all flex items-center gap-1 ${
                          selectedOrgan === key
                            ? 'bg-cyan-500 text-black font-bold'
                            : 'bg-white/[0.04] text-slate-400 hover:text-white'
                        }`}
                        title={item.label}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline text-[11px]">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={checkInNote}
                  onChange={(e) => setCheckInNote(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleQuickCheckIn();
                  }}
                  placeholder="خاطرة حضور قلبي أو تذكير مراقبة (اختياري)..."
                  className="flex-1 rounded-xl border border-white/[0.1] bg-[#0D1117] px-4 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none font-cairo"
                />
                <button
                  onClick={handleQuickCheckIn}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs font-cairo transition-all shadow-lg shadow-cyan-950/30 shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  <span>تثبيت الوقفة</span>
                </button>
              </div>

              {justCheckedIn && (
                <p className="text-xs text-emerald-400 font-cairo animate-fade-in flex items-center gap-1">
                  <Check className="h-3.5 w-3.5" />
                  تم تسجيل وقفة المراقبة وتثبيتها في سجل يومك بنجاح.
                </p>
              )}
            </div>
          </div>

          {/* Sijill Al-Muraqaba: Detailed Records List with Edit & Delete */}
          <div className="p-6 sm:p-8 rounded-3xl border border-white/[0.08] bg-[#161B22] shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-cairo font-bold text-base text-white">
                    سجل وقفات المراقبة اليومية (اليوم {program.currentDay})
                  </h4>
                  <p className="text-xs text-slate-400 font-cairo">
                    إدارة وتعديل وحذف محطات الحضور واليقظة القلبية المسجلة
                  </p>
                </div>
              </div>

              <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20">
                {currentMuraqabaEntries.length} وقفات
              </span>
            </div>

            {currentMuraqabaEntries.length === 0 ? (
              <div className="p-8 text-center rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.01] space-y-2">
                <Eye className="h-8 w-8 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400 font-cairo">
                  لم يتم تسجيل أي وقفة مراقبة اليوم حتى الآن.
                </p>
                <p className="text-[11px] text-slate-500 font-cairo">
                  استثمر لحظات اليوم في وقفة حضور إلهي وسجلها في سجلك الروحي.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {currentMuraqabaEntries.map((entry, idx) => {
                  const organConfig = organLabels[entry.organ || 'presence'] || organLabels.presence;
                  const OrganIcon = organConfig.icon;
                  const isEditing = editingMuraqabaEntry?.id === entry.id;

                  if (isEditing) {
                    return (
                      <form
                        key={entry.id}
                        onSubmit={handleSaveEditMuraqaba}
                        className="p-4 rounded-2xl border border-cyan-500/40 bg-cyan-500/5 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-cyan-300 font-cairo">
                            تعديل وقفة المراقبة #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingMuraqabaEntry(null)}
                            className="p-1 rounded-lg text-slate-400 hover:text-white"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] text-slate-400 font-cairo mb-1">وقت الوقفة</label>
                            <input
                              type="time"
                              value={manualTime}
                              onChange={(e) => setManualTime(e.target.value)}
                              className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] px-3 py-1.5 text-xs text-white focus:border-cyan-500 focus:outline-none font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 font-cairo mb-1">محطة المراقبة</label>
                            <select
                              value={selectedOrgan}
                              onChange={(e) => setSelectedOrgan(e.target.value as MuraqabaEntry['organ'])}
                              className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] px-3 py-1.5 text-xs text-white focus:border-cyan-500 focus:outline-none font-cairo"
                            >
                              <option value="presence">حضور المراقبة</option>
                              <option value="tongue">حفظ اللسان</option>
                              <option value="eye">غض البصر</option>
                              <option value="heart">طهارة القلب والسر</option>
                              <option value="general">وقفة عامة</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-400 font-cairo mb-1">ملاحظة / خاطرة الوقفة</label>
                          <input
                            type="text"
                            value={checkInNote}
                            onChange={(e) => setCheckInNote(e.target.value)}
                            placeholder="خاطرة أو تذكير..."
                            className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none font-cairo"
                          />
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setEditingMuraqabaEntry(null)}
                            className="px-3 py-1.5 rounded-lg text-xs font-cairo text-slate-400 hover:text-white"
                          >
                            إلغاء
                          </button>
                          <button
                            type="submit"
                            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold font-cairo shadow-md shadow-cyan-950/30"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>حفظ التعديل</span>
                          </button>
                        </div>
                      </form>
                    );
                  }

                  return (
                    <div
                      key={entry.id}
                      className="group p-4 rounded-2xl border border-white/[0.06] bg-[#0D1117]/80 hover:bg-[#0D1117] hover:border-cyan-500/30 transition-all flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className={`p-2.5 rounded-xl border shrink-0 ${organConfig.color}`}>
                          <OrganIcon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-white font-cairo bg-white/[0.06] px-2.5 py-1 rounded-lg border border-white/[0.08] flex items-center gap-1.5">
                              <span className="text-slate-400 font-normal">محفوظة في وقفة:</span>
                              <span className="text-cyan-300">{organConfig.label}</span>
                            </span>
                            <span className="text-[11px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-500/25 flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>اليوم {program.currentDay} {todayLog.date ? `(${todayLog.date})` : ''} — {entry.timeStr}</span>
                            </span>
                          </div>
                          {entry.note ? (
                            <p className="text-xs text-slate-300 font-cairo truncate">
                              «{entry.note}»
                            </p>
                          ) : (
                            <p className="text-[11px] text-slate-400 font-cairo italic">
                              وقفة يقظة وحضور إلهي مسجلة
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Action buttons (Edit & Delete) */}
                      <div className="flex items-center gap-1.5 shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => handleStartEditMuraqaba(entry)}
                          className="p-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-cyan-300 hover:border-cyan-500/30 transition-colors"
                          title="تعديل وقفة المراقبة"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setMuraqabaToDelete(entry)}
                          className="p-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-rose-400 hover:border-rose-500/30 transition-colors"
                          title="حذف وقفة المراقبة"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Sins & Remedies Table (Al-Saadi) */}
      {activeTab === 'sins_remedies' && (
        <SinsRemediesTable />
      )}

      {/* Add / Edit Muraqaba Modal */}
      {showAddMuraqabaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            onClick={() => setShowAddMuraqabaModal(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm" 
          />

          <div 
            dir={direction}
            className="relative w-full max-w-md rounded-3xl border border-white/[0.12] bg-[#161B22] p-6 sm:p-7 shadow-2xl shadow-cyan-950/50 text-slate-100 space-y-4 z-10 font-cairo"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Eye className="h-5 w-5 text-cyan-400" />
                <span>إضافة وقفة مراقبة جديدة</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddMuraqabaModal(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    وقت الوقفة
                  </label>
                  <input
                    type="time"
                    value={manualTime}
                    onChange={(e) => setManualTime(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    محطة المراقبة
                  </label>
                  <select
                    value={selectedOrgan}
                    onChange={(e) => setSelectedOrgan(e.target.value as MuraqabaEntry['organ'])}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
                  >
                    <option value="presence">حضور المراقبة</option>
                    <option value="tongue">حفظ اللسان</option>
                    <option value="eye">غض البصر</option>
                    <option value="heart">طهارة القلب والسر</option>
                    <option value="general">وقفة عامة</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  خاطرة أو تذكير (اختياري)
                </label>
                <textarea
                  rows={3}
                  value={checkInNote}
                  onChange={(e) => setCheckInNote(e.target.value)}
                  placeholder="سجل ما لمسته من صفاء قلبي، أو ذكر استحضرت به عظمة الله..."
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowAddMuraqabaModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => {
                  handleQuickCheckIn();
                  setShowAddMuraqabaModal(false);
                }}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold shadow-lg shadow-cyan-950/40 transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>إضافة الوقفة</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Muraqaba Confirmation Modal */}
      {muraqabaToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            onClick={() => setMuraqabaToDelete(null)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm" 
          />

          <div 
            dir={direction}
            className="relative w-full max-w-md rounded-3xl border border-rose-500/30 bg-[#161B22] p-6 space-y-4 shadow-2xl shadow-rose-950/50 text-slate-100 font-cairo z-10"
          >
            <div className="flex items-start gap-3.5 text-rose-400">
              <div className="p-2.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 shrink-0">
                <AlertTriangle className="h-6 w-6 text-rose-400" />
              </div>
              <div>
                <h4 className="font-bold text-base text-white">
                  {language === 'ar' ? 'تأكيد حذف وقفة المراقبة' : 'Confirm Vigilance Entry Deletion'}
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  {language === 'ar' ? 'هل أنت متأكد من رغبتك في حذف هذه الوقفة من سجل المراقبة؟' : 'Are you sure you want to delete this vigilance entry?'}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-black/50 border border-white/[0.06] text-xs text-slate-300 space-y-1">
              <div className="flex items-center gap-2 text-cyan-400 font-mono">
                <Clock className="h-3.5 w-3.5" />
                <span>{muraqabaToDelete.timeStr}</span>
                <span className="text-slate-500">•</span>
                <span className="font-cairo text-slate-300">
                  {organLabels[muraqabaToDelete.organ || 'presence']?.label || 'وقفة مراقبة'}
                </span>
              </div>
              {muraqabaToDelete.note && (
                <p className="text-slate-300 italic pt-1">
                  «{muraqabaToDelete.note}»
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setMuraqabaToDelete(null)}
                className="px-4 py-2.5 rounded-xl border border-white/[0.1] bg-white/[0.05] text-xs font-semibold text-slate-300 hover:text-white"
              >
                {translate('common.cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteMuraqabaEntry(program.currentDay, muraqabaToDelete.id);
                  setMuraqabaToDelete(null);
                }}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold shadow-lg shadow-rose-950/40 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
                <span>{language === 'ar' ? 'نعم، احذف الوقفة' : 'Yes, Delete Entry'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Tasbih / Dhikr Modal */}
      {isTasbihModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            onClick={() => setIsTasbihModalOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm" 
          />

          <form 
            onSubmit={handleSaveCounter}
            dir={direction}
            className="relative w-full max-w-md rounded-3xl border border-white/[0.12] bg-[#161B22] p-6 sm:p-8 shadow-2xl shadow-emerald-950/50 text-slate-100 space-y-4 z-10"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <h3 className="font-cairo text-lg font-bold text-white flex items-center gap-2">
                <CircleDot className="h-5 w-5 text-emerald-400" />
                <span>{editingCounterId ? (language === 'ar' ? 'تعديل الورد' : 'Edit Litany') : (language === 'ar' ? 'إضافة ورد / ذكر جديد' : 'Add New Litany')}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsTasbihModalOpen(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 font-cairo">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  نص الذكر / الورد المبارك *
                </label>
                <input
                  type="text"
                  required
                  value={counterTitleAr}
                  onChange={(e) => setCounterTitleAr(e.target.value)}
                  placeholder="مثال: يَا عَلِيُّ يَا عَظِيمُ، أو لَا إِلَهَ إِلَّا اللَّهُ"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  العدد المستهدف (الختمة)
                </label>
                <div className="flex items-center gap-2 mb-2">
                  {[33, 34, 70, 100, 313, 1000].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setCounterTarget(num)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors ${
                        counterTarget === num
                          ? 'bg-emerald-500 text-black font-bold'
                          : 'bg-white/[0.05] text-slate-300 hover:bg-white/[0.1]'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={1}
                  max={100000}
                  required
                  value={counterTarget}
                  onChange={(e) => setCounterTarget(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  فضيلة الورد أو نية الذكر (اختياري)
                </label>
                <input
                  type="text"
                  value={counterDescAr}
                  onChange={(e) => setCounterDescAr(e.target.value)}
                  placeholder="مثال: لراحة القلب، كشف الكرب، أو غفران الذنوب..."
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3 font-cairo">
              <button
                type="button"
                onClick={() => setIsTasbihModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-white/[0.1] bg-white/[0.05] text-xs font-semibold text-slate-300 hover:text-white"
              >
                {translate('common.cancel')}
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-emerald-500 text-black text-xs font-bold shadow-lg shadow-emerald-950/40 hover:bg-emerald-400 transition-colors"
              >
                {editingCounterId ? (language === 'ar' ? 'حفظ التعديلات' : 'Save Changes') : (language === 'ar' ? 'إضافة الورد للسبحة' : 'Add to Masbaha')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add / Edit Vigilance Pillar Modal */}
      {showPillarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!pillarTitle.trim() || !pillarDesc.trim()) return;
              if (editingPillarId) {
                updateVigilancePillar(editingPillarId, {
                  title: pillarTitle.trim(),
                  description: pillarDesc.trim(),
                  color: pillarColor,
                  iconName: pillarIcon,
                });
              } else {
                addVigilancePillar({
                  title: pillarTitle.trim(),
                  description: pillarDesc.trim(),
                  color: pillarColor,
                  iconName: pillarIcon,
                });
              }
              setShowPillarModal(false);
            }}
            className="relative w-full max-w-lg rounded-3xl border border-cyan-500/30 bg-[#161B22] p-6 text-slate-100 space-y-4 font-cairo shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-cyan-400" />
                <span>{editingPillarId ? 'تعديل ركن المراقبة' : 'إضافة ركن مراقبة جديد'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowPillarModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">عنوان الركن أو الجارحة:</label>
                <input
                  type="text"
                  required
                  value={pillarTitle}
                  onChange={(e) => setPillarTitle(e.target.value)}
                  placeholder="مثال: حفظ الفكر، ضبط النفس، مراقبة الخواطر..."
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-3 text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">وصف الركن أو التوجيه الإيماني:</label>
                <textarea
                  required
                  rows={3}
                  value={pillarDesc}
                  onChange={(e) => setPillarDesc(e.target.value)}
                  placeholder="اكتب وصفاً مختصراً للهدف والغاية من هذا الركن..."
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-3 text-xs text-white focus:border-cyan-500 focus:outline-none leading-relaxed"
                />
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">لون السمة:</label>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                    {[
                      { id: 'cyan', bgClass: 'bg-cyan-500 hover:bg-cyan-400' },
                      { id: 'amber', bgClass: 'bg-amber-500 hover:bg-amber-400' },
                      { id: 'rose', bgClass: 'bg-rose-500 hover:bg-rose-400' },
                      { id: 'emerald', bgClass: 'bg-emerald-500 hover:bg-emerald-400' },
                      { id: 'purple', bgClass: 'bg-purple-500 hover:bg-purple-400' },
                      { id: 'indigo', bgClass: 'bg-indigo-500 hover:bg-indigo-400' },
                      { id: 'orange', bgClass: 'bg-orange-500 hover:bg-orange-400' },
                      { id: 'teal', bgClass: 'bg-teal-500 hover:bg-teal-400' },
                    ].map((col) => {
                      const isSelected = pillarColor === col.id;
                      return (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() => setPillarColor(col.id)}
                          className={`h-11 rounded-xl ${col.bgClass} flex items-center justify-center transition-all shadow-md ${
                            isSelected 
                              ? 'ring-4 ring-white scale-105 shadow-lg' 
                              : 'opacity-85 hover:opacity-100'
                          }`}
                        >
                          {isSelected && <Check className="h-5 w-5 text-black font-extrabold" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">اختر الأيقونة البصرية:</label>
                  <div className="grid grid-cols-5 gap-2.5 max-h-48 overflow-y-auto p-2 bg-[#0D1117] rounded-2xl border border-white/[0.1]">
                    {[
                      'CircleDot', 'ShieldCheck', 'Eye', 'Heart', 'Sparkles', 
                      'Flame', 'Star', 'BookOpen', 'Sun', 'Moon', 
                      'Zap', 'Compass', 'Anchor', 'Feather', 'Smile'
                    ].map((iconName) => {
                      const isSelected = pillarIcon === iconName;
                      return (
                        <button
                          key={iconName}
                          type="button"
                          onClick={() => setPillarIcon(iconName)}
                          className={`h-12 rounded-xl flex items-center justify-center transition-all ${
                            isSelected
                              ? 'border-2 border-cyan-400 bg-cyan-500/25 text-cyan-300 shadow-md scale-105'
                              : 'border border-white/[0.06] bg-black/30 text-slate-400 hover:text-white hover:bg-white/[0.08]'
                          }`}
                        >
                          {renderPillarIcon(iconName, "h-6 w-6")}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowPillarModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-cairo text-slate-400 hover:text-white"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-cyan-500 text-black text-xs font-bold hover:bg-cyan-400 transition-all shadow-lg shadow-cyan-950/40"
              >
                {editingPillarId ? 'حفظ التعديلات' : 'إضافة الركن'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Pillar Confirmation Modal */}
      {pillarToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-3xl border border-rose-500/30 bg-[#161B22] p-6 text-slate-100 space-y-4 font-cairo shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertTriangle className="h-6 w-6 shrink-0" />
              <h3 className="text-base font-bold text-white">تأكيد حذف ركن المراقبة</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-cairo">
              هل أنت متأكد من رغبتك في حذف ركن "{pillarToDelete.title}"؟
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPillarToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-cairo text-slate-400 hover:text-white"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteVigilancePillar(pillarToDelete.id);
                  if (selectedOrgan === pillarToDelete.id) {
                    setSelectedOrgan('presence');
                  }
                  setPillarToDelete(null);
                }}
                className="px-5 py-2 rounded-xl bg-rose-500 text-white text-xs font-bold hover:bg-rose-400 transition-all shadow-lg shadow-rose-950/40"
              >
                نعم، حذف الركن
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

