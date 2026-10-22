import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ChallengeCategory, ChallengeTrack } from '../types';
import { 
  BookOpen, 
  Sparkles, 
  Compass, 
  Shield, 
  Flame, 
  Moon, 
  Heart, 
  Anchor, 
  EyeOff, 
  Plus, 
  Check, 
  X, 
  ChevronRight,
  Target,
  Star,
  Feather,
  Crown,
  Key,
  Sun,
  Droplet,
  Award,
  Zap,
  Smile,
  Sunrise,
  Clock,
  Bell,
  Leaf,
  Gem,
  CheckCircle,
  Scale,
  Eye,
  MessageSquare,
  AlertTriangle,
  Trash2,
  Edit3,
  Layers
} from 'lucide-react';

interface ChallengeCatalogProps {
  onChallengeSelected: () => void;
}

export const AVAILABLE_TRACK_ICONS = [
  { id: 'Target', labelAr: 'هدف ومجاهدة', labelEn: 'Target', icon: Target },
  { id: 'Shield', labelAr: 'حصن وحماية', labelEn: 'Shield', icon: Shield },
  { id: 'Heart', labelAr: 'طهارة القلب', labelEn: 'Pure Heart', icon: Heart },
  { id: 'Sparkles', labelAr: 'نور وبركة', labelEn: 'Blessings', icon: Sparkles },
  { id: 'Flame', labelAr: 'يقظة وحرقة', labelEn: 'Vigilance', icon: Flame },
  { id: 'Moon', labelAr: 'صلاة الليل', labelEn: 'Night Devotion', icon: Moon },
  { id: 'Sun', labelAr: 'إشراق ونور', labelEn: 'Radiance', icon: Sun },
  { id: 'BookOpen', labelAr: 'تدبر وقرآن', labelEn: 'Quran & Wisdom', icon: BookOpen },
  { id: 'Anchor', labelAr: 'ثبات ورسوخ', labelEn: 'Steadfastness', icon: Anchor },
  { id: 'EyeOff', labelAr: 'كف البصر', labelEn: 'Guarding Gaze', icon: EyeOff },
  { id: 'Eye', labelAr: 'حضور ومراقبة', labelEn: 'Mindfulness', icon: Eye },
  { id: 'Compass', labelAr: 'هداية وسلوك', labelEn: 'Spiritual Guide', icon: Compass },
  { id: 'Star', labelAr: 'همة عالية', labelEn: 'High Aspiration', icon: Star },
  { id: 'Feather', labelAr: 'لطف وتواضع', labelEn: 'Humility', icon: Feather },
  { id: 'Crown', labelAr: 'عزة الطاعة', labelEn: 'Honor of Devotion', icon: Crown },
  { id: 'Key', labelAr: 'مفاتيح الفرج', labelEn: 'Keys of Grace', icon: Key },
  { id: 'Droplet', labelAr: 'دمعة وإنابة', labelEn: 'Tears of Tawbah', icon: Droplet },
  { id: 'Award', labelAr: 'فلاح وظفر', labelEn: 'Spiritual Victory', icon: Award },
  { id: 'Zap', labelAr: 'عزيمة وهمة', labelEn: 'Determination', icon: Zap },
  { id: 'Smile', labelAr: 'حسن الخلق', labelEn: 'Noble Character', icon: Smile },
  { id: 'Sunrise', labelAr: 'سحر واستغفار', labelEn: 'Dawn Solitude', icon: Sunrise },
  { id: 'Clock', labelAr: 'حفظ الوقت', labelEn: 'Time Discipline', icon: Clock },
  { id: 'Bell', labelAr: 'تنبيه ويقظة', labelEn: 'Awakening', icon: Bell },
  { id: 'Leaf', labelAr: 'زهد وسلام', labelEn: 'Purity & Peace', icon: Leaf },
  { id: 'Gem', labelAr: 'جوهر الإيمان', labelEn: 'Gem of Faith', icon: Gem },
  { id: 'Scale', labelAr: 'عدل واستقامة', labelEn: 'Righteousness', icon: Scale },
  { id: 'MessageSquare', labelAr: 'حفظ اللسان', labelEn: 'Guarding Speech', icon: MessageSquare },
  { id: 'CheckCircle', labelAr: 'وفاء بالعهد', labelEn: 'Faithful Covenant', icon: CheckCircle },
];

export const ChallengeCatalog: React.FC<ChallengeCatalogProps> = ({ onChallengeSelected }) => {
  const { 
    translate, 
    language, 
    direction, 
    allChallenges, 
    program, 
    activePrograms,
    startNewArbainiya, 
    createCustomChallenge,
    updateChallenge,
    deleteChallenge 
  } = useApp();

  const [activeCategory, setActiveCategory] = useState<ChallengeCategory | 'all'>('all');
  const [selectedChallengeForDetails, setSelectedChallengeForDetails] = useState<ChallengeTrack | null>(null);
  const [confirmTrack, setConfirmTrack] = useState<ChallengeTrack | null>(null);
  const [challengeToDelete, setChallengeToDelete] = useState<ChallengeTrack | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Custom Challenge Form State
  const [customTitle, setCustomTitle] = useState('');
  const [customTitleArabic, setCustomTitleArabic] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [customPrompt, setCustomPrompt] = useState('');
  const [customIcon, setCustomIcon] = useState('Target');

  // Edit Custom Challenge State
  const [editingChallenge, setEditingChallenge] = useState<ChallengeTrack | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editTitleArabic, setEditTitleArabic] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPrompt, setEditPrompt] = useState('');
  const [editIcon, setEditIcon] = useState('Target');

  const categories: { id: ChallengeCategory | 'all'; labelKey: string }[] = [
    { id: 'all', labelKey: 'catalog.tab_all' },
    { id: 'tazkiyah', labelKey: 'catalog.tab_tazkiyah' },
    { id: 'ibadah', labelKey: 'catalog.tab_ibadah' },
    { id: 'akhlaq', labelKey: 'catalog.tab_akhlaq' },
    { id: 'custom', labelKey: 'catalog.tab_custom' },
  ];

  const filteredChallenges = allChallenges.filter((ch) => {
    if (activeCategory === 'all') return true;
    return ch.category === activeCategory;
  });

  const getIconComponent = (iconName: string) => {
    const matched = AVAILABLE_TRACK_ICONS.find(i => i.id === iconName);
    if (matched) return matched.icon;
    switch (iconName) {
      case 'Shield': return Shield;
      case 'Flame': return Flame;
      case 'Moon': return Moon;
      case 'BookOpen': return BookOpen;
      case 'Heart': return Heart;
      case 'Anchor': return Anchor;
      case 'EyeOff': return EyeOff;
      case 'Compass': return Compass;
      case 'Target': return Target;
      case 'Star': return Star;
      case 'Feather': return Feather;
      case 'Crown': return Crown;
      case 'Key': return Key;
      case 'Sun': return Sun;
      case 'Droplet': return Droplet;
      case 'Award': return Award;
      case 'Zap': return Zap;
      case 'Smile': return Smile;
      case 'Sunrise': return Sunrise;
      case 'Clock': return Clock;
      case 'Bell': return Bell;
      case 'Leaf': return Leaf;
      case 'Gem': return Gem;
      case 'Scale': return Scale;
      case 'Eye': return Eye;
      case 'MessageSquare': return MessageSquare;
      case 'CheckCircle': return CheckCircle;
      default: return Sparkles;
    }
  };

  const handleStartChallenge = (challengeId: string) => {
    const target = allChallenges.find(c => c.id === challengeId);
    if (!target) return;
    setConfirmTrack(target);
  };

  const executeTrackStart = (targetTrack: ChallengeTrack, mode: 'primary' | 'parallel' = 'primary') => {
    startNewArbainiya(targetTrack.id, mode);
    setConfirmTrack(null);
    setSelectedChallengeForDetails(null);
    onChallengeSelected();
  };

  const handleOpenEdit = (e: React.MouseEvent, challenge: ChallengeTrack) => {
    e.stopPropagation();
    setEditingChallenge(challenge);
    setEditTitle(challenge.defaultTitle);
    setEditTitleArabic(challenge.titleArabic || challenge.defaultTitle);
    setEditDesc(challenge.defaultDescription);
    setEditPrompt(challenge.focusPillars.defaultMusharataPrompt);
    setEditIcon(challenge.icon || 'Target');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChallenge || !editTitle.trim()) return;
    updateChallenge(editingChallenge.id, {
      defaultTitle: editTitle.trim(),
      titleArabic: editTitleArabic.trim() || editTitle.trim(),
      defaultDescription: editDesc.trim() || 'مسار أربعيني لتزكية وتهذيب النفس.',
      icon: editIcon,
      focusPillars: {
        ...editingChallenge.focusPillars,
        defaultMusharataPrompt: editPrompt.trim() || editingChallenge.focusPillars.defaultMusharataPrompt,
      }
    });
    setEditingChallenge(null);
  };

  const handleDelete = (e: React.MouseEvent, challenge: ChallengeTrack) => {
    e.stopPropagation();
    setChallengeToDelete(challenge);
  };

  const confirmDeleteTrack = () => {
    if (!challengeToDelete) return;
    deleteChallenge(challengeToDelete.id);
    if (selectedChallengeForDetails?.id === challengeToDelete.id) {
      setSelectedChallengeForDetails(null);
    }
    setChallengeToDelete(null);
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;

    createCustomChallenge({
      defaultTitle: customTitle.trim(),
      titleArabic: customTitleArabic.trim() || customTitle.trim(),
      defaultDescription: customDesc.trim() || 'مسار أربعيني لتزكية وتهذيب النفس.',
      icon: customIcon,
      focusPillars: {
        musharataPromptKey: 'custom',
        defaultMusharataPrompt: customPrompt.trim() || 'أعاهد الله اليوم على تقواه وحفظ الجوارح.',
        muraqabaChecklistKeys: [],
        defaultMuraqabaChecklist: ['حضور القلب والذكر', 'مراقبة الجوارح'],
        muhasabaCriteriaKeys: [],
        defaultMuhasabaCriteria: ['هل وفيت بعهدك اليوم؟'],
      },
    }, true);

    setCustomTitle('');
    setCustomTitleArabic('');
    setCustomDesc('');
    setCustomPrompt('');
    setCustomIcon('Target');
    setIsCreateModalOpen(false);
    onChallengeSelected();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6 pb-24" dir={direction}>
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <h2 className="font-cairo text-2xl sm:text-3xl font-extrabold text-white">
            {translate('catalog.title')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl font-cairo">
            {translate('catalog.subtitle')}
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-950/40 hover:brightness-110 transition-all shrink-0 font-cairo"
        >
          <Plus className="h-4 w-4" />
          <span>{translate('catalog.create_custom_btn')}</span>
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-semibold transition-all font-cairo ${
              activeCategory === cat.id
                ? 'bg-emerald-500 text-black shadow-md shadow-emerald-950/30'
                : 'bg-[#161B22] border border-white/[0.06] text-slate-400 hover:text-white hover:border-white/[0.12]'
            }`}
          >
            {translate(cat.labelKey)}
          </button>
        ))}
      </div>

      {/* Tracks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredChallenges.map((challenge) => {
          const Icon = getIconComponent(challenge.icon);
          const matchingActiveProg = activePrograms.find(p => p.challengeId === challenge.id);
          const isActive = Boolean(matchingActiveProg);

          return (
            <div
              key={challenge.id}
              onClick={() => setSelectedChallengeForDetails(challenge)}
              className={`glass-card glass-card-hover cursor-pointer rounded-3xl p-6 border relative overflow-hidden transition-all flex flex-col justify-between ${
                isActive
                  ? 'border-emerald-500/60 bg-emerald-500/[0.08] shadow-xl shadow-emerald-950/40'
                  : 'border-white/[0.08] hover:border-emerald-500/40'
              }`}
            >
              <div>
                {/* Header info */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {challenge.isCustom && (
                      <button
                        type="button"
                        onClick={(e) => handleOpenEdit(e, challenge)}
                        className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08]"
                        title={language === 'ar' ? 'تعديل المسار' : 'Edit Track'}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {challenge.isCustom && (
                      <button
                        type="button"
                        onClick={(e) => handleDelete(e, challenge)}
                        className="p-1 rounded-lg text-rose-400/80 hover:text-rose-300 hover:bg-rose-500/10 transition-colors"
                        title={language === 'ar' ? 'حذف المسار' : 'Delete Track'}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {isActive ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 px-3 py-1 text-xs font-bold text-emerald-300 font-cairo">
                        <Check className="h-3.5 w-3.5" />
                        <span>{translate('catalog.active_badge')}</span>
                      </span>
                    ) : (
                      <span className="rounded-full border border-white/[0.06] bg-white/[0.03] px-2.5 py-0.5 text-[11px] font-medium text-slate-400 font-cairo">
                        {challenge.category === 'tazkiyah' ? 'تزكية' : challenge.category === 'ibadah' ? 'عبادة' : challenge.category === 'custom' ? 'مخصص' : 'أخلاق'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Title */}
                <h3 className="font-cairo text-base font-bold text-white mb-1">
                  {language === 'ar' || language === 'ur' ? challenge.titleArabic : challenge.defaultTitle}
                </h3>
                {language !== 'ar' && (
                  <p className="font-arabic text-sm text-amber-300/80 mb-2">
                    {challenge.titleArabic}
                  </p>
                )}

                {/* Description */}
                <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed mb-4 font-cairo">
                  {challenge.defaultDescription}
                </p>
              </div>

              {/* Footer details trigger */}
              <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs font-semibold text-emerald-400 font-cairo">
                <span>{isActive ? (language === 'ar' ? `مسار نشط (اليوم ${matchingActiveProg?.currentDay} من ٤٠)` : `Active (Day ${matchingActiveProg?.currentDay} of 40)`) : translate('catalog.start_btn')}</span>
                <ChevronRight className="h-4 w-4 rtl:rotate-180" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Challenge Details Modal / Preview */}
      {selectedChallengeForDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            onClick={() => setSelectedChallengeForDetails(null)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm" 
          />

          <div 
            dir={direction}
            className="relative w-full max-w-xl rounded-3xl border border-white/[0.12] bg-[#161B22] p-6 sm:p-8 shadow-2xl shadow-emerald-950/50 text-slate-100 max-h-[88vh] overflow-y-auto"
          >
            <button
              onClick={() => setSelectedChallengeForDetails(null)}
              className="absolute top-4 right-4 rtl:right-auto rtl:left-4 rounded-xl p-2 text-slate-400 hover:bg-white/[0.06] hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-white/[0.08] pb-4 mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                <Sparkles className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-cairo text-lg font-bold text-white">
                  {selectedChallengeForDetails.titleArabic || selectedChallengeForDetails.defaultTitle}
                </h3>
                <p className="text-xs text-slate-400 font-cairo mt-0.5">
                  برنامج مجاهدة وتزكية لمدة أربعين يوماً متواصلة
                </p>
              </div>
            </div>

            <div className="space-y-4 text-xs text-slate-300 leading-relaxed font-cairo">
              <p className="text-sm">{selectedChallengeForDetails.defaultDescription}</p>

              {/* Morning Covenant */}
              <div className="p-4 rounded-2xl border border-amber-500/20 bg-amber-500/5 space-y-1">
                <span className="font-bold text-amber-300 block">
                  ١. عهد المشارطة الصباحي (المشارطة):
                </span>
                <p className="italic text-slate-200">
                  «{selectedChallengeForDetails.focusPillars.defaultMusharataPrompt}»
                </p>
              </div>

              {/* Muraqaba checklist */}
              <div className="p-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 space-y-1.5">
                <span className="font-bold text-emerald-300 block">
                  ٢. معالم المراقبة طوال النهار (المراقبة):
                </span>
                <ul className="list-disc list-inside space-y-1 text-slate-200">
                  {selectedChallengeForDetails.focusPillars.defaultMuraqabaChecklist.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              {/* Muhasaba Criteria */}
              <div className="p-4 rounded-2xl border border-indigo-500/20 bg-indigo-500/5 space-y-1.5">
                <span className="font-bold text-indigo-300 block">
                  ٣. ميزان المحاسبة الليلية (المحاسبة):
                </span>
                <ul className="list-disc list-inside space-y-1 text-slate-200">
                  {selectedChallengeForDetails.focusPillars.defaultMuhasabaCriteria.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-end gap-3 font-cairo">
              <button
                type="button"
                onClick={() => setSelectedChallengeForDetails(null)}
                className="px-4 py-2.5 rounded-xl border border-white/[0.08] bg-white/[0.04] text-xs font-semibold text-slate-300 hover:text-white"
              >
                {translate('common.cancel')}
              </button>

              {activePrograms.length > 0 && (
                <button
                  type="button"
                  onClick={() => executeTrackStart(selectedChallengeForDetails, 'parallel')}
                  className="px-4 py-2.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 text-cyan-300 text-xs font-bold hover:bg-cyan-500/20 transition-colors flex items-center justify-center gap-2"
                >
                  <Layers className="h-4 w-4" />
                  <span>{language === 'ar' ? 'بدء كمسار موازٍ (إضافي)' : 'Start as Parallel Track'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleStartChallenge(selectedChallengeForDetails.id)}
                className="px-6 py-2.5 rounded-xl bg-emerald-500 text-black text-xs font-bold shadow-lg shadow-emerald-950/40 hover:bg-emerald-400 transition-colors"
              >
                {language === 'ar' ? 'البدء / استبدال كمسار رئيسي' : 'Start as Primary Track'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Custom Track Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            onClick={() => setIsCreateModalOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm" 
          />

          <form 
            onSubmit={handleCreateCustom}
            dir={direction}
            className="relative w-full max-w-lg rounded-3xl border border-white/[0.12] bg-[#161B22] p-6 sm:p-8 shadow-2xl shadow-emerald-950/50 text-slate-100 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <h3 className="font-cairo text-lg font-bold text-white flex items-center gap-2">
                <Target className="h-5 w-5 text-emerald-400" />
                <span>{translate('catalog.create_custom_btn')}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 font-cairo">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  اسم المسار الأربعيني *
                </label>
                <input
                  type="text"
                  required
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="مثال: حفظ السر، أو صلاة الفجر في المسجد"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  وصف مختصر للمسار
                </label>
                <textarea
                  rows={3}
                  value={customDesc}
                  onChange={(e) => setCustomDesc(e.target.value)}
                  placeholder="بيان الهدف الروحي من المجاهدة..."
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  صيغة عهد المشارطة الصباحي
                </label>
                <input
                  type="text"
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="أعاهد الله اليوم على..."
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              {/* Icon Selector Grid */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-300">
                    {translate('catalog.select_icon')}
                  </label>
                  <span className="text-[11px] text-emerald-400 font-bold flex items-center gap-1">
                    {language === 'ar' ? 'المحدد:' : 'Selected:'} {AVAILABLE_TRACK_ICONS.find(i => i.id === customIcon)?.[language === 'ar' ? 'labelAr' : 'labelEn'] || customIcon}
                  </span>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 max-h-48 overflow-y-auto p-2 rounded-2xl border border-white/[0.08] bg-[#0D1117]/80">
                  {AVAILABLE_TRACK_ICONS.map((item) => {
                    const IconComp = item.icon;
                    const isSelected = customIcon === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setCustomIcon(item.id)}
                        title={language === 'ar' ? item.labelAr : item.labelEn}
                        className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all text-center group ${
                          isSelected
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 ring-2 ring-emerald-500/30 scale-105 shadow-md shadow-emerald-950/40'
                            : 'bg-white/[0.02] border-white/[0.06] text-slate-400 hover:text-white hover:border-white/20 hover:bg-white/[0.06]'
                        }`}
                      >
                        <IconComp className={`h-5 w-5 mb-1 transition-transform group-hover:scale-110 ${isSelected ? 'text-emerald-400' : 'text-slate-300'}`} />
                        <span className="text-[9px] truncate max-w-full leading-tight font-sans">
                          {language === 'ar' ? item.labelAr : item.labelEn}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/[0.08] flex justify-end gap-3 font-cairo">
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
              >
                {translate('common.cancel')}
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-emerald-500 text-black text-xs font-bold shadow-lg shadow-emerald-950/40 hover:bg-emerald-400 transition-colors flex items-center gap-1.5"
              >
                <Check className="h-4 w-4" />
                <span>{translate('catalog.save_custom') || (language === 'ar' ? 'حفظ وبدء المسار الأربعيني' : 'Save and Start Track')}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* In-App Confirmation Modal for Starting/Switching Track */}
      {confirmTrack && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div 
            onClick={() => setConfirmTrack(null)}
            className="fixed inset-0 bg-black/85 backdrop-blur-md" 
          />

          <div 
            dir={direction}
            className="relative w-full max-w-md rounded-3xl border border-amber-500/30 bg-[#161B22] p-6 sm:p-7 shadow-2xl shadow-amber-950/50 text-slate-100 font-cairo space-y-5"
          >
            {/* Header Icon and Title */}
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">
                  {language === 'ar' ? 'تأكيد اعتماد وبدء المسار الأربعيني' : 'Confirm 40-Day Journey'}
                </h3>
                <p className="text-xs text-slate-400">
                  {program.challengeId === confirmTrack.id
                    ? (language === 'ar' ? 'إعادة ضبط المسار الحالي إلى اليوم الأول' : 'Restart current track from Day 1')
                    : (language === 'ar' ? 'الانتقال إلى مسار تزكوي جديد' : 'Switch to a new spiritual track')}
                </p>
              </div>
            </div>

            {/* Track Info Card */}
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 space-y-2">
              <div className="text-[11px] text-slate-400">
                {language === 'ar' ? 'المسار المختار:' : 'Selected Track:'}
              </div>
              <div className="text-sm font-bold text-emerald-400">
                {confirmTrack.titleArabic || confirmTrack.defaultTitle}
              </div>
              <div className="text-xs text-slate-300">
                {confirmTrack.defaultDescription}
              </div>
            </div>

            {/* Explanation & Safety Reassurance */}
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-3.5 text-xs text-slate-200 leading-relaxed space-y-1.5">
              <div className="font-semibold text-amber-300">
                {language === 'ar' ? '⚡ ماذا سيحدث عند التأكيد؟' : '⚡ What happens upon confirmation?'}
              </div>
              <p className="text-[11px] text-slate-300">
                {language === 'ar'
                  ? '• تصفير عداد الأيام ليبدأ المسار من (اليوم ١ من ٤٠) بنسبة إنجاز ٠٪.'
                  : '• Day counter resets to Day 1 of 40 with 0% progress.'}
              </p>
              <p className="text-[11px] text-slate-300">
                {language === 'ar'
                  ? '• تصفير عداد السبحة للمسار الجديد.'
                  : '• Tasbih counter resets for the fresh start.'}
              </p>
              <p className="text-[11px] text-emerald-300/90 font-medium">
                {language === 'ar'
                  ? '✓ ملاحظاتك في الكشكول وسجل كفاراتك وتدارك العثرات السابقة ستبقى محفوظة بأمان في الأرشيف.'
                  : '✓ Your Kashkul reflections and past remedy history remain safely preserved.'}
              </p>
            </div>

            {/* Actions */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmTrack(null)}
                className="px-4 py-2.5 rounded-xl border border-white/[0.1] bg-white/[0.05] text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/[0.1] transition-colors"
              >
                {translate('common.cancel')}
              </button>

              {activePrograms.length > 0 && (
                <button
                  type="button"
                  onClick={() => executeTrackStart(confirmTrack, 'parallel')}
                  className="px-4 py-2.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 text-cyan-300 text-xs font-bold hover:bg-cyan-500/20 transition-colors flex items-center justify-center gap-2"
                >
                  <Layers className="h-4 w-4" />
                  <span>{language === 'ar' ? 'إضافة كمسار موازٍ' : 'Add as Parallel Track'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => executeTrackStart(confirmTrack, 'primary')}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 text-black text-xs font-bold shadow-lg shadow-emerald-950/40 hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2"
              >
                <Check className="h-4 w-4" />
                <span>{language === 'ar' ? 'البدء كمسار رئيسي (اليوم ١)' : 'Start as Primary (Day 1)'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Custom Challenge Modal */}
      {editingChallenge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            onClick={() => setEditingChallenge(null)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm" 
          />

          <form 
            onSubmit={handleSaveEdit}
            dir={direction}
            className="relative w-full max-w-lg rounded-3xl border border-white/[0.12] bg-[#161B22] p-6 sm:p-8 shadow-2xl shadow-emerald-950/50 text-slate-100 space-y-4 max-h-[90vh] overflow-y-auto z-10"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <h3 className="font-cairo text-lg font-bold text-white flex items-center gap-2">
                <Edit3 className="h-5 w-5 text-emerald-400" />
                <span>{language === 'ar' ? 'تعديل المسار المخصص' : 'Edit Custom Track'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditingChallenge(null)}
                className="rounded-xl p-2 text-slate-400 hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 font-cairo">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  عنوان المسار بالعربية *
                </label>
                <input
                  type="text"
                  required
                  value={editTitleArabic}
                  onChange={(e) => {
                    setEditTitleArabic(e.target.value);
                    if (!editTitle) setEditTitle(e.target.value);
                  }}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  وصف المسار والغاية منه *
                </label>
                <textarea
                  rows={2}
                  required
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  نص عهد المشارطة الصباحي *
                </label>
                <input
                  type="text"
                  required
                  value={editPrompt}
                  onChange={(e) => setEditPrompt(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  أيقونة المسار
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-36 overflow-y-auto p-1">
                  {AVAILABLE_TRACK_ICONS.map((item) => {
                    const IconComp = item.icon;
                    const isSelected = editIcon === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setEditIcon(item.id)}
                        className={`flex flex-col items-center gap-1 p-2 rounded-xl border transition-all ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                            : 'border-white/[0.06] bg-[#0D1117] text-slate-400 hover:text-white'
                        }`}
                      >
                        <IconComp className="h-4 w-4" />
                        <span className="text-[9px] truncate max-w-[50px]">{item.labelAr}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3 font-cairo">
              <button
                type="button"
                onClick={() => setEditingChallenge(null)}
                className="px-4 py-2.5 rounded-xl border border-white/[0.1] bg-white/[0.05] text-xs font-semibold text-slate-300 hover:text-white"
              >
                {translate('common.cancel')}
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-emerald-500 text-black text-xs font-bold shadow-lg shadow-emerald-950/40 hover:bg-emerald-400 transition-colors"
              >
                {language === 'ar' ? 'حفظ التعديلات' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Custom Track Confirmation Modal */}
      {challengeToDelete && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div 
            onClick={() => setChallengeToDelete(null)}
            className="fixed inset-0 bg-black/85 backdrop-blur-md" 
          />

          <div 
            dir={direction}
            className="relative w-full max-w-md rounded-3xl border border-rose-500/30 bg-[#161B22] p-6 sm:p-7 shadow-2xl shadow-rose-950/50 text-slate-100 font-cairo space-y-5 z-10"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400">
                <Trash2 className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-bold text-white">
                  {language === 'ar' ? 'تأكيد حذف المسار المخصص' : 'Delete Custom Track'}
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {language === 'ar' ? 'هل أنت متأكد من حذف هذا المسار المخصص نهائياً؟' : 'Are you sure you want to permanently delete this custom track?'}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 text-xs text-rose-200">
              <p className="font-bold text-white mb-1">
                {challengeToDelete.titleArabic || challengeToDelete.defaultTitle}
              </p>
              <p className="text-[11px] text-slate-400 line-clamp-2">
                {challengeToDelete.defaultDescription}
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setChallengeToDelete(null)}
                className="px-4 py-2.5 rounded-xl border border-white/[0.08] bg-white/[0.04] text-xs font-semibold text-slate-300 hover:text-white transition-colors"
              >
                {translate('common.cancel')}
              </button>
              <button
                type="button"
                onClick={confirmDeleteTrack}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-950/50 transition-all flex items-center gap-1.5"
              >
                <Trash2 className="h-4 w-4" />
                <span>{language === 'ar' ? 'نعم، احذف المسار' : 'Yes, Delete Track'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
