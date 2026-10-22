import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { 
  Language, 
  TextDirection, 
  AppTheme,
  UserProgram, 
  ChallengeTrack, 
  DayLog, 
  DayStatus, 
  UserSettings, 
  TasbihState,
  MoodType,
  DailyWisdom,
  DailyAyahIrfan,
  KashkulEntry,
  SinPunishment,
  SinFolder,
  SinTag,
  SelectedRemedy,
  TasbihCounter,
  MuraqabaEntry,
  VigilancePillar
} from '../types';
import { LANGUAGE_METADATA, t } from '../i18n/translations';
import { PREBUILT_CHALLENGES } from '../data/challenges';
import { DAILY_WISDOM_COLLECTION, DAILY_AYAH_IRFAN_COLLECTION } from '../data/wisdom';
import { DEFAULT_SINS_AND_PUNISHMENTS, DEFAULT_SIN_FOLDERS, DEFAULT_SIN_TAGS, POPULAR_KASAS_TAGS } from '../data/sinsTable';
import { soundFx, triggerHaptic } from '../utils/audio';
import { notificationService } from '../services/notificationService';
import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  db, 
  doc, 
  setDoc, 
  getDoc,
  User 
} from '../services/firebase';

const STORAGE_KEYS = {
  LANGUAGE: 'forty_app_language_v3',
  THEME: 'forty_app_theme_v3',
  PROGRAM: 'forty_active_program_v3',
  ACTIVE_PROGRAMS: 'forty_active_programs_v3',
  ACTIVE_PROGRAM_ID: 'forty_active_program_id_v3',
  ARCHIVED_PROGRAMS: 'forty_archived_programs_v3',
  CUSTOM_TRACKS: 'forty_custom_tracks_v3',
  SETTINGS: 'forty_user_settings_v3',
  TASBIH: 'forty_tasbih_state_v3',
  TASBIH_COUNTERS: 'forty_tasbih_counters_v3',
  KASHKUL_ENTRIES: 'forty_kashkul_entries_v3',
  VIGILANCE_PILLARS: 'forty_vigilance_pillars_v3',
  SINS_TABLE: 'forty_sins_table_v3',
  SIN_FOLDERS: 'forty_sin_folders_v3',
  SIN_TAGS: 'forty_sin_tags_v3',
  LAST_BACKUP: 'forty_last_backup_date_v3',
};

export interface BackupRestoredInfo {
  tracksCount: number;
  activeTrackTitle: string;
  notesCount: number;
  sinsCount: number;
  logsCount: number;
  tasbihCount: number;
  restoredAt: string;
  source: 'cloud' | 'local_snapshot' | 'file';
}

const DEFAULT_SETTINGS: UserSettings = {
  language: 'ar',
  theme: 'dark',
  soundEnabled: true,
  hapticEnabled: true,
  hijriDayOffset: 0,
  
  notificationsEnabled: true,
  musharataEnabled: true,
  reminderMorning: '05:00',
  
  muraqabaEnabled: true,
  randomPresenceEnabled: true,
  randomPresenceFrequency: 3,
  
  muhasabaEnabled: true,
  reminderEvening: '20:30',
  
  quranReminderEnabled: true,
  quranReminderTime: '18:00',
  duaKumaylEnabled: true,
  duaKumaylTime: '21:00',
  duaTawassulEnabled: true,
  duaTawassulTime: '20:45',
  
  customAlarms: [
    {
      id: 'alarm_def_1',
      title: 'وقفة حضور قلبي واستغفار',
      time: '14:30',
      enabled: true,
      category: 'muraqaba',
      soundEnabled: true,
    }
  ],
  
  journalPrivacyLock: false,
  autoAdvanceZahraTasbih: true,
  autoBackupEnabled: true,
  autoBackupTime: '03:00',
};

const DEFAULT_TASBIH_COUNTERS: TasbihCounter[] = [
  {
    id: 'zahra',
    titleAr: 'تَسْبِيحُ فَاطِمَةَ الزَّهْرَاءِ (ع)',
    titleEn: 'Tasbih of Lady Fatima az-Zahra (as)',
    target: 34,
    descAr: '٣٤ تكبيرة، ثم ٣٣ تحميدة، ثم ٣٣ تسبيحة — أمان من الشقاء ودرع للمؤمن',
    descEn: '34 Allahu Akbar, 33 Alhamdulillah, 33 SubhanAllah',
    isDefault: true,
  },
  {
    id: 'salawat',
    titleAr: 'الصَّلَاةُ عَلَىٰ مُحَمَّدٍ وَآلِ مُحَمَّدٍ',
    titleEn: 'Salawat upon the Prophet and his Household',
    target: 100,
    descAr: 'أثقل ما يوضع في الميزان يوم القيامة وبلسم القلوب وطارد للهموم',
    descEn: 'Salawat 100 times',
    isDefault: true,
  },
  {
    id: 'istighfar',
    titleAr: 'أَسْتَغْفِرُ اللَّهَ رَبِّي وَأَتُوبُ إِلَيْهِ',
    titleEn: 'Astaghfirullah wa Atubu Ilayh',
    target: 100,
    descAr: 'ممحاة الذنوب، جالب الرزق، ومفتاح السكينة وراحة البال',
    descEn: 'Seeking forgiveness 100 times',
    isDefault: true,
  },
  {
    id: 'yunusi',
    titleAr: 'الذِّكْرُ الْيُونُسِيُّ',
    titleEn: 'Dhikr Yunusi (Supplication of Jonah)',
    target: 100,
    descAr: 'لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ — كاشف الكروب',
    descEn: 'Reliever of distress and inner turmoil',
    isDefault: true,
  },
  {
    id: 'hawqala',
    titleAr: 'الْحَوْقَلَةُ (لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ)',
    titleEn: 'Al-Hawqala',
    target: 100,
    descAr: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ — كنز من كنوز الجنة ودفع للبلاء',
    descEn: 'La hawla wa la quwwata illa billah',
    isDefault: true,
  },
  {
    id: 'subhan_allah_bihamdihi',
    titleAr: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ سُبْحَانَ اللَّهِ الْعَظِيمِ',
    titleEn: 'SubhanAllah wa bihamdihi SubhanAllah al-Azim',
    target: 100,
    descAr: 'كلمتان خفيفتان على اللسان ثقيلتان في الميزان حبيبتان إلى الرحمن',
    descEn: 'Glorification and Praise',
    isDefault: true,
  },
  {
    id: 'ya_hayyu_ya_qayyum',
    titleAr: 'يَا حَيُّ يَا قَيُّومُ',
    titleEn: 'Ya Hayyu Ya Qayyum',
    target: 100,
    descAr: 'اسم الله الأعظم لإحياء القلوب الميتة وفتح أبواب الفرج',
    descEn: 'O Ever-Living, O Self-Subsisting',
    isDefault: true,
  },
  {
    id: 'tahlil',
    titleAr: 'لَا إِلَٰهَ إِلَّا اللَّهُ الْمَلِكُ الْحَقُّ الْمُبِينُ',
    titleEn: 'La ilaha illa Allah al-Malik al-Haqq al-Mubin',
    target: 100,
    descAr: 'أمان من الفقر والأنس من وحشة القبر وجلب للغنى',
    descEn: 'The Sovereign, the Evident Truth',
    isDefault: true,
  }
];

const DEFAULT_VIGILANCE_PILLARS: VigilancePillar[] = [
  {
    id: 'tongue',
    title: 'حفظ اللسان',
    description: 'الصمت عن الغيبة، والنميمة، وفضول الكلام، وتزيين اللسان بالذكر الدائم.',
    iconName: 'ShieldCheck',
    color: 'amber',
    isDefault: true,
  },
  {
    id: 'eye',
    title: 'غض البصر',
    description: 'صيانة العين عن المحرمات والشبهات، واستعمالها في التدبر والنظر العبري.',
    iconName: 'Eye',
    color: 'cyan',
    isDefault: true,
  },
  {
    id: 'heart',
    title: 'طهارة القلب والسر',
    description: 'نفي الرياء والحسد والعجب، وعقد النية خالصة لله رب العالمين.',
    iconName: 'Heart',
    color: 'rose',
    isDefault: true,
  },
  {
    id: 'presence',
    title: 'حضور المراقبة',
    description: 'اليقين بأنك في محضر الله الحق، «أَلَمْ يَعْلَمْ بِأَنَّ اللَّهَ يَرَىٰ».',
    iconName: 'CircleDot',
    color: 'emerald',
    isDefault: true,
  },
];

const DEFAULT_TASBIH: TasbihState = {
  currentCount: 0,
  targetCount: 34,
  selectedDhikrId: 'zahra',
  totalLifetimeCount: 0,
  zahraStage: 0,
};

const INITIAL_KASHKUL: KashkulEntry[] = [];

/**
 * Calculates which day (1 to 40) a user is currently on in their 40-day journey,
 * comparing start date (calendar day) to today's date in local time.
 */
export function getCalendarDayNumber(startDateStr?: string, fallbackFirstDayDate?: string): number {
  try {
    let start: Date | null = null;
    if (startDateStr) {
      const parsed = new Date(startDateStr);
      if (!isNaN(parsed.getTime())) start = parsed;
    }
    if (!start && fallbackFirstDayDate) {
      const parsed = new Date(fallbackFirstDayDate);
      if (!isNaN(parsed.getTime())) start = parsed;
    }
    if (!start) return 1;

    const now = new Date();
    // Normalize to midnight local time to avoid timezone or hour discrepancies
    const startMidnight = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
    const nowMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

    const diffDays = Math.round((nowMidnight - startMidnight) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return 1;

    // Day 1 on start date, Day 2 on next day, ..., capped at 40
    return Math.min(40, Math.max(1, diffDays + 1));
  } catch {
    return 1;
  }
}

/**
 * Synchronizes a program with the real current calendar day:
 * - Updates currentDay to the actual calendar day elapsed since startDate.
 * - Flags unrecorded past days (d < currentDay with no input) as 'missed' ("لم يتم التسجيل").
 * - Preserves any completed, remedied, or slipped records.
 */
export function syncProgramDays(prog: UserProgram): UserProgram {
  if (!prog || !prog.id) return prog;

  const realCurrentDay = prog.isCompleted ? 40 : getCalendarDayNumber(prog.startDate, prog.logs?.[1]?.date);
  const logs: Record<number, DayLog> = { ...(prog.logs || {}) };
  const startTimestamp = prog.startDate ? new Date(prog.startDate).getTime() : Date.now();

  for (let d = 1; d <= 40; d++) {
    const defaultDate = new Date(startTimestamp + (d - 1) * 86400000).toISOString().split('T')[0];
    const existingLog = logs[d];

    if (!existingLog) {
      logs[d] = {
        dayNumber: d,
        date: defaultDate,
        status: d < realCurrentDay ? 'missed' : 'pending',
        musharataCompleted: false,
        muraqabaCheckInsCount: 0,
        muhasabaCompleted: false,
        performanceGrade: 'excellent',
        ratings: { intentionKept: 5, vigilanceMaintained: 5, innerPeace: 5 },
        remedyRequired: false,
        remedyCompleted: false,
      };
    } else {
      const isPastDay = d < realCurrentDay;
      const isRecorded = existingLog.muhasabaCompleted || 
                         existingLog.status === 'completed' || 
                         existingLog.status === 'slipped_remedied' || 
                         existingLog.status === 'slipped_unremedied';

      let updatedStatus = existingLog.status;
      if (isPastDay && !isRecorded) {
        updatedStatus = 'missed';
      }

      logs[d] = {
        ...existingLog,
        date: existingLog.date || defaultDate,
        status: updatedStatus,
      };
    }
  }

  return {
    ...prog,
    currentDay: realCurrentDay,
    logs,
  };
}

function createInitialProgram(challenge: ChallengeTrack, customStartDate?: string): UserProgram {
  const start = customStartDate ? new Date(customStartDate) : new Date();
  const logs: Record<number, DayLog> = {};

  for (let d = 1; d <= 40; d++) {
    logs[d] = {
      dayNumber: d,
      date: new Date(start.getTime() + (d - 1) * 86400000).toISOString().split('T')[0],
      status: 'pending',
      musharataCompleted: false,
      muraqabaCheckInsCount: 0,
      muhasabaCompleted: false,
      performanceGrade: 'excellent',
      ratings: { intentionKept: 5, vigilanceMaintained: 5, innerPeace: 5 },
      remedyRequired: false,
      remedyCompleted: false,
    };
  }

  const currentDay = getCalendarDayNumber(start.toISOString());

  return {
    id: 'prog_' + challenge.id + '_' + Date.now(),
    challengeId: challenge.id,
    title: challenge.titleArabic || challenge.defaultTitle,
    category: challenge.category,
    startDate: start.toISOString(),
    currentDay: currentDay,
    isCompleted: false,
    logs,
    mercyRecoveriesUsed: 0,
  };
}

interface AppContextType {
  language: Language;
  direction: TextDirection;
  theme: AppTheme;
  setLanguage: (lang: Language) => void;
  setTheme: (theme: AppTheme) => void;
  toggleTheme: () => void;
  translate: (key: string, params?: Record<string, string | number>) => string;
  
  // Auth & Cloud Sync
  user: User | null;
  authLoading: boolean;
  cloudSyncing: boolean;
  lastCloudSync: string | null;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  
  // Multiple Arbainiyat (Multi-track 40-day pathways for multiple traits)
  activePrograms: UserProgram[];
  activeProgramId: string;
  program: UserProgram;
  activeChallenge: ChallengeTrack;
  allChallenges: ChallengeTrack[];
  customChallenges: ChallengeTrack[];
  switchActiveProgram: (programId: string) => void;
  startNewArbainiya: (challengeId: string, mode?: 'primary' | 'parallel') => void;
  stopArbainiya: (programId: string) => void;
  resetArbainiyaToDay1: (programId: string) => void;
  resetTrackToDayOne: (programId: string) => void;
  resetAllProgramsToDay1: () => void;
  updateChallenge: (id: string, updatedTrack: Partial<ChallengeTrack>) => void;
  deleteChallenge: (id: string) => void;

  // Backup & Cloud Sync
  performBackup: (isManual?: boolean) => Promise<boolean>;
  restoreFromBackup: () => Promise<boolean>;
  lastBackupDate: string | null;
  backupStatus: 'idle' | 'backing_up' | 'success' | 'error';
  backupErrorMessage: string | null;
  backupRestoredInfo: BackupRestoredInfo | null;
  exportDataJSON: () => boolean;
  importDataJSON: (fileContent: string) => Promise<{ success: boolean; message: string }>;
  
  todayLog: DayLog;
  settings: UserSettings;
  tasbihState: TasbihState;
  
  // Tasbih Counters (Masbaha CRUD)
  tasbihCounters: TasbihCounter[];
  addTasbihCounter: (counter: Omit<TasbihCounter, 'id'>) => void;
  updateTasbihCounter: (id: string, partial: Partial<TasbihCounter>) => void;
  deleteTasbihCounter: (id: string) => void;
  resetTasbihCountersToDefault: () => void;
  
  // Kashkul (Diary / Reflections)
  kashkulEntries: KashkulEntry[];
  addKashkulEntry: (entry: { title?: string; content: string; mood?: MoodType; tags?: string[]; dayNumber?: number }) => void;
  updateKashkulEntry: (id: string, partial: Partial<KashkulEntry>) => void;
  deleteKashkulEntry: (id: string) => void;
  clearAllKashkulEntries: () => void;

  // Vigilance Pillars
  vigilancePillars: VigilancePillar[];
  addVigilancePillar: (pillar: Omit<VigilancePillar, 'id'>) => void;
  updateVigilancePillar: (id: string, partial: Partial<VigilancePillar>) => void;
  deleteVigilancePillar: (id: string) => void;
  resetVigilancePillarsToDefault: () => void;
  
  // Sins & Punishments Table (Al-Saadi), Folders & Tags
  sinsList: SinPunishment[];
  sinFolders: SinFolder[];
  sinTags: SinTag[];
  addCustomSinPunishment: (item: { sin: string; punishment: string; sourceNote?: string; folderId?: string; tags?: string[] }) => void;
  updateSinPunishment: (id: number, partial: Partial<SinPunishment>) => void;
  deleteSinPunishment: (id: number) => void;
  addSinFolder: (folder: { name: string; description?: string; icon?: string; color?: string }) => string;
  updateSinFolder: (id: string, partial: Partial<SinFolder>) => void;
  deleteSinFolder: (id: string) => void;
  moveSinToFolder: (sinId: number, folderId: string) => void;
  addSinTag: (tag: string | { name: string; color?: string; icon?: string }) => void;
  updateSinTag: (oldTag: string, newTagData: string | { name: string; color?: string; icon?: string }) => void;
  deleteSinTag: (tag: string) => void;

  dailyWisdom: DailyWisdom;
  dailyAyah: DailyAyahIrfan;

  // Actions
  switchChallenge: (challengeId: string) => void;
  createCustomChallenge: (track: Partial<ChallengeTrack>, autoStart?: boolean) => ChallengeTrack;
  sealMusharata: (affirmation?: string, dayNumber?: number, programId?: string) => void;
  recordMuraqabaCheckIn: (note?: string, organ?: string, dayNumber?: number, programId?: string) => void;
  addMuraqabaEntry: (entry: { note: string; organ?: string; time?: string; dayNumber?: number; programId?: string }) => void;
  updateMuraqabaEntry: (dayNumber: number, entryId: string, updated: { note: string; organ?: string; time?: string }) => void;
  deleteMuraqabaEntry: (dayNumber: number, entryId: string) => void;
  submitMuhasaba: (data: {
    status: 'success' | 'slipped' | 'struggled';
    ratings: { intentionKept: number; vigilanceMaintained: number; innerPeace: number };
    slipDetails?: string;
    remedyId?: string;
    remedyCompleted: boolean;
    selectedRemedies?: SelectedRemedy[];
    journalEntry?: string;
    mood?: MoodType;
    programId?: string;
    dayNumber?: number;
  }) => void;
  applyMercyRemedy: (dayNumber: number, remedyId: string, customTitle?: string, programId?: string) => void;
  toggleDayRemedyItem: (dayNumber: number, remedyItemId: string, completed: boolean, programId?: string) => void;
  deleteDayRemedyItem: (programId: string, dayNumber: number, remedyItemId: string) => void;
  editDayRemedyItem: (programId: string, dayNumber: number, remedyItemId: string, updatedTitle: string, updatedDetails?: string) => void;
  clearAllRemediesHistory: () => void;
  pendingRemediesList: {
    dayNumber: number;
    date: string;
    remedy: SelectedRemedy;
    programId: string;
    programTitle: string;
    slipDetails?: string;
  }[];
  remediesHistoryList: {
    id: string;
    remedyId: string;
    title: string;
    punishment?: string;
    completed: boolean;
    completedAt?: string;
    dayNumber: number;
    date: string;
    programId: string;
    programTitle: string;
    slipDetails?: string;
  }[];
  
  // Tasbih actions
  incrementTasbih: () => void;
  resetTasbih: () => void;
  setTasbihConfig: (dhikrId: string, target: number) => void;
  
  // App Config
  updateSettings: (partial: Partial<UserSettings>) => void;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [lastCloudSync, setLastCloudSync] = useState<string | null>(null);

  // Sync to Cloud function helper
  const syncToCloud = useCallback(async (
    uid: string, 
    dataToSave: {
      program?: UserProgram;
      activePrograms?: UserProgram[];
      activeProgramId?: string;
      archivedPrograms?: UserProgram[];
      customChallenges?: ChallengeTrack[];
      settings?: UserSettings;
      tasbihState?: TasbihState;
      tasbihCounters?: TasbihCounter[];
      kashkulEntries?: KashkulEntry[];
      sinsList?: SinPunishment[];
      sinFolders?: SinFolder[];
      sinTags?: SinTag[];
      vigilancePillars?: VigilancePillar[];
      language?: Language;
      theme?: AppTheme;
    }
  ) => {
    if (!uid) return;
    try {
      setCloudSyncing(true);
      const userDocRef = doc(db, 'users', uid);
      const sanitized = JSON.parse(JSON.stringify({
        ...dataToSave,
        updatedAt: new Date().toISOString(),
      }));
      await setDoc(userDocRef, sanitized, { merge: true });
      setLastCloudSync(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch (err) {
      console.warn('Cloud sync error:', err);
    } finally {
      setCloudSyncing(false);
    }
  }, []);

  // Load Language
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LANGUAGE);
      if (saved && saved in LANGUAGE_METADATA) return saved as Language;
    } catch {}
    return 'ar';
  });

  // Load Theme
  const [theme, setThemeState] = useState<AppTheme>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME);
      if (saved === 'dark' || saved === 'light') return saved as AppTheme;
    } catch {}
    return 'dark';
  });

  // Settings
  const [settings, setSettings] = useState<UserSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved), language, theme };
    } catch {}
    return { ...DEFAULT_SETTINGS, language, theme };
  });

  // Custom Tracks
  const [customChallenges, setCustomChallenges] = useState<ChallengeTrack[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CUSTOM_TRACKS);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  // Active Programs (Multiple Arbainiyat pathways for multiple traits)
  const [activePrograms, setActivePrograms] = useState<UserProgram[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_PROGRAMS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((p: UserProgram) => syncProgramDays(p));
        }
      }
      const legacySaved = localStorage.getItem(STORAGE_KEYS.PROGRAM);
      if (legacySaved) {
        const p = JSON.parse(legacySaved);
        if (p && p.id) {
          return [syncProgramDays(p)];
        }
      }
    } catch {}
    return [createInitialProgram(PREBUILT_CHALLENGES[0])];
  });

  const [activeProgramId, setActiveProgramId] = useState<string>(() => {
    try {
      const savedId = localStorage.getItem(STORAGE_KEYS.ACTIVE_PROGRAM_ID);
      if (savedId) return savedId;
    } catch {}
    return activePrograms[0]?.id || '';
  });

  const [archivedPrograms, setArchivedPrograms] = useState<UserProgram[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ARCHIVED_PROGRAMS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  const program = useMemo(() => {
    return activePrograms.find(p => p.id === activeProgramId) || activePrograms[0] || createInitialProgram(PREBUILT_CHALLENGES[0]);
  }, [activePrograms, activeProgramId]);

  // Tasbih
  const [tasbihState, setTasbihState] = useState<TasbihState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TASBIH);
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_TASBIH;
  });

  // Tasbih Counters (Masbaha CRUD)
  const [tasbihCounters, setTasbihCounters] = useState<TasbihCounter[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TASBIH_COUNTERS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DEFAULT_TASBIH_COUNTERS;
  });

  // Vigilance Pillars (Muraqaba Organs & Stations)
  const [vigilancePillars, setVigilancePillars] = useState<VigilancePillar[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.VIGILANCE_PILLARS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DEFAULT_VIGILANCE_PILLARS;
  });

  const addVigilancePillar = useCallback((pillar: Omit<VigilancePillar, 'id'>) => {
    const newId = 'pillar_' + Date.now();
    const newItem: VigilancePillar = { ...pillar, id: newId };
    setVigilancePillars(prev => {
      const next = [...prev, newItem];
      try {
        localStorage.setItem(STORAGE_KEYS.VIGILANCE_PILLARS, JSON.stringify(next));
        localStorage.setItem('forty_last_local_write', new Date().toISOString());
      } catch {}
      if (user) {
        syncToCloud(user.uid, { vigilancePillars: next });
      }
      return next;
    });
    if (settings.soundEnabled) soundFx.playBell(528, 0.8);
    if (settings.hapticEnabled) triggerHaptic('medium');
  }, [user, syncToCloud, settings.soundEnabled, settings.hapticEnabled]);

  const updateVigilancePillar = useCallback((id: string, partial: Partial<VigilancePillar>) => {
    setVigilancePillars(prev => {
      const next = prev.map(p => p.id === id ? { ...p, ...partial } : p);
      try {
        localStorage.setItem(STORAGE_KEYS.VIGILANCE_PILLARS, JSON.stringify(next));
        localStorage.setItem('forty_last_local_write', new Date().toISOString());
      } catch {}
      if (user) {
        syncToCloud(user.uid, { vigilancePillars: next });
      }
      return next;
    });
    if (settings.hapticEnabled) triggerHaptic('light');
  }, [user, syncToCloud, settings.hapticEnabled]);

  const deleteVigilancePillar = useCallback((id: string) => {
    setVigilancePillars(prev => {
      const next = prev.filter(p => p.id !== id);
      try {
        localStorage.setItem(STORAGE_KEYS.VIGILANCE_PILLARS, JSON.stringify(next));
        localStorage.setItem('forty_last_local_write', new Date().toISOString());
      } catch {}
      if (user) {
        syncToCloud(user.uid, { vigilancePillars: next });
      }
      return next;
    });
    if (settings.hapticEnabled) triggerHaptic('light');
  }, [user, syncToCloud, settings.hapticEnabled]);

  const resetVigilancePillarsToDefault = useCallback(() => {
    setVigilancePillars(DEFAULT_VIGILANCE_PILLARS);
    try {
      localStorage.setItem(STORAGE_KEYS.VIGILANCE_PILLARS, JSON.stringify(DEFAULT_VIGILANCE_PILLARS));
      localStorage.setItem('forty_last_local_write', new Date().toISOString());
    } catch {}
    if (user) {
      syncToCloud(user.uid, { vigilancePillars: DEFAULT_VIGILANCE_PILLARS });
    }
  }, [user, syncToCloud]);

  const clearAllKashkulEntries = useCallback(() => {
    setKashkulEntries([]);
    try {
      localStorage.setItem(STORAGE_KEYS.KASHKUL_ENTRIES, JSON.stringify([]));
      localStorage.setItem('forty_last_local_write', new Date().toISOString());
    } catch {}
    if (user) {
      syncToCloud(user.uid, { kashkulEntries: [] });
    }
    if (settings.soundEnabled) soundFx.playBell(330, 0.7);
    if (settings.hapticEnabled) triggerHaptic('alarm');
  }, [user, syncToCloud, settings.soundEnabled, settings.hapticEnabled]);

  // Kashkul Entries (Diary notes anytime)
  const [kashkulEntries, setKashkulEntries] = useState<KashkulEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.KASHKUL_ENTRIES);
      if (saved) return JSON.parse(saved);
    } catch {}
    return INITIAL_KASHKUL;
  });

  // Sins Table (Kasas / Penalties)
  const [sinsList, setSinsList] = useState<SinPunishment[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SINS_TABLE);
      if (saved) {
        const parsed: SinPunishment[] = JSON.parse(saved);
        // Sanitize legacy folder IDs to 'saadi_table' or 'custom_remedies'
        return parsed.map(item => {
          let folderId = item.folderId;
          if (!folderId || ['tongue', 'heart', 'limbs_gaze', 'rights_worship'].includes(folderId)) {
            folderId = item.isCustom ? 'custom_remedies' : 'saadi_table';
          }
          // Ensure tags exist if missing
          const defaultItem = DEFAULT_SINS_AND_PUNISHMENTS.find(d => d.id === item.id);
          const tags = item.tags && item.tags.length > 0 
            ? item.tags 
            : (defaultItem?.tags || (item.isCustom ? ['كفارات مخصصة'] : ['تهذيب النفس']));
          return {
            ...item,
            folderId,
            tags
          };
        });
      }
    } catch {}
    return DEFAULT_SINS_AND_PUNISHMENTS;
  });

  // Sin Folders (Categories for Kasas & Remedies)
  const [sinFolders, setSinFolders] = useState<SinFolder[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SIN_FOLDERS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DEFAULT_SIN_FOLDERS;
  });

  // Sin Tags (Multi-tag topics with colors & icons for filtering and categorizing sins)
  const [sinTags, setSinTags] = useState<SinTag[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SIN_TAGS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Convert any string items to SinTag objects for backward compatibility
          return parsed.map((item, idx) => {
            if (typeof item === 'string') {
              const def = DEFAULT_SIN_TAGS.find(d => d.name === item);
              return def || { id: 'tag_' + idx + '_' + Date.now(), name: item, color: 'amber', icon: 'Tag' };
            }
            return item as SinTag;
          });
        }
      }
    } catch {}
    return DEFAULT_SIN_TAGS;
  });

  // Derived Direction
  const direction: TextDirection = LANGUAGE_METADATA[language]?.dir || 'rtl';

  // Apply Theme & Direction to DOM Root
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('dir', direction);
      document.documentElement.setAttribute('lang', language);
      document.documentElement.setAttribute('data-theme', theme);
      
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
      } else {
        document.documentElement.classList.add('light');
        document.documentElement.classList.remove('dark');
      }
    }
  }, [direction, language, theme]);

  // Ref to track if we have performed initial sync upon login
  const hasSyncedRef = useRef(false);

  // Monitor Firebase Auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);

      if (currentUser && !hasSyncedRef.current) {
        hasSyncedRef.current = true;
        // Fetch cloud data if available
        try {
          setCloudSyncing(true);
          const userDocRef = doc(db, 'users', currentUser.uid);
          const docSnap = await getDoc(userDocRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            
            // CONFLICT RESOLUTION: Check if local storage edits are newer than cloud backup
            const cloudUpdatedAt = data.updatedAt ? new Date(data.updatedAt).getTime() : 0;
            const localWriteStr = localStorage.getItem('forty_last_local_write');
            const localWriteTime = localWriteStr ? new Date(localWriteStr).getTime() : 0;

            const hasLocalData = localStorage.getItem(STORAGE_KEYS.ACTIVE_PROGRAMS);

            if (!hasLocalData || cloudUpdatedAt > localWriteTime) {
              // Cloud data is newer or local is empty, overwrite local storage and states
              let loadedPrograms: UserProgram[] = [];
              let loadedActiveId = '';

              if (data.activePrograms && Array.isArray(data.activePrograms) && data.activePrograms.length > 0) {
                loadedPrograms = data.activePrograms.map((p: any) => syncProgramDays(p));
                loadedActiveId = (data.activeProgramId && data.activePrograms.some((p: any) => p.id === data.activeProgramId))
                  ? data.activeProgramId
                  : data.activePrograms[0].id;
              } else if (data.program) {
                loadedPrograms = [syncProgramDays(data.program)];
                loadedActiveId = data.program.id;
              } else {
                const initial = createInitialProgram(PREBUILT_CHALLENGES[0]);
                loadedPrograms = [initial];
                loadedActiveId = initial.id;
              }

              setActivePrograms(loadedPrograms);
              setActiveProgramId(loadedActiveId);
              setArchivedPrograms(Array.isArray(data.archivedPrograms) ? data.archivedPrograms : []);

              localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAMS, JSON.stringify(loadedPrograms));
              localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAM_ID, loadedActiveId);
              const activeOne = loadedPrograms.find(p => p.id === loadedActiveId) || loadedPrograms[0];
              localStorage.setItem(STORAGE_KEYS.PROGRAM, JSON.stringify(activeOne));
              localStorage.setItem(STORAGE_KEYS.ARCHIVED_PROGRAMS, JSON.stringify(data.archivedPrograms || []));

              if (data.settings) {
                setSettings(prev => ({ ...prev, ...data.settings }));
                localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(data.settings));
              }
              if (data.customChallenges) {
                setCustomChallenges(data.customChallenges);
                localStorage.setItem(STORAGE_KEYS.CUSTOM_TRACKS, JSON.stringify(data.customChallenges));
              }
              if (data.tasbihState) {
                setTasbihState(data.tasbihState);
                localStorage.setItem(STORAGE_KEYS.TASBIH, JSON.stringify(data.tasbihState));
              }
              if (data.kashkulEntries) {
                setKashkulEntries(data.kashkulEntries);
                localStorage.setItem(STORAGE_KEYS.KASHKUL_ENTRIES, JSON.stringify(data.kashkulEntries));
              }
              if (data.sinsList) {
                setSinsList(data.sinsList);
                localStorage.setItem(STORAGE_KEYS.SINS_TABLE, JSON.stringify(data.sinsList));
              }
              if (data.sinFolders) {
                setSinFolders(data.sinFolders);
                localStorage.setItem(STORAGE_KEYS.SIN_FOLDERS, JSON.stringify(data.sinFolders));
              }
              if (data.sinTags) {
                setSinTags(data.sinTags);
                localStorage.setItem(STORAGE_KEYS.SIN_TAGS, JSON.stringify(data.sinTags));
              }
              if (data.vigilancePillars) {
                setVigilancePillars(data.vigilancePillars);
                localStorage.setItem(STORAGE_KEYS.VIGILANCE_PILLARS, JSON.stringify(data.vigilancePillars));
              }
              if (data.language) {
                setLanguageState(data.language);
                localStorage.setItem(STORAGE_KEYS.LANGUAGE, data.language);
              }
              if (data.theme) {
                setThemeState(data.theme);
                localStorage.setItem(STORAGE_KEYS.THEME, data.theme);
              }
              setLastCloudSync(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
            } else {
              // Local data is newer than cloud data or cloud data doesn't exist yet. Push local data to Cloud!
              const localActivePrograms = JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVE_PROGRAMS) || '[]');
              const localProgram = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROGRAM) || 'null');
              
              await syncToCloud(currentUser.uid, {
                activePrograms: localActivePrograms.length > 0 ? localActivePrograms : undefined,
                program: localProgram || undefined,
                archivedPrograms: JSON.parse(localStorage.getItem(STORAGE_KEYS.ARCHIVED_PROGRAMS) || '[]'),
                settings: JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS) || 'null') || undefined,
                customChallenges: JSON.parse(localStorage.getItem(STORAGE_KEYS.CUSTOM_TRACKS) || '[]'),
                tasbihState: JSON.parse(localStorage.getItem(STORAGE_KEYS.TASBIH) || 'null') || undefined,
                kashkulEntries: JSON.parse(localStorage.getItem(STORAGE_KEYS.KASHKUL_ENTRIES) || '[]'),
                sinsList: JSON.parse(localStorage.getItem(STORAGE_KEYS.SINS_TABLE) || '[]'),
                sinFolders: JSON.parse(localStorage.getItem(STORAGE_KEYS.SIN_FOLDERS) || '[]'),
                sinTags: JSON.parse(localStorage.getItem(STORAGE_KEYS.SIN_TAGS) || '[]'),
                vigilancePillars: JSON.parse(localStorage.getItem(STORAGE_KEYS.VIGILANCE_PILLARS) || '[]'),
                language: localStorage.getItem(STORAGE_KEYS.LANGUAGE) as Language || undefined,
                theme: localStorage.getItem(STORAGE_KEYS.THEME) as AppTheme || undefined,
              });
            }
          } else {
            // First time login - seed initial user profile in Firestore
            const localActivePrograms = JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVE_PROGRAMS) || '[]');
            const localProgram = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROGRAM) || 'null');

            await syncToCloud(currentUser.uid, {
              program: localProgram || undefined,
              activePrograms: localActivePrograms.length > 0 ? localActivePrograms : undefined,
              archivedPrograms: JSON.parse(localStorage.getItem(STORAGE_KEYS.ARCHIVED_PROGRAMS) || '[]'),
              customChallenges: JSON.parse(localStorage.getItem(STORAGE_KEYS.CUSTOM_TRACKS) || '[]'),
              settings: JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS) || 'null') || undefined,
              tasbihState: JSON.parse(localStorage.getItem(STORAGE_KEYS.TASBIH) || 'null') || undefined,
              kashkulEntries: JSON.parse(localStorage.getItem(STORAGE_KEYS.KASHKUL_ENTRIES) || '[]'),
              sinsList: JSON.parse(localStorage.getItem(STORAGE_KEYS.SINS_TABLE) || '[]'),
              sinFolders: JSON.parse(localStorage.getItem(STORAGE_KEYS.SIN_FOLDERS) || '[]'),
              sinTags: JSON.parse(localStorage.getItem(STORAGE_KEYS.SIN_TAGS) || '[]'),
              vigilancePillars: JSON.parse(localStorage.getItem(STORAGE_KEYS.VIGILANCE_PILLARS) || '[]'),
              language: localStorage.getItem(STORAGE_KEYS.LANGUAGE) as Language || undefined,
              theme: localStorage.getItem(STORAGE_KEYS.THEME) as AppTheme || undefined,
            });
          }
        } catch (err) {
          console.warn('Error fetching cloud profile:', err);
        } finally {
          setCloudSyncing(false);
        }
      } else if (!currentUser) {
        hasSyncedRef.current = false;
      }
    });

    return () => unsubscribe();
  }, [syncToCloud]);

  // Ref to always keep current settings for background interval
  const settingsRef = useRef(settings);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  // Start background notification and alarm scheduler
  useEffect(() => {
    notificationService.start(() => settingsRef.current);
    return () => {
      notificationService.stop();
    };
  }, []);

  // Keep programs synced with current calendar day on mount, focus, and midnight crossing
  useEffect(() => {
    const handleDaySync = () => {
      setActivePrograms(prev => {
        let changed = false;
        const next = prev.map(prog => {
          const synced = syncProgramDays(prog);
          if (
            synced.currentDay !== prog.currentDay ||
            JSON.stringify(synced.logs) !== JSON.stringify(prog.logs)
          ) {
            changed = true;
            return synced;
          }
          return prog;
        });

        if (changed) {
          try {
            localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAMS, JSON.stringify(next));
            const currentActive = next.find(p => p.id === activeProgramId) || next[0];
            if (currentActive) {
              localStorage.setItem(STORAGE_KEYS.PROGRAM, JSON.stringify(currentActive));
            }
            localStorage.setItem('forty_last_local_write', new Date().toISOString());
          } catch {}
          return next;
        }
        return prev;
      });
    };

    handleDaySync();
    window.addEventListener('focus', handleDaySync);
    document.addEventListener('visibilitychange', handleDaySync);
    const interval = setInterval(handleDaySync, 60000); // Check every minute

    return () => {
      window.removeEventListener('focus', handleDaySync);
      document.removeEventListener('visibilitychange', handleDaySync);
      clearInterval(interval);
    };
  }, [activeProgramId]);

  // Daily Wisdom & Ayah based on current Day index
  const dailyWisdom = useMemo(() => {
    const idx = (program.currentDay - 1) % DAILY_WISDOM_COLLECTION.length;
    return DAILY_WISDOM_COLLECTION[idx] || DAILY_WISDOM_COLLECTION[0];
  }, [program.currentDay]);

  const dailyAyah = useMemo(() => {
    const idx = (program.currentDay - 1) % DAILY_AYAH_IRFAN_COLLECTION.length;
    return DAILY_AYAH_IRFAN_COLLECTION[idx] || DAILY_AYAH_IRFAN_COLLECTION[0];
  }, [program.currentDay]);

  // All Challenges combined
  const allChallenges = useMemo(() => {
    return [...PREBUILT_CHALLENGES, ...customChallenges];
  }, [customChallenges]);

  // Active Challenge object
  const activeChallenge = useMemo(() => {
    return allChallenges.find(c => c.id === program.challengeId) || PREBUILT_CHALLENGES[0];
  }, [allChallenges, program.challengeId]);

  // Today Log
  const todayLog = useMemo(() => {
    return program.logs[program.currentDay] || {
      dayNumber: program.currentDay,
      date: new Date().toISOString().split('T')[0],
      status: 'pending' as DayStatus,
      musharataCompleted: false,
      muraqabaCheckInsCount: 0,
      muhasabaCompleted: false,
      performanceGrade: 'excellent',
      ratings: { intentionKept: 5, vigilanceMaintained: 5, innerPeace: 5 },
      remedyRequired: false,
      remedyCompleted: false,
    };
  }, [program]);

  // Login with Google
  const loginWithGoogle = useCallback(async () => {
    try {
      setAuthLoading(true);
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        soundFx.playBell(528, 1.2);
        triggerHaptic('success');
      }
    } catch (err) {
      console.error('Google sign in error:', err);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  // Logout
  const logout = useCallback(async () => {
    try {
      await signOut(auth);
      soundFx.playBell(330, 0.8);
      triggerHaptic('light');
    } catch (err) {
      console.error('Logout error:', err);
    }
  }, []);

  // Persist handlers
  const setLanguage = useCallback((newLang: Language) => {
    setLanguageState(newLang);
    setSettings(prev => ({ ...prev, language: newLang }));
    try {
      localStorage.setItem(STORAGE_KEYS.LANGUAGE, newLang);
    } catch {}
    if (user) {
      syncToCloud(user.uid, { language: newLang });
    }
    if (settings.soundEnabled) soundFx.playBell(528, 0.8);
    if (settings.hapticEnabled) triggerHaptic('light');
  }, [settings.soundEnabled, settings.hapticEnabled, user, syncToCloud]);

  const setTheme = useCallback((newTheme: AppTheme) => {
    setThemeState(newTheme);
    setSettings(prev => ({ ...prev, theme: newTheme }));
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, newTheme);
    } catch {}
    if (user) {
      syncToCloud(user.uid, { theme: newTheme });
    }
    if (settings.soundEnabled) soundFx.playBell(432, 0.6);
    if (settings.hapticEnabled) triggerHaptic('light');
  }, [settings.soundEnabled, settings.hapticEnabled, user, syncToCloud]);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  const updateSettings = useCallback((partial: Partial<UserSettings>) => {
    setSettings(prev => {
      const next = { ...prev, ...partial };
      if (partial.language && partial.language !== prev.language) {
        setLanguageState(partial.language);
        try { localStorage.setItem(STORAGE_KEYS.LANGUAGE, partial.language); } catch {}
      }
      if (partial.theme && partial.theme !== prev.theme) {
        setThemeState(partial.theme);
        try { localStorage.setItem(STORAGE_KEYS.THEME, partial.theme); } catch {}
      }
      try {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(next));
      } catch {}
      if (user) {
        syncToCloud(user.uid, { settings: next });
      }
      return next;
    });
  }, [user, syncToCloud]);

  const saveProgram = useCallback((newProg: UserProgram) => {
    let nextActivePrograms: UserProgram[] = [];
    setActivePrograms(prev => {
      const exists = prev.some(p => p.id === newProg.id);
      const updated = exists
        ? prev.map(p => p.id === newProg.id ? newProg : p)
        : [...prev, newProg];
      nextActivePrograms = updated;
      try {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAMS, JSON.stringify(updated));
        if (newProg.id === activeProgramId || !exists) {
          localStorage.setItem(STORAGE_KEYS.PROGRAM, JSON.stringify(newProg));
        }
        localStorage.setItem('forty_last_local_write', new Date().toISOString());
      } catch {}
      return updated;
    });
    if (user) {
      setTimeout(() => {
        if (nextActivePrograms.length > 0) {
          const currentActive = nextActivePrograms.find(p => p.id === activeProgramId) || newProg;
          syncToCloud(user.uid, { program: currentActive, activePrograms: nextActivePrograms });
        }
      }, 50);
    }
  }, [activeProgramId, user, syncToCloud]);

  const switchActiveProgram = useCallback((programId: string) => {
    setActiveProgramId(programId);
    const target = activePrograms.find(p => p.id === programId);
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAM_ID, programId);
      if (target) {
        localStorage.setItem(STORAGE_KEYS.PROGRAM, JSON.stringify(target));
      }
      localStorage.setItem('forty_last_local_write', new Date().toISOString());
    } catch {}
    if (user && target) {
      syncToCloud(user.uid, { activeProgramId: programId, program: target });
    }
  }, [activePrograms, user, syncToCloud]);

  const startNewArbainiya = useCallback((challengeId: string, mode: 'primary' | 'parallel' = 'primary') => {
    let targetChallenge = [...PREBUILT_CHALLENGES, ...customChallenges].find(c => c.id === challengeId);
    if (!targetChallenge) {
      try {
        const saved = localStorage.getItem(STORAGE_KEYS.CUSTOM_TRACKS);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            targetChallenge = parsed.find((c: any) => c.id === challengeId);
          }
        }
      } catch {}
    }
    if (!targetChallenge) {
      targetChallenge = PREBUILT_CHALLENGES.find(c => c.id === challengeId) || PREBUILT_CHALLENGES[0];
    }
    
    const newProg = createInitialProgram(targetChallenge);
    newProg.id = `prog_${targetChallenge.id}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    if (mode === 'parallel') {
      // Parallel mode: Append as another active parallel track
      const existingSameChallenge = activePrograms.filter(p => p.challengeId === targetChallenge.id);
      if (existingSameChallenge.length > 0) {
        newProg.title = `${newProg.title} (مسار ${existingSameChallenge.length + 1})`;
      }
      const updated = [...activePrograms, newProg];
      setActivePrograms(updated);
      setActiveProgramId(newProg.id);

      try {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAMS, JSON.stringify(updated));
        localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAM_ID, newProg.id);
        localStorage.setItem(STORAGE_KEYS.PROGRAM, JSON.stringify(newProg));
        localStorage.setItem('forty_last_local_write', new Date().toISOString());
      } catch {}

      if (user) {
        syncToCloud(user.uid, { 
          program: newProg, 
          activePrograms: updated,
          activeProgramId: newProg.id,
        });
      }
    } else {
      // Primary mode: Strictly replace/override current program, reset to Day 1, clear tracking progress metrics
      const archiveStamp = Date.now();
      const archived = [
        ...archivedPrograms, 
        ...activePrograms.map((p, index) => ({ ...p, id: `${p.id}_history_${archiveStamp}_${index}` }))
      ];
      const updated = [newProg];

      setActivePrograms(updated);
      setActiveProgramId(newProg.id);
      setArchivedPrograms(archived);
      setTasbihState(DEFAULT_TASBIH);

      try {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAMS, JSON.stringify(updated));
        localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAM_ID, newProg.id);
        localStorage.setItem(STORAGE_KEYS.PROGRAM, JSON.stringify(newProg));
        localStorage.setItem(STORAGE_KEYS.ARCHIVED_PROGRAMS, JSON.stringify(archived));
        localStorage.removeItem(STORAGE_KEYS.TASBIH);
        localStorage.setItem('forty_last_local_write', new Date().toISOString());
      } catch {}

      if (user) {
        syncToCloud(user.uid, { 
          program: newProg, 
          activePrograms: updated,
          activeProgramId: newProg.id,
          archivedPrograms: archived,
          tasbihState: DEFAULT_TASBIH
        });
      }
    }

    if (settings.soundEnabled) soundFx.playCompletionHarmonic();
    if (settings.hapticEnabled) triggerHaptic('success');
  }, [customChallenges, activePrograms, archivedPrograms, user, syncToCloud, settings.soundEnabled, settings.hapticEnabled]);

  const switchChallenge = useCallback((challengeId: string) => {
    startNewArbainiya(challengeId, 'primary');
  }, [startNewArbainiya]);

  const stopArbainiya = useCallback((programId: string) => {
    const target = activePrograms.find(p => p.id === programId);
    if (!target) return;
    const archiveStamp = Date.now();
    const archived = [...archivedPrograms, { ...target, id: `${target.id}_history_${archiveStamp}` }];
    setArchivedPrograms(archived);

    if (activePrograms.length > 1) {
      const remaining = activePrograms.filter(p => p.id !== programId);
      setActivePrograms(remaining);
      const nextActiveId = activeProgramId === programId ? remaining[0].id : activeProgramId;
      setActiveProgramId(nextActiveId);
      const nextProg = remaining.find(p => p.id === nextActiveId) || remaining[0];

      try {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAMS, JSON.stringify(remaining));
        localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAM_ID, nextActiveId);
        localStorage.setItem(STORAGE_KEYS.PROGRAM, JSON.stringify(nextProg));
        localStorage.setItem(STORAGE_KEYS.ARCHIVED_PROGRAMS, JSON.stringify(archived));
        localStorage.setItem('forty_last_local_write', new Date().toISOString());
      } catch {}

      if (user) {
        syncToCloud(user.uid, { 
          activePrograms: remaining, 
          activeProgramId: nextActiveId,
          program: nextProg,
          archivedPrograms: archived,
        });
      }
    } else {
      const resetProg = createInitialProgram(PREBUILT_CHALLENGES[0]);
      const updated = [resetProg];
      setActivePrograms(updated);
      setActiveProgramId(resetProg.id);
      setTasbihState(DEFAULT_TASBIH);

      try {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAMS, JSON.stringify(updated));
        localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAM_ID, resetProg.id);
        localStorage.setItem(STORAGE_KEYS.PROGRAM, JSON.stringify(resetProg));
        localStorage.setItem(STORAGE_KEYS.ARCHIVED_PROGRAMS, JSON.stringify(archived));
        localStorage.removeItem(STORAGE_KEYS.TASBIH);
        localStorage.setItem('forty_last_local_write', new Date().toISOString());
      } catch {}

      if (user) {
        syncToCloud(user.uid, { 
          activePrograms: updated, 
          activeProgramId: resetProg.id,
          program: resetProg,
          archivedPrograms: archived,
          tasbihState: DEFAULT_TASBIH
        });
      }
    }
  }, [activePrograms, archivedPrograms, activeProgramId, user, syncToCloud]);

  const resetArbainiyaToDay1 = useCallback((programId: string) => {
    const target = activePrograms.find(p => p.id === programId);
    if (!target) return;

    const ch = [...PREBUILT_CHALLENGES, ...customChallenges].find(c => c.id === target.challengeId) || PREBUILT_CHALLENGES[0];
    const resetProg = createInitialProgram(ch);
    resetProg.title = target.title;
    const archived = [...archivedPrograms, { ...target, id: `${target.id}_history_${Date.now()}` }];

    const nextPrograms = activePrograms.map(p => p.id === programId ? resetProg : p);
    setActivePrograms(nextPrograms);
    setArchivedPrograms(archived);
    if (programId === activeProgramId) {
      setActiveProgramId(resetProg.id);
      setTasbihState(DEFAULT_TASBIH);
    }

    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAMS, JSON.stringify(nextPrograms));
      localStorage.setItem(STORAGE_KEYS.ARCHIVED_PROGRAMS, JSON.stringify(archived));
      if (programId === activeProgramId) {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAM_ID, resetProg.id);
        localStorage.setItem(STORAGE_KEYS.PROGRAM, JSON.stringify(resetProg));
        localStorage.removeItem(STORAGE_KEYS.TASBIH);
      }
      localStorage.setItem('forty_last_local_write', new Date().toISOString());
    } catch {}

    if (user) {
      syncToCloud(user.uid, { activePrograms: nextPrograms, program: resetProg, archivedPrograms: archived });
    }

    if (settings.soundEnabled) soundFx.playBell(440, 0.8);
  }, [activePrograms, archivedPrograms, customChallenges, activeProgramId, user, syncToCloud, settings.soundEnabled]);

  const resetAllProgramsToDay1 = useCallback(() => {
    const nextPrograms = activePrograms.map(prog => {
      const ch = [...PREBUILT_CHALLENGES, ...customChallenges].find(c => c.id === prog.challengeId) || PREBUILT_CHALLENGES[0];
      const resetProg = createInitialProgram(ch);
      resetProg.id = prog.id;
      resetProg.title = prog.title;
      return resetProg;
    });

    setActivePrograms(nextPrograms);

    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAMS, JSON.stringify(nextPrograms));
      const currentActive = nextPrograms.find(p => p.id === activeProgramId) || nextPrograms[0];
      if (currentActive) {
        localStorage.setItem(STORAGE_KEYS.PROGRAM, JSON.stringify(currentActive));
      }
      localStorage.setItem('forty_last_local_write', new Date().toISOString());
    } catch {}

    if (user && nextPrograms.length > 0) {
      const currentActive = nextPrograms.find(p => p.id === activeProgramId) || nextPrograms[0];
      syncToCloud(user.uid, { activePrograms: nextPrograms, program: currentActive });
    }

    if (settings.soundEnabled) soundFx.playBell(440, 0.8);
  }, [activePrograms, customChallenges, activeProgramId, user, syncToCloud, settings.soundEnabled]);

  // Backup & Sync
  const [lastBackupDate, setLastBackupDate] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.LAST_BACKUP) || null;
    } catch {
      return null;
    }
  });
  const [backupStatus, setBackupStatus] = useState<'idle' | 'backing_up' | 'success' | 'error'>('idle');
  const [backupErrorMessage, setBackupErrorMessage] = useState<string | null>(null);
  const [backupRestoredInfo, setBackupRestoredInfo] = useState<BackupRestoredInfo | null>(null);

  const applyRestoredData = useCallback((data: any, source: 'cloud' | 'local_snapshot' | 'file' = 'local_snapshot'): boolean => {
    if (!data || typeof data !== 'object') {
      return false;
    }

    let loadedPrograms: UserProgram[] = [];
    let loadedActiveId = '';

    if (data.activePrograms && Array.isArray(data.activePrograms) && data.activePrograms.length > 0) {
      loadedPrograms = data.activePrograms;
      loadedActiveId = (data.activeProgramId && data.activePrograms.some((p: any) => p.id === data.activeProgramId))
        ? data.activeProgramId
        : data.activePrograms[0].id;
    } else if (data.program && data.program.id) {
      loadedPrograms = [data.program];
      loadedActiveId = data.program.id;
    }

    if (loadedPrograms.length > 0) {
      setActivePrograms(loadedPrograms);
      setActiveProgramId(loadedActiveId);
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAMS, JSON.stringify(loadedPrograms));
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAM_ID, loadedActiveId);
      const activeOne = loadedPrograms.find(p => p.id === loadedActiveId) || loadedPrograms[0];
      localStorage.setItem(STORAGE_KEYS.PROGRAM, JSON.stringify(activeOne));
    }

    if (data.archivedPrograms && Array.isArray(data.archivedPrograms)) {
      setArchivedPrograms(data.archivedPrograms);
      localStorage.setItem(STORAGE_KEYS.ARCHIVED_PROGRAMS, JSON.stringify(data.archivedPrograms));
    }

    if (data.customChallenges && Array.isArray(data.customChallenges)) {
      setCustomChallenges(data.customChallenges);
      localStorage.setItem(STORAGE_KEYS.CUSTOM_TRACKS, JSON.stringify(data.customChallenges));
    }

    if (data.kashkulEntries && Array.isArray(data.kashkulEntries)) {
      setKashkulEntries(data.kashkulEntries);
      localStorage.setItem(STORAGE_KEYS.KASHKUL_ENTRIES, JSON.stringify(data.kashkulEntries));
    }

    if (data.sinsList && Array.isArray(data.sinsList)) {
      setSinsList(data.sinsList);
      localStorage.setItem(STORAGE_KEYS.SINS_TABLE, JSON.stringify(data.sinsList));
    }

    if (data.sinFolders && Array.isArray(data.sinFolders)) {
      setSinFolders(data.sinFolders);
      localStorage.setItem(STORAGE_KEYS.SIN_FOLDERS, JSON.stringify(data.sinFolders));
    }

    if (data.sinTags && Array.isArray(data.sinTags)) {
      setSinTags(data.sinTags);
      localStorage.setItem(STORAGE_KEYS.SIN_TAGS, JSON.stringify(data.sinTags));
    }

    if (data.vigilancePillars && Array.isArray(data.vigilancePillars)) {
      setVigilancePillars(data.vigilancePillars);
      localStorage.setItem(STORAGE_KEYS.VIGILANCE_PILLARS, JSON.stringify(data.vigilancePillars));
    }

    if (data.tasbihState && typeof data.tasbihState === 'object') {
      setTasbihState(data.tasbihState);
      localStorage.setItem(STORAGE_KEYS.TASBIH, JSON.stringify(data.tasbihState));
    }

    if (data.tasbihCounters && Array.isArray(data.tasbihCounters)) {
      setTasbihCounters(data.tasbihCounters);
      localStorage.setItem(STORAGE_KEYS.TASBIH_COUNTERS, JSON.stringify(data.tasbihCounters));
    }

    if (data.settings && typeof data.settings === 'object') {
      setSettings(prev => ({ ...prev, ...data.settings }));
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(data.settings));
    }

    if (data.language) {
      setLanguageState(data.language);
      localStorage.setItem(STORAGE_KEYS.LANGUAGE, data.language);
    }

    if (data.theme) {
      setThemeState(data.theme);
      localStorage.setItem(STORAGE_KEYS.THEME, data.theme);
    }

    const nowIso = new Date().toISOString();
    localStorage.setItem('forty_last_local_write', nowIso);
    try {
      localStorage.setItem('forty_local_backup_snapshot', JSON.stringify(data));
    } catch {}

    // Immediate sync back to Firestore if user logged in
    const currentUser = auth.currentUser || user;
    if (currentUser) {
      syncToCloud(currentUser.uid, {
        activePrograms: loadedPrograms.length > 0 ? loadedPrograms : undefined,
        activeProgramId: loadedActiveId || undefined,
        program: loadedPrograms.find(p => p.id === loadedActiveId) || loadedPrograms[0],
        archivedPrograms: Array.isArray(data.archivedPrograms) ? data.archivedPrograms : undefined,
        customChallenges: Array.isArray(data.customChallenges) ? data.customChallenges : undefined,
        kashkulEntries: Array.isArray(data.kashkulEntries) ? data.kashkulEntries : undefined,
        sinsList: Array.isArray(data.sinsList) ? data.sinsList : undefined,
        sinFolders: Array.isArray(data.sinFolders) ? data.sinFolders : undefined,
        sinTags: Array.isArray(data.sinTags) ? data.sinTags : undefined,
        vigilancePillars: Array.isArray(data.vigilancePillars) ? data.vigilancePillars : undefined,
        tasbihState: data.tasbihState,
        tasbihCounters: Array.isArray(data.tasbihCounters) ? data.tasbihCounters : undefined,
        settings: data.settings,
        language: data.language,
        theme: data.theme,
      });
    }

    // Compute detailed stats of restored payload
    let totalLogsCount = 0;
    loadedPrograms.forEach(p => {
      if (p.logs) totalLogsCount += Object.keys(p.logs).length;
    });

    const activeProg = loadedPrograms.find(p => p.id === loadedActiveId) || loadedPrograms[0];
    const restoredSummary: BackupRestoredInfo = {
      tracksCount: loadedPrograms.length,
      activeTrackTitle: activeProg?.title || 'المسار الأربعيني',
      notesCount: (data.kashkulEntries || []).length,
      sinsCount: (data.sinsList || []).length,
      logsCount: totalLogsCount,
      tasbihCount: data.tasbihState?.totalLifetimeCount || 0,
      restoredAt: new Date().toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit' }),
      source,
    };

    setBackupRestoredInfo(restoredSummary);

    const formattedTime = new Date().toLocaleString(language === 'ar' ? 'ar-SA' : 'en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    setLastBackupDate(formattedTime);
    localStorage.setItem(STORAGE_KEYS.LAST_BACKUP, formattedTime);
    setBackupStatus('success');

    soundFx.playCompletionHarmonic();
    if (settings.hapticEnabled) triggerHaptic('success');

    setTimeout(() => {
      setBackupStatus('idle');
    }, 6000);

    return true;
  }, [user, language, settings.hapticEnabled, syncToCloud]);

  const performBackup = useCallback(async (isManual = false): Promise<boolean> => {
    setBackupStatus('backing_up');
    setBackupErrorMessage(null);

    const timestamp = new Date().toISOString();
    const rawBackupData = {
      app: 'Forty (الأربعينية)',
      version: '3.0.0',
      activePrograms,
      program,
      activeProgramId,
      archivedPrograms,
      customChallenges,
      settings,
      tasbihState,
      tasbihCounters,
      kashkulEntries,
      sinsList,
      sinFolders,
      sinTags,
      vigilancePillars,
      language,
      theme,
      lastBackupTimestamp: timestamp,
      updatedAt: timestamp,
    };
    const backupData = JSON.parse(JSON.stringify(rawBackupData));

    // 1. Always save a complete local backup snapshot for immediate recovery
    try {
      localStorage.setItem('forty_local_backup_snapshot', JSON.stringify(backupData));
      localStorage.setItem('forty_last_local_write', timestamp);
    } catch {}

    const formattedTime = new Date().toLocaleString(language === 'ar' ? 'ar-SA' : 'en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    let currentUser = auth.currentUser || user;
    if (!currentUser && isManual) {
      try {
        setAuthLoading(true);
        const result = await signInWithPopup(auth, googleProvider);
        currentUser = result.user;
        setUser(currentUser);
      } catch (err: any) {
        console.warn('Backup cloud sign-in note:', err);
        setAuthLoading(false);
        // Even if popup was closed/cancelled, local snapshot succeeded!
        setLastBackupDate(formattedTime);
        localStorage.setItem(STORAGE_KEYS.LAST_BACKUP, formattedTime);
        setBackupStatus('success');
        if (isManual) {
          soundFx.playBell(528, 1.2);
          if (settings.hapticEnabled) triggerHaptic('success');
        }
        setTimeout(() => setBackupStatus('idle'), 4000);
        return true;
      }
    }

    if (currentUser) {
      try {
        const userDocRef = doc(db, 'users', currentUser.uid);
        await setDoc(userDocRef, backupData, { merge: true });

        const backupDocRef = doc(db, 'users', currentUser.uid, 'backups', 'latest_daily');
        await setDoc(backupDocRef, backupData, { merge: true });

        setLastCloudSync(formattedTime);
      } catch (err: any) {
        console.error('Cloud backup error:', err);
        // If cloud write had an error, local snapshot still succeeded
      }
    }

    setLastBackupDate(formattedTime);
    localStorage.setItem(STORAGE_KEYS.LAST_BACKUP, formattedTime);
    localStorage.setItem('forty_last_auto_backup_date', new Date().toISOString().split('T')[0]);

    setBackupStatus('success');

    if (isManual) {
      soundFx.playBell(528, 1.2);
      if (settings.hapticEnabled) triggerHaptic('success');
    }

    setTimeout(() => {
      setBackupStatus('idle');
    }, 4000);

    return true;
  }, [
    user,
    activePrograms,
    program,
    activeProgramId,
    archivedPrograms,
    customChallenges,
    settings,
    tasbihState,
    tasbihCounters,
    kashkulEntries,
    sinsList,
    sinFolders,
    sinTags,
    language,
    theme,
  ]);

  const restoreFromBackup = useCallback(async (): Promise<boolean> => {
    setBackupStatus('backing_up');
    setBackupErrorMessage(null);

    let currentUser = auth.currentUser || user;
    if (!currentUser) {
      try {
        setAuthLoading(true);
        const result = await signInWithPopup(auth, googleProvider);
        currentUser = result.user;
        setUser(currentUser);
      } catch (err) {
        console.warn('Restore sign-in note, will check local snapshot');
        setAuthLoading(false);
      }
    }

    try {
      let data: any = null;
      let source: 'cloud' | 'local_snapshot' | 'file' = 'cloud';

      // Check cloud first if user is logged in
      if (currentUser) {
        try {
          const backupDocRef = doc(db, 'users', currentUser.uid, 'backups', 'latest_daily');
          const backupSnap = await getDoc(backupDocRef);
          if (backupSnap.exists()) {
            data = backupSnap.data();
            source = 'cloud';
          }

          if (!data || (!data.activePrograms && !data.program)) {
            const userDocRef = doc(db, 'users', currentUser.uid);
            const snap = await getDoc(userDocRef);
            if (snap.exists()) {
              data = snap.data();
              source = 'cloud';
            }
          }
        } catch (err) {
          console.warn('Cloud restore query error, trying local snapshot fallback:', err);
        }
      }

      // Fallback to local backup snapshot if cloud not found or not signed in
      if (!data || (!data.activePrograms && !data.program && !data.kashkulEntries && !data.sinsList)) {
        try {
          const localSnapStr = localStorage.getItem('forty_local_backup_snapshot');
          if (localSnapStr) {
            data = JSON.parse(localSnapStr);
            source = 'local_snapshot';
          }
        } catch {}
      }

      if (data && (data.activePrograms || data.program || data.kashkulEntries || data.sinsList || data.settings)) {
        const ok = applyRestoredData(data, source);
        if (ok) return true;
      }

      setBackupStatus('error');
      setBackupErrorMessage(
        language === 'ar'
          ? 'لم يتم العثور على نسخة احتياطية سابقة محفوظة في السحابة أو محلياً. يُرجى النقر على "نسخ احتياطي ومزامنة الآن" أولاً أو استيراد ملف نسخة احتياطية .json'
          : 'No previous backup snapshot was found in cloud or locally. Please perform a backup first or import a .json backup file.'
      );
      return false;
    } catch (err: any) {
      console.error('Restore error:', err);
      setBackupStatus('error');
      setBackupErrorMessage('حدث خطأ أثناء استعادة النسخة الاحتياطية: ' + (err?.message || ''));
      return false;
    }
  }, [user, language, applyRestoredData]);

  // Scheduled Automatic Cloud Backup at User Configured Time
  useEffect(() => {
    if (!user || settings.autoBackupEnabled === false) return;

    const runScheduledBackup = () => {
      const now = new Date();
      const todayStr = now.toISOString().split('T')[0];
      const lastAutoDate = localStorage.getItem('forty_last_auto_backup_date');
      
      if (lastAutoDate === todayStr) return; // already backed up today

      const backupTimeStr = settings.autoBackupTime || '03:00';
      const [bHour, bMin] = backupTimeStr.split(':').map(Number);
      
      const currentHour = now.getHours();
      const currentMin = now.getMinutes();

      // If the current time matches the scheduled time, or we haven't backed up today and have passed that time
      const isExactlyTime = (currentHour === bHour && currentMin === bMin);
      const isPastTimeOnMount = (currentHour > bHour || (currentHour === bHour && currentMin >= bMin));

      if (isExactlyTime || isPastTimeOnMount) {
        performBackup(false);
      }
    };

    // Run once on mount after state is loaded
    const timeout = setTimeout(runScheduledBackup, 5000);

    // Setup checking interval every 45 seconds
    const interval = setInterval(runScheduledBackup, 45000);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [user, settings.autoBackupEnabled, settings.autoBackupTime, performBackup]);

  // Create Custom Track
  const createCustomChallenge = useCallback((track: Partial<ChallengeTrack>, autoStart: boolean = true): ChallengeTrack => {
    const newTrack: ChallengeTrack = {
      id: 'custom_' + Date.now(),
      titleKey: 'custom',
      defaultTitle: track.defaultTitle || 'مسار أربعيني مخصص',
      titleArabic: track.titleArabic || track.defaultTitle || 'مسار أربعيني مخصص',
      subtitleKey: 'custom',
      defaultSubtitle: track.defaultSubtitle || 'برنامج مجاهدة وتزكية ذاتية لمدة ٤٠ يوماً',
      descriptionKey: 'custom',
      defaultDescription: track.defaultDescription || 'برنامج تزكية وتهذيب للنفس مخصص لمدة أربعين يوماً.',
      category: 'custom',
      recommendedRemedies: ['istighfar_100', 'sadaqah', 'salah_tawbah'],
      focusPillars: {
        musharataPromptKey: 'custom',
        defaultMusharataPrompt: track.focusPillars?.defaultMusharataPrompt || 'أعاهد الله اليوم على ملازمة التقوى وحفظ الجوارح.',
        muraqabaChecklistKeys: ['حضور القلب', 'مراقبة الجوارح'],
        defaultMuraqabaChecklist: ['حضور القلب والذكر', 'كبح شهوات النفس'],
        muhasabaCriteriaKeys: ['الوفاء بالعهد'],
        defaultMuhasabaCriteria: ['هل وفيت بشرطك وعهدك اليوم؟'],
      },
      colorTheme: 'from-emerald-500/20 via-emerald-900/10 to-transparent',
      icon: track.icon || 'Target',
      isCustom: true,
    };

    setCustomChallenges(prev => {
      const next = [...prev, newTrack];
      try {
        localStorage.setItem(STORAGE_KEYS.CUSTOM_TRACKS, JSON.stringify(next));
      } catch {}
      if (user) {
        syncToCloud(user.uid, { customChallenges: next });
      }
      return next;
    });

    if (autoStart) {
      const resetProg = createInitialProgram(newTrack);
      const updated = [resetProg];
      const archiveStamp = Date.now();
      const archived = [...archivedPrograms, ...activePrograms.map((p, index) => ({ ...p, id: `${p.id}_history_${archiveStamp}_${index}` }))];

      setActivePrograms(updated);
      setActiveProgramId(resetProg.id);
      setArchivedPrograms(archived);
      setTasbihState(DEFAULT_TASBIH);

      try {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAMS, JSON.stringify(updated));
        localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAM_ID, resetProg.id);
        localStorage.setItem(STORAGE_KEYS.PROGRAM, JSON.stringify(resetProg));
        localStorage.setItem(STORAGE_KEYS.ARCHIVED_PROGRAMS, JSON.stringify(archived));
        localStorage.removeItem(STORAGE_KEYS.TASBIH);
        localStorage.setItem('forty_last_local_write', new Date().toISOString());
      } catch {}

      if (user) {
        syncToCloud(user.uid, { 
          program: resetProg, 
          activePrograms: updated,
          activeProgramId: resetProg.id,
          archivedPrograms: archived,
          tasbihState: DEFAULT_TASBIH
        });
      }
    }

    if (settings.soundEnabled) soundFx.playBell(587, 1.2);
    return newTrack;
  }, [settings.soundEnabled, user, syncToCloud, archivedPrograms, activePrograms]);

  const updateChallenge = useCallback((id: string, updatedTrack: Partial<ChallengeTrack>) => {
    setCustomChallenges(prev => {
      const next = prev.map(c => c.id === id ? { ...c, ...updatedTrack } : c);
      try {
        localStorage.setItem(STORAGE_KEYS.CUSTOM_TRACKS, JSON.stringify(next));
      } catch {}
      if (user) syncToCloud(user.uid, { customChallenges: next });
      return next;
    });

    // Also reflect title changes in active programs if matching
    setActivePrograms(prev => {
      const next = prev.map(p => {
        if (p.challengeId === id) {
          return {
            ...p,
            challengeTitle: updatedTrack.titleArabic || updatedTrack.defaultTitle || p.challengeTitle,
          };
        }
        return p;
      });
      try {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAMS, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, [user, syncToCloud]);

  const deleteChallenge = useCallback((id: string) => {
    setCustomChallenges(prev => {
      const next = prev.filter(c => c.id !== id);
      try {
        localStorage.setItem(STORAGE_KEYS.CUSTOM_TRACKS, JSON.stringify(next));
      } catch {}
      if (user) syncToCloud(user.uid, { customChallenges: next });
      return next;
    });
  }, [user, syncToCloud]);

  // Seal Morning Intention (Musharata)
  const sealMusharata = useCallback((affirmation?: string, dayNumber?: number, programId?: string) => {
    const targetProgramId = programId || activeProgramId;
    const targetProgram = activePrograms.find(p => p.id === targetProgramId) || program;
    const curDay = dayNumber !== undefined ? dayNumber : targetProgram.currentDay;
    const existing = targetProgram.logs[curDay] || {
      dayNumber: curDay,
      date: new Date(new Date(targetProgram.startDate || Date.now()).getTime() + (curDay - 1) * 86400000).toISOString().split('T')[0],
      status: 'pending' as DayStatus,
      musharataCompleted: false,
      muraqabaCheckInsCount: 0,
      muhasabaCompleted: false,
      performanceGrade: 'excellent',
      ratings: { intentionKept: 5, vigilanceMaintained: 5, innerPeace: 5 },
      remedyRequired: false,
      remedyCompleted: false,
    };
    const updatedLog: DayLog = {
      ...existing,
      musharataCompleted: true,
      musharataTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      intentionAffirmation: affirmation || activeChallenge.focusPillars.defaultMusharataPrompt,
    };

    const newProg: UserProgram = {
      ...targetProgram,
      logs: {
        ...targetProgram.logs,
        [curDay]: updatedLog,
      },
    };

    saveProgram(newProg);
    if (settings.soundEnabled) soundFx.playBell(432, 1.5);
    if (settings.hapticEnabled) triggerHaptic('medium');
  }, [activeProgramId, activePrograms, program, activeChallenge, saveProgram, settings.soundEnabled, settings.hapticEnabled]);

  // Record Mindful Pause (Muraqaba)
  const recordMuraqabaCheckIn = useCallback((note?: string, organ?: string, dayNumber?: number, programId?: string) => {
    const targetProgramId = programId || activeProgramId;
    const targetProgram = activePrograms.find(p => p.id === targetProgramId) || program;
    const curDay = dayNumber !== undefined ? dayNumber : targetProgram.currentDay;
    const existing = targetProgram.logs[curDay] || {
      dayNumber: curDay,
      date: new Date(new Date(targetProgram.startDate || Date.now()).getTime() + (curDay - 1) * 86400000).toISOString().split('T')[0],
      status: 'pending' as DayStatus,
      musharataCompleted: false,
      muraqabaCheckInsCount: 0,
      muhasabaCompleted: false,
      performanceGrade: 'excellent',
      ratings: { intentionKept: 5, vigilanceMaintained: 5, innerPeace: 5 },
      remedyRequired: false,
      remedyCompleted: false,
    };
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const notes = existing.muraqabaNotes ? [...existing.muraqabaNotes] : [];
    if (note) notes.push(note);

    const newEntry: MuraqabaEntry = {
      id: 'mq_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      time: timeStr,
      note: note || (organ ? `وقفة مراقبة: ${organ}` : 'وقفة حضور قلبي ويقظة'),
      organ: (organ as MuraqabaEntry['organ']) || 'presence',
      organArabic: organ,
      createdAt: new Date().toISOString(),
    };

    const entries = existing.muraqabaEntries ? [...existing.muraqabaEntries, newEntry] : [newEntry];

    const updatedLog: DayLog = {
      ...existing,
      muraqabaCheckInsCount: (existing.muraqabaCheckInsCount || 0) + 1,
      muraqabaNotes: notes,
      muraqabaEntries: entries,
      lastVigilanceCheckTime: timeStr,
    };

    const newProg: UserProgram = {
      ...targetProgram,
      logs: {
        ...targetProgram.logs,
        [curDay]: updatedLog,
      },
    };

    saveProgram(newProg);
    if (settings.soundEnabled) soundFx.playBeadClick();
    if (settings.hapticEnabled) triggerHaptic('light');
  }, [activeProgramId, activePrograms, program, saveProgram, settings.soundEnabled, settings.hapticEnabled]);

  // Add structured Muraqaba Entry
  const addMuraqabaEntry = useCallback((entry: { note: string; organ?: string; time?: string; dayNumber?: number; programId?: string }) => {
    const targetProgramId = entry.programId || activeProgramId;
    const targetProgram = activePrograms.find(p => p.id === targetProgramId) || program;
    const targetDay = entry.dayNumber !== undefined ? entry.dayNumber : targetProgram.currentDay;
    const existing = targetProgram.logs[targetDay] || {
      dayNumber: targetDay,
      date: new Date(new Date(targetProgram.startDate || Date.now()).getTime() + (targetDay - 1) * 86400000).toISOString().split('T')[0],
      status: 'pending' as DayStatus,
      musharataCompleted: false,
      muraqabaCheckInsCount: 0,
      muhasabaCompleted: false,
      performanceGrade: 'excellent',
      ratings: { intentionKept: 5, vigilanceMaintained: 5, innerPeace: 5 },
      remedyRequired: false,
      remedyCompleted: false,
    };
    const timeStr = entry.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const newEntry: MuraqabaEntry = {
      id: 'mq_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      time: timeStr,
      note: entry.note,
      organ: (entry.organ as MuraqabaEntry['organ']) || 'general',
      organArabic: entry.organ,
      createdAt: new Date().toISOString(),
    };

    const entries = existing.muraqabaEntries ? [...existing.muraqabaEntries, newEntry] : [newEntry];
    const notes = existing.muraqabaNotes ? [...existing.muraqabaNotes, entry.note] : [entry.note];

    const updatedLog: DayLog = {
      ...existing,
      muraqabaCheckInsCount: (existing.muraqabaCheckInsCount || 0) + 1,
      muraqabaNotes: notes,
      muraqabaEntries: entries,
      lastVigilanceCheckTime: timeStr,
    };

    const newProg: UserProgram = {
      ...targetProgram,
      logs: {
        ...targetProgram.logs,
        [targetDay]: updatedLog,
      },
    };

    saveProgram(newProg);
    if (settings.soundEnabled) soundFx.playBell(528, 0.8);
    if (settings.hapticEnabled) triggerHaptic('light');
  }, [activeProgramId, activePrograms, program, saveProgram, settings.soundEnabled, settings.hapticEnabled]);

  // Update existing Muraqaba Entry
  const updateMuraqabaEntry = useCallback((dayNumber: number, entryId: string, updated: { note: string; organ?: string; time?: string }) => {
    const targetLog = program.logs[dayNumber];
    if (!targetLog) return;

    let entries = targetLog.muraqabaEntries ? [...targetLog.muraqabaEntries] : [];
    entries = entries.map(e => e.id === entryId ? {
      ...e,
      note: updated.note,
      organ: (updated.organ as MuraqabaEntry['organ']) || e.organ,
      organArabic: updated.organ || e.organArabic,
      time: updated.time || e.time,
    } : e);

    const updatedLog: DayLog = {
      ...targetLog,
      muraqabaEntries: entries,
      muraqabaNotes: entries.map(e => e.note),
    };

    const newProg: UserProgram = {
      ...program,
      logs: {
        ...program.logs,
        [dayNumber]: updatedLog,
      },
    };

    saveProgram(newProg);
  }, [program, saveProgram]);

  // Delete existing Muraqaba Entry
  const deleteMuraqabaEntry = useCallback((dayNumber: number, entryId: string) => {
    const targetLog = program.logs[dayNumber];
    if (!targetLog) return;

    let entries = targetLog.muraqabaEntries ? [...targetLog.muraqabaEntries] : [];
    entries = entries.filter(e => e.id !== entryId);

    const updatedLog: DayLog = {
      ...targetLog,
      muraqabaEntries: entries,
      muraqabaNotes: entries.map(e => e.note),
      muraqabaCheckInsCount: Math.max(0, (targetLog.muraqabaCheckInsCount || 1) - 1),
    };

    const newProg: UserProgram = {
      ...program,
      logs: {
        ...program.logs,
        [dayNumber]: updatedLog,
      },
    };

    saveProgram(newProg);
    if (settings.soundEnabled) soundFx.playBeadClick();
    if (settings.hapticEnabled) triggerHaptic('light');
  }, [program, saveProgram, settings.soundEnabled, settings.hapticEnabled]);

  // Add Free Kashkul Entry (Anytime Diary)
  const addKashkulEntry = useCallback((entry: { title?: string; content: string; mood?: MoodType; tags?: string[]; dayNumber?: number }) => {
    const newEntry: KashkulEntry = {
      id: 'kash_' + Date.now(),
      createdAt: new Date().toISOString(),
      dateStr: new Date().toISOString().split('T')[0],
      dayNumber: entry.dayNumber !== undefined ? entry.dayNumber : program.currentDay,
      title: entry.title?.trim() || undefined,
      content: entry.content.trim(),
      mood: entry.mood || 'peaceful',
      tags: entry.tags || [],
    };

    setKashkulEntries(prev => {
      const next = [newEntry, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.KASHKUL_ENTRIES, JSON.stringify(next));
      } catch {}
      if (user) {
        syncToCloud(user.uid, { kashkulEntries: next });
      }
      return next;
    });

    if (settings.soundEnabled) soundFx.playBell(528, 1.0);
    if (settings.hapticEnabled) triggerHaptic('medium');
    return newEntry.id;
  }, [program.currentDay, settings.soundEnabled, settings.hapticEnabled, user, syncToCloud]);

  const updateKashkulEntry = useCallback((id: string, partial: Partial<KashkulEntry>) => {
    setKashkulEntries(prev => {
      const next = prev.map(e => e.id === id ? { ...e, ...partial } : e);
      try {
        localStorage.setItem(STORAGE_KEYS.KASHKUL_ENTRIES, JSON.stringify(next));
      } catch {}
      if (user) {
        syncToCloud(user.uid, { kashkulEntries: next });
      }
      return next;
    });
  }, [user, syncToCloud]);

  const deleteKashkulEntry = useCallback((id: string) => {
    setKashkulEntries(prev => {
      const next = prev.filter(e => e.id !== id);
      try {
        localStorage.setItem(STORAGE_KEYS.KASHKUL_ENTRIES, JSON.stringify(next));
      } catch {}
      if (user) {
        syncToCloud(user.uid, { kashkulEntries: next });
      }
      return next;
    });
    if (settings.hapticEnabled) triggerHaptic('light');
  }, [settings.hapticEnabled, user, syncToCloud]);

  // Sins Table (Kasas / Remedies) management
  const addCustomSinPunishment = useCallback((item: { sin: string; punishment: string; sourceNote?: string; folderId?: string; tags?: string[] }) => {
    const newItem: SinPunishment = {
      id: Date.now(),
      sin: item.sin.trim(),
      punishment: item.punishment.trim(),
      sourceNote: item.sourceNote?.trim() || undefined,
      folderId: item.folderId || 'custom_remedies',
      tags: item.tags && item.tags.length > 0 ? item.tags : ['كفارات مخصصة'],
      isCustom: true,
    };

    setSinsList(prev => {
      const next = [newItem, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.SINS_TABLE, JSON.stringify(next));
      } catch {}
      if (user) {
        syncToCloud(user.uid, { sinsList: next });
      }
      return next;
    });

    if (settings.soundEnabled) soundFx.playBell(528, 1.0);
  }, [settings.soundEnabled, user, syncToCloud]);

  const updateSinPunishment = useCallback((id: number, partial: Partial<SinPunishment>) => {
    setSinsList(prev => {
      const next = prev.map(s => s.id === id ? { ...s, ...partial } : s);
      try {
        localStorage.setItem(STORAGE_KEYS.SINS_TABLE, JSON.stringify(next));
      } catch {}
      if (user) {
        syncToCloud(user.uid, { sinsList: next });
      }
      return next;
    });
  }, [user, syncToCloud]);

  const deleteSinPunishment = useCallback((id: number) => {
    setSinsList(prev => {
      const next = prev.filter(s => s.id !== id);
      try {
        localStorage.setItem(STORAGE_KEYS.SINS_TABLE, JSON.stringify(next));
      } catch {}
      if (user) {
        syncToCloud(user.uid, { sinsList: next });
      }
      return next;
    });
  }, [user, syncToCloud]);

  const moveSinToFolder = useCallback((sinId: number, folderId: string) => {
    setSinsList(prev => {
      const next = prev.map(s => s.id === sinId ? { ...s, folderId } : s);
      try {
        localStorage.setItem(STORAGE_KEYS.SINS_TABLE, JSON.stringify(next));
      } catch {}
      if (user) {
        syncToCloud(user.uid, { sinsList: next });
      }
      return next;
    });
    if (settings.hapticEnabled) triggerHaptic('light');
  }, [settings.hapticEnabled, user, syncToCloud]);

  // Sin Folders Management
  const addSinFolder = useCallback((folder: { name: string; description?: string; icon?: string; color?: string }): string => {
    const id = `folder_${Date.now()}`;
    const newFolder: SinFolder = {
      id,
      name: folder.name.trim(),
      description: folder.description?.trim(),
      icon: folder.icon || 'Folder',
      color: folder.color || 'emerald',
      isSystem: false,
      createdAt: new Date().toISOString(),
    };

    setSinFolders(prev => {
      const next = [...prev, newFolder];
      try {
        localStorage.setItem(STORAGE_KEYS.SIN_FOLDERS, JSON.stringify(next));
      } catch {}
      if (user) {
        syncToCloud(user.uid, { sinFolders: next });
      }
      return next;
    });

    if (settings.soundEnabled) soundFx.playBell(660, 1.0);
    return id;
  }, [settings.soundEnabled, user, syncToCloud]);

  const updateSinFolder = useCallback((id: string, partial: Partial<SinFolder>) => {
    setSinFolders(prev => {
      const next = prev.map(f => f.id === id ? { ...f, ...partial } : f);
      try {
        localStorage.setItem(STORAGE_KEYS.SIN_FOLDERS, JSON.stringify(next));
      } catch {}
      if (user) {
        syncToCloud(user.uid, { sinFolders: next });
      }
      return next;
    });
  }, [user, syncToCloud]);

  const deleteSinFolder = useCallback((id: string) => {
    setSinFolders(prev => {
      const next = prev.filter(f => f.id !== id);
      try {
        localStorage.setItem(STORAGE_KEYS.SIN_FOLDERS, JSON.stringify(next));
      } catch {}
      if (user) {
        syncToCloud(user.uid, { sinFolders: next });
      }
      return next;
    });

    // Move any sins inside this deleted folder back to custom_remedies or undefined
    setSinsList(prev => {
      const next = prev.map(s => s.folderId === id ? { ...s, folderId: 'custom_remedies' } : s);
      try {
        localStorage.setItem(STORAGE_KEYS.SINS_TABLE, JSON.stringify(next));
      } catch {}
      if (user) {
        syncToCloud(user.uid, { sinsList: next });
      }
      return next;
    });
  }, [user, syncToCloud]);

  // Sin Tags Management (Add, Rename/Edit with icon & color, Delete)
  const addSinTag = useCallback((tagInput: string | { name: string; color?: string; icon?: string }) => {
    const tagName = (typeof tagInput === 'string' ? tagInput : tagInput.name).trim();
    if (!tagName) return;

    const tagColor = typeof tagInput === 'object' && tagInput.color ? tagInput.color : 'amber';
    const tagIcon = typeof tagInput === 'object' && tagInput.icon ? tagInput.icon : 'Tag';

    setSinTags(prev => {
      if (prev.some(t => t.name === tagName)) return prev;
      const newTagObj: SinTag = {
        id: 'tag_' + Date.now(),
        name: tagName,
        color: tagColor,
        icon: tagIcon
      };
      const next = [...prev, newTagObj];
      try {
        localStorage.setItem(STORAGE_KEYS.SIN_TAGS, JSON.stringify(next));
      } catch {}
      if (user) {
        syncToCloud(user.uid, { sinTags: next });
      }
      return next;
    });
  }, [user, syncToCloud]);

  const updateSinTag = useCallback((oldTagName: string, newTagData: string | { name: string; color?: string; icon?: string }) => {
    const newName = (typeof newTagData === 'string' ? newTagData : newTagData.name).trim();
    if (!newName) return;

    const newColor = typeof newTagData === 'object' ? newTagData.color : undefined;
    const newIcon = typeof newTagData === 'object' ? newTagData.icon : undefined;

    // 1. Update sinTags list
    setSinTags(prev => {
      const next = prev.map(t => {
        if (t.name === oldTagName || t.id === oldTagName) {
          return {
            ...t,
            name: newName,
            color: newColor !== undefined ? newColor : t.color,
            icon: newIcon !== undefined ? newIcon : t.icon
          };
        }
        return t;
      });
      
      try {
        localStorage.setItem(STORAGE_KEYS.SIN_TAGS, JSON.stringify(next));
      } catch {}
      if (user) {
        syncToCloud(user.uid, { sinTags: next });
      }
      return next;
    });

    // 2. If name changed, update tag name in all sins that have oldTagName
    if (oldTagName !== newName) {
      setSinsList(prev => {
        const next = prev.map(item => {
          if (!item.tags || !item.tags.includes(oldTagName)) return item;
          const updatedTags = item.tags.map(t => t === oldTagName ? newName : t);
          return {
            ...item,
            tags: Array.from(new Set(updatedTags))
          };
        });
        try {
          localStorage.setItem(STORAGE_KEYS.SINS_TABLE, JSON.stringify(next));
        } catch {}
        if (user) {
          syncToCloud(user.uid, { sinsList: next });
        }
        return next;
      });
    }
  }, [user, syncToCloud]);

  const deleteSinTag = useCallback((tagToDelete: string) => {
    // 1. Remove from sinTags list
    setSinTags(prev => {
      const next = prev.filter(t => t.name !== tagToDelete && t.id !== tagToDelete);
      try {
        localStorage.setItem(STORAGE_KEYS.SIN_TAGS, JSON.stringify(next));
      } catch {}
      if (user) {
        syncToCloud(user.uid, { sinTags: next });
      }
      return next;
    });

    // 2. Remove from all sins
    setSinsList(prev => {
      const next = prev.map(item => {
        if (!item.tags || !item.tags.includes(tagToDelete)) return item;
        return {
          ...item,
          tags: item.tags.filter(t => t !== tagToDelete)
        };
      });
      try {
        localStorage.setItem(STORAGE_KEYS.SINS_TABLE, JSON.stringify(next));
      } catch {}
      if (user) {
        syncToCloud(user.uid, { sinsList: next });
      }
      return next;
    });
  }, [user, syncToCloud]);

  // Complete Remedies & Kasas History across all active & archived programs (سجل التدارك)
  const remediesHistoryList = useMemo(() => {
    const list: {
      id: string;
      remedyId: string;
      title: string;
      punishment?: string;
      completed: boolean;
      completedAt?: string;
      dayNumber: number;
      date: string;
      programId: string;
      programTitle: string;
      slipDetails?: string;
    }[] = [];

    const targetPrograms = [...archivedPrograms, ...activePrograms];
    if (program && !targetPrograms.some(p => p.id === program.id)) {
      targetPrograms.push(program);
    }

    targetPrograms.forEach(prog => {
      const logs = prog.logs || {};
      Object.keys(logs).forEach(dayStr => {
        const dayNum = parseInt(dayStr, 10);
        const log = logs[dayNum];
        if (!log) return;

        if (log.selectedRemedies && log.selectedRemedies.length > 0) {
          log.selectedRemedies.forEach((r, idx) => {
            const remId = r.id || r.remedyId || `rem_${dayNum}_${idx}`;
            list.push({
              id: `${prog.id}_d${dayNum}_${remId}`,
              remedyId: remId,
              title: r.title,
              punishment: r.punishment,
              completed: !!r.completed,
              completedAt: r.completedAt,
              dayNumber: dayNum,
              date: log.date || '',
              programId: prog.id,
              programTitle: prog.title,
              slipDetails: log.slipDetails,
            });
          });
        } else if (
          log.remedyRequired ||
          log.remedyId ||
          log.remedyTitle ||
          log.status === 'slipped_unremedied' ||
          log.status === 'slipped' ||
          log.status === 'slipped_remedied'
        ) {
          const remId = log.remedyId || `rem_${dayNum}`;
          list.push({
            id: `${prog.id}_d${dayNum}_${remId}`,
            remedyId: remId,
            title: log.remedyTitle || 'تدارك العثرة بالعمل الصالح والاستغفار',
            punishment: log.remedyPunishment || undefined,
            completed: Boolean(log.remedyCompleted || log.status === 'slipped_remedied'),
            completedAt: log.remedyCompletedAt,
            dayNumber: dayNum,
            date: log.date || '',
            programId: prog.id,
            programTitle: prog.title,
            slipDetails: log.slipDetails,
          });
        }
      });
    });

    return list.sort((a, b) => b.dayNumber - a.dayNumber);
  }, [activePrograms, archivedPrograms, program]);

  // List of pending remedies across all programs - directly matching what is not done in سجل التدارك
  const pendingRemediesList = useMemo(() => {
    return remediesHistoryList
      .filter(item => !item.completed)
      .map(item => ({
        dayNumber: item.dayNumber,
        date: item.date,
        remedy: {
          id: item.remedyId,
          remedyId: item.remedyId,
          title: item.title,
          punishment: item.punishment,
          completed: false,
        },
        programId: item.programId,
        programTitle: item.programTitle,
        slipDetails: item.slipDetails,
      }));
  }, [remediesHistoryList]);

  // Keep reminding the user of pending remedies on app load once per day
  const lastRemedyReminderDateRef = useRef<string | null>(null);
  useEffect(() => {
    if (pendingRemediesList.length > 0 && settings.notificationsEnabled) {
      const todayStr = new Date().toISOString().split('T')[0];
      if (lastRemedyReminderDateRef.current !== todayStr) {
        // Trigger a notification alert about pending remedies!
        const reminderTimeout = setTimeout(() => {
          notificationService.trigger(
            language === 'ar' ? '⚠️ تنبيه: تدارك كفارات معلقة' : '⚠️ Warning: Pending Remedies',
            language === 'ar'
              ? `لديك عدد (${pendingRemediesList.length}) من الكفارات المعلقة التي لم تنجز بعد. يرجى إتمامها لجبر اليوم.`
              : `You have ${pendingRemediesList.length} pending remedies that require your attention to repair your days.`,
            'muhasaba',
            settings.soundEnabled,
            settings.hapticEnabled
          );
          lastRemedyReminderDateRef.current = todayStr;
        }, 3000); // 3 seconds after load
        return () => clearTimeout(reminderTimeout);
      }
    }
  }, [pendingRemediesList, settings.notificationsEnabled, settings.soundEnabled, settings.hapticEnabled, language]);

  // Toggle individual remedy item completion
  const toggleDayRemedyItem = useCallback((dayNumber: number, remedyItemId: string, completed: boolean, programId?: string) => {
    const targetProgramId = programId || activeProgramId;
    const targetProgram = [...activePrograms, ...archivedPrograms].find(p => p.id === targetProgramId) || program;
    if (!targetProgram) return;

    const targetLog = targetProgram.logs[dayNumber];
    if (!targetLog) return;

    let updatedRemedies = targetLog.selectedRemedies ? [...targetLog.selectedRemedies] : [];

    if (updatedRemedies.length > 0) {
      updatedRemedies = updatedRemedies.map(r => {
        if (r.id === remedyItemId || r.remedyId === remedyItemId) {
          return { ...r, completed, completedAt: completed ? new Date().toISOString() : undefined };
        }
        return r;
      });
    }

    const allCompleted = updatedRemedies.length > 0
      ? updatedRemedies.every(r => r.completed)
      : completed;

    const updatedLog: DayLog = {
      ...targetLog,
      selectedRemedies: updatedRemedies.length > 0 ? updatedRemedies : undefined,
      remedyCompleted: allCompleted,
      remedyCompletedAt: allCompleted ? new Date().toISOString() : undefined,
      status: allCompleted ? 'slipped_remedied' : (targetLog.remedyRequired ? 'slipped_unremedied' : targetLog.status)
    };

    const newLogs = {
      ...targetProgram.logs,
      [dayNumber]: updatedLog,
    };

    let totalRecoveries = 0;
    Object.values(newLogs).forEach((l: DayLog) => {
      if (l.selectedRemedies && l.selectedRemedies.length > 0) {
        totalRecoveries += l.selectedRemedies.filter(r => r.completed).length;
      } else if (l.status === 'slipped_remedied' || l.remedyCompleted) {
        totalRecoveries += 1;
      }
    });

    const newProg: UserProgram = {
      ...targetProgram,
      logs: newLogs,
      mercyRecoveriesUsed: totalRecoveries,
    };

    const nextActivePrograms = activePrograms.map(p => p.id === newProg.id ? newProg : p);
    const nextArchivedPrograms = archivedPrograms.map(p => p.id === newProg.id ? newProg : p);
    setActivePrograms(nextActivePrograms);
    setArchivedPrograms(nextArchivedPrograms);

    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAMS, JSON.stringify(nextActivePrograms));
      localStorage.setItem(STORAGE_KEYS.ARCHIVED_PROGRAMS, JSON.stringify(nextArchivedPrograms));
      if (newProg.id === activeProgramId) {
        localStorage.setItem(STORAGE_KEYS.PROGRAM, JSON.stringify(newProg));
      }
      localStorage.setItem('forty_last_local_write', new Date().toISOString());
    } catch {}

    if (user) {
      const currentActive = nextActivePrograms.find(p => p.id === activeProgramId) || nextActivePrograms[0];
      syncToCloud(user.uid, { program: currentActive, activePrograms: nextActivePrograms, archivedPrograms: nextArchivedPrograms });
    }

    if (completed && settings.soundEnabled) soundFx.playCompletionHarmonic();
    if (settings.hapticEnabled) triggerHaptic('success');
  }, [program, activePrograms, archivedPrograms, activeProgramId, user, syncToCloud, settings.soundEnabled, settings.hapticEnabled]);

  // Delete an individual remedy item from the day log of a program
  const deleteDayRemedyItem = useCallback((programId: string, dayNumber: number, remedyItemId: string) => {
    const targetProgram = [...activePrograms, ...archivedPrograms].find(p => p.id === programId) || program;
    if (!targetProgram) return;

    const targetLog = targetProgram.logs[dayNumber];
    if (!targetLog) return;

    const historyEntryPrefix = `${programId}_d${dayNumber}_`;
    let updatedRemedies = targetLog.selectedRemedies ? [...targetLog.selectedRemedies] : [];
    updatedRemedies = updatedRemedies.filter(r => `${historyEntryPrefix}${r.id || r.remedyId}` !== remedyItemId);

    if (!targetLog.selectedRemedies && `${historyEntryPrefix}${targetLog.remedyId || 'remedy'}` !== remedyItemId) {
      return;
    }

    const hasRemediesLeft = updatedRemedies.length > 0;
    const allCompleted = hasRemediesLeft ? updatedRemedies.every(r => r.completed) : false;

    const updatedLog: DayLog = {
      ...targetLog,
      selectedRemedies: hasRemediesLeft ? updatedRemedies : undefined,
      remedyRequired: hasRemediesLeft,
      remedyCompleted: hasRemediesLeft ? allCompleted : false,
      remedyId: hasRemediesLeft ? (updatedRemedies[0]?.remedyId || undefined) : undefined,
      remedyTitle: hasRemediesLeft ? updatedRemedies.map(r => r.title).join(' • ') : undefined,
      remedyCompletedAt: hasRemediesLeft && allCompleted ? (updatedRemedies[0]?.completedAt || undefined) : undefined,
      status: hasRemediesLeft ? (allCompleted ? 'slipped_remedied' : 'slipped_unremedied') : 'success'
    };

    const newProg: UserProgram = {
      ...targetProgram,
      logs: {
        ...targetProgram.logs,
        [dayNumber]: updatedLog,
      }
    };

    const nextActivePrograms = activePrograms.map(p => p.id === newProg.id ? newProg : p);
    const nextArchivedPrograms = archivedPrograms.map(p => p.id === newProg.id ? newProg : p);
    setActivePrograms(nextActivePrograms);
    setArchivedPrograms(nextArchivedPrograms);

    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAMS, JSON.stringify(nextActivePrograms));
      localStorage.setItem(STORAGE_KEYS.ARCHIVED_PROGRAMS, JSON.stringify(nextArchivedPrograms));
      if (newProg.id === activeProgramId) {
        localStorage.setItem(STORAGE_KEYS.PROGRAM, JSON.stringify(newProg));
      }
      localStorage.setItem('forty_last_local_write', new Date().toISOString());
    } catch {}

    if (user) {
      const currentActive = nextActivePrograms.find(p => p.id === activeProgramId) || nextActivePrograms[0];
      syncToCloud(user.uid, { program: currentActive, activePrograms: nextActivePrograms, archivedPrograms: nextArchivedPrograms });
    }

    if (settings.hapticEnabled) triggerHaptic('medium');
  }, [program, activePrograms, archivedPrograms, activeProgramId, user, syncToCloud, settings.hapticEnabled]);

  // Edit an individual remedy's title or slip details
  const editDayRemedyItem = useCallback((programId: string, dayNumber: number, remedyItemId: string, updatedTitle: string, updatedDetails?: string) => {
    const targetProgram = [...activePrograms, ...archivedPrograms].find(p => p.id === programId) || program;
    if (!targetProgram) return;

    const targetLog = targetProgram.logs[dayNumber];
    if (!targetLog) return;

    let updatedRemedies = targetLog.selectedRemedies ? [...targetLog.selectedRemedies] : [];
    updatedRemedies = updatedRemedies.map(r => {
      if (r.id === remedyItemId || r.remedyId === remedyItemId) {
        return { ...r, title: updatedTitle };
      }
      return r;
    });

    const updatedLog: DayLog = {
      ...targetLog,
      selectedRemedies: updatedRemedies.length > 0 ? updatedRemedies : undefined,
      remedyTitle: updatedRemedies.length > 0 ? updatedRemedies.map(r => r.title).join(' • ') : updatedTitle,
      slipDetails: updatedDetails !== undefined ? updatedDetails : targetLog.slipDetails
    };

    const newProg: UserProgram = {
      ...targetProgram,
      logs: {
        ...targetProgram.logs,
        [dayNumber]: updatedLog,
      }
    };

    const nextActivePrograms = activePrograms.map(p => p.id === newProg.id ? newProg : p);
    const nextArchivedPrograms = archivedPrograms.map(p => p.id === newProg.id ? newProg : p);
    setActivePrograms(nextActivePrograms);
    setArchivedPrograms(nextArchivedPrograms);

    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAMS, JSON.stringify(nextActivePrograms));
      localStorage.setItem(STORAGE_KEYS.ARCHIVED_PROGRAMS, JSON.stringify(nextArchivedPrograms));
      if (newProg.id === activeProgramId) {
        localStorage.setItem(STORAGE_KEYS.PROGRAM, JSON.stringify(newProg));
      }
      localStorage.setItem('forty_last_local_write', new Date().toISOString());
    } catch {}

    if (user) {
      const currentActive = nextActivePrograms.find(p => p.id === activeProgramId) || nextActivePrograms[0];
      syncToCloud(user.uid, { program: currentActive, activePrograms: nextActivePrograms, archivedPrograms: nextArchivedPrograms });
    }

    if (settings.hapticEnabled) triggerHaptic('light');
  }, [program, activePrograms, archivedPrograms, activeProgramId, user, syncToCloud, settings.hapticEnabled]);

  // Clear all remedies and slip history across all programs
  const clearAllRemediesHistory = useCallback(() => {
    const nextPrograms = activePrograms.map(prog => {
      const updatedLogs = { ...prog.logs };
      Object.keys(updatedLogs).forEach(dayKey => {
        const dayNum = parseInt(dayKey, 10);
        const log = updatedLogs[dayNum];
        if (log) {
          updatedLogs[dayNum] = {
            ...log,
            selectedRemedies: undefined,
            remedyRequired: false,
            remedyCompleted: false,
            remedyCompletedAt: undefined,
            remedyId: undefined,
            remedyTitle: undefined,
            status: log.status === 'slipped_remedied' || log.status === 'slipped_unremedied' ? 'success' : log.status,
            slipDetails: undefined
          };
        }
      });

      return {
        ...prog,
        logs: updatedLogs,
        mercyRecoveriesUsed: 0
      };
    });

    setActivePrograms(nextPrograms);
    setArchivedPrograms([]);

    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAMS, JSON.stringify(nextPrograms));
      localStorage.removeItem(STORAGE_KEYS.ARCHIVED_PROGRAMS);
      const currentActive = nextPrograms.find(p => p.id === activeProgramId) || nextPrograms[0];
      if (currentActive) {
        localStorage.setItem(STORAGE_KEYS.PROGRAM, JSON.stringify(currentActive));
      }
      localStorage.setItem('forty_last_local_write', new Date().toISOString());
    } catch {}

    if (user && nextPrograms.length > 0) {
      const currentActive = nextPrograms.find(p => p.id === activeProgramId) || nextPrograms[0];
      syncToCloud(user.uid, { activePrograms: nextPrograms, program: currentActive, archivedPrograms: [] });
    }

    if (settings.hapticEnabled) triggerHaptic('success');
  }, [activePrograms, activeProgramId, user, syncToCloud, settings.hapticEnabled]);

  // Submit Nightly Review (Muhasaba)
  const submitMuhasaba = useCallback((data: {
    status: 'success' | 'slipped' | 'struggled';
    ratings: { intentionKept: number; vigilanceMaintained: number; innerPeace: number };
    slipDetails?: string;
    remedyId?: string;
    remedyCompleted: boolean;
    selectedRemedies?: SelectedRemedy[];
    journalEntry?: string;
    mood?: MoodType;
    programId?: string;
    dayNumber?: number;
  }) => {
    const targetProgramId = data.programId || activeProgramId;
    const targetProgram = activePrograms.find(p => p.id === targetProgramId) || program;
    const curDay = data.dayNumber !== undefined ? data.dayNumber : targetProgram.currentDay;
    const existing = targetProgram.logs[curDay] || {
      dayNumber: curDay,
      date: new Date().toISOString().split('T')[0],
      status: 'pending' as DayStatus,
      musharataCompleted: false,
      muraqabaCheckInsCount: 0,
      muhasabaCompleted: false,
      performanceGrade: 'excellent',
      ratings: { intentionKept: 5, vigilanceMaintained: 5, innerPeace: 5 },
      remedyRequired: false,
      remedyCompleted: false,
    };

    const hasSelectedRemedies = data.selectedRemedies && data.selectedRemedies.length > 0;
    const isAllRemediesDone = hasSelectedRemedies
      ? data.selectedRemedies!.every(r => r.completed)
      : data.remedyCompleted;

    let dayStatus: DayStatus = 'completed';
    if (data.status === 'slipped') {
      dayStatus = isAllRemediesDone ? 'slipped_remedied' : 'slipped_unremedied';
    }

    const updatedLog: DayLog = {
      ...existing,
      muhasabaCompleted: true,
      muhasabaTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: dayStatus,
      performanceGrade: data.status === 'success' ? 'excellent' : data.status === 'struggled' ? 'good' : 'slipped',
      ratings: data.ratings,
      slipDetails: data.slipDetails,
      remedyRequired: data.status === 'slipped' || hasSelectedRemedies,
      selectedRemedies: data.selectedRemedies,
      remedyId: data.remedyId || (hasSelectedRemedies ? data.selectedRemedies![0]?.remedyId : undefined),
      remedyTitle: hasSelectedRemedies ? data.selectedRemedies!.map(r => r.title).join(' • ') : existing.remedyTitle,
      remedyCompleted: isAllRemediesDone,
      remedyCompletedAt: isAllRemediesDone ? new Date().toISOString() : undefined,
      journalEntry: data.journalEntry,
      mood: data.mood || 'peaceful',
    };

    const newLogs = { ...targetProgram.logs, [curDay]: updatedLog };
    
    // Accurate total recoveries count
    let totalRecoveries = 0;
    Object.values(newLogs).forEach((l: DayLog) => {
      if (l.selectedRemedies && l.selectedRemedies.length > 0) {
        totalRecoveries += l.selectedRemedies.filter(r => r.completed).length;
      } else if (l.status === 'slipped_remedied' || l.remedyCompleted) {
        totalRecoveries += 1;
      }
    });

    // Check completed days count
    const completedDaysCount = (Object.values(newLogs) as DayLog[]).filter(
      l => l.status === 'completed' || l.status === 'slipped_remedied'
    ).length;
    const isNowCompleted = completedDaysCount >= 40;

    const newProg: UserProgram = {
      ...targetProgram,
      logs: newLogs,
      isCompleted: isNowCompleted,
      completedAt: isNowCompleted ? (targetProgram.completedAt || new Date().toISOString()) : targetProgram.completedAt,
      mercyRecoveriesUsed: totalRecoveries,
    };

    saveProgram(newProg);

    // Also persist journal entry to Kashkul diary if present
    if (data.journalEntry && data.journalEntry.trim().length > 0) {
      addKashkulEntry({
        title: `خاطرة ${targetProgram.title} - اليوم ${curDay}`,
        content: data.journalEntry.trim(),
        mood: data.mood,
        tags: ['محاسبة', targetProgram.title, `يوم ${curDay}`],
        dayNumber: curDay
      });
    }

    if (settings.soundEnabled) soundFx.playCompletionHarmonic();
    if (settings.hapticEnabled) triggerHaptic('success');
  }, [activePrograms, activeProgramId, program, saveProgram, addKashkulEntry, settings.soundEnabled, settings.hapticEnabled]);

  // Apply Mercy Remedy to repair a slipped day
  const applyMercyRemedy = useCallback((dayNumber: number, remedyId: string, customTitle?: string, programId?: string) => {
    const targetProgramId = programId || activeProgramId;
    const targetProgram = activePrograms.find(p => p.id === targetProgramId) || program;
    const targetLog = targetProgram.logs[dayNumber] || {
      dayNumber,
      date: new Date(new Date(targetProgram.startDate || Date.now()).getTime() + (dayNumber - 1) * 86400000).toISOString().split('T')[0],
      status: 'pending' as DayStatus,
      musharataCompleted: false,
      muraqabaCheckInsCount: 0,
      muhasabaCompleted: false,
      performanceGrade: 'excellent',
      ratings: { intentionKept: 5, vigilanceMaintained: 5, innerPeace: 5 },
      remedyRequired: false,
      remedyCompleted: false,
    };

    const updatedLog: DayLog = {
      ...targetLog,
      status: 'slipped_remedied',
      remedyId,
      remedyTitle: customTitle || targetLog.remedyTitle || 'تدارك العثرة بالعمل الصالح',
      remedyCompleted: true,
      remedyCompletedAt: new Date().toISOString(),
    };

    const newLogs = {
      ...targetProgram.logs,
      [dayNumber]: updatedLog,
    };

    let totalRecoveries = 0;
    Object.values(newLogs).forEach((l: DayLog) => {
      if (l.selectedRemedies && l.selectedRemedies.length > 0) {
        totalRecoveries += l.selectedRemedies.filter(r => r.completed).length;
      } else if (l.status === 'slipped_remedied' || l.remedyCompleted) {
        totalRecoveries += 1;
      }
    });

    const completedDaysCount = (Object.values(newLogs) as DayLog[]).filter(
      l => l.status === 'completed' || l.status === 'slipped_remedied'
    ).length;
    const isNowCompleted = completedDaysCount >= 40;

    const newProg: UserProgram = {
      ...targetProgram,
      logs: newLogs,
      isCompleted: isNowCompleted,
      completedAt: isNowCompleted ? (targetProgram.completedAt || new Date().toISOString()) : targetProgram.completedAt,
      mercyRecoveriesUsed: totalRecoveries,
    };

    saveProgram(newProg);
    if (settings.soundEnabled) soundFx.playCompletionHarmonic();
    if (settings.hapticEnabled) triggerHaptic('success');
  }, [activePrograms, activeProgramId, program, saveProgram, settings.soundEnabled, settings.hapticEnabled]);

  // Tasbih actions
  const incrementTasbih = useCallback(() => {
    setTasbihState(prev => {
      let nextStage = prev.zahraStage || 0;
      let nextTarget = prev.targetCount;
      let nextCount = prev.currentCount + 1;
      const nextTotal = prev.totalLifetimeCount + 1;

      if (prev.selectedDhikrId === 'zahra') {
        const stageLimits = [34, 33, 33];
        const currentLimit = stageLimits[nextStage] || 34;

        if (nextCount >= currentLimit) {
          if (nextStage < 2) {
            nextStage += 1;
            nextTarget = stageLimits[nextStage];
            nextCount = 0;
            if (settings.soundEnabled) soundFx.playBell(587, 1.0);
            if (settings.hapticEnabled) triggerHaptic('medium');
          } else {
            nextStage = 0;
            nextTarget = 34;
            nextCount = 0;
            if (settings.soundEnabled) soundFx.playCompletionHarmonic();
            if (settings.hapticEnabled) triggerHaptic('success');
          }
        } else {
          if (settings.soundEnabled) soundFx.playBeadClick();
          if (settings.hapticEnabled) triggerHaptic('light');
        }
      } else {
        const reachedTarget = nextCount >= prev.targetCount;
        if (reachedTarget) {
          if (settings.soundEnabled) soundFx.playBell(528, 1.2);
          if (settings.hapticEnabled) triggerHaptic('medium');
          nextCount = 0;
        } else {
          if (settings.soundEnabled) soundFx.playBeadClick();
          if (settings.hapticEnabled) triggerHaptic('light');
        }
      }

      const nextState: TasbihState = {
        ...prev,
        currentCount: nextCount,
        targetCount: nextTarget,
        totalLifetimeCount: nextTotal,
        zahraStage: nextStage,
      };

      try {
        localStorage.setItem(STORAGE_KEYS.TASBIH, JSON.stringify(nextState));
      } catch {}
      return nextState;
    });
  }, [settings.soundEnabled, settings.hapticEnabled]);

  const resetTasbih = useCallback(() => {
    setTasbihState(prev => {
      const next = { 
        ...prev, 
        currentCount: 0, 
        zahraStage: 0,
        targetCount: prev.selectedDhikrId === 'zahra' ? 34 : prev.targetCount 
      };
      try {
        localStorage.setItem(STORAGE_KEYS.TASBIH, JSON.stringify(next));
      } catch {}
      return next;
    });
    if (settings.hapticEnabled) triggerHaptic('light');
  }, [settings.hapticEnabled]);

  const setTasbihConfig = useCallback((dhikrId: string, target: number) => {
    setTasbihState(prev => {
      const next = { 
        ...prev, 
        selectedDhikrId: dhikrId, 
        targetCount: target, 
        currentCount: 0,
        zahraStage: 0
      };
      try {
        localStorage.setItem(STORAGE_KEYS.TASBIH, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  // Reset all
  const resetAllData = useCallback(() => {
    const current = activePrograms.find(p => p.id === activeProgramId) || activePrograms[0];
    const challenge = [...PREBUILT_CHALLENGES, ...customChallenges].find(c => c.id === current?.challengeId) || PREBUILT_CHALLENGES[0];
    const initial = createInitialProgram(challenge);
    if (current) {
      initial.title = current.title;
    }
    const archiveStamp = Date.now();
    const archived = [...archivedPrograms, ...activePrograms.map((p, index) => ({ ...p, id: `${p.id}_history_${archiveStamp}_${index}` }))];
    setActivePrograms([initial]);
    setActiveProgramId(initial.id);
    setArchivedPrograms(archived);
    setTasbihState(DEFAULT_TASBIH);
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAMS, JSON.stringify([initial]));
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAM_ID, initial.id);
      localStorage.setItem(STORAGE_KEYS.PROGRAM, JSON.stringify(initial));
      localStorage.setItem(STORAGE_KEYS.ARCHIVED_PROGRAMS, JSON.stringify(archived));
      localStorage.setItem('forty_last_local_write', new Date().toISOString());
      localStorage.removeItem(STORAGE_KEYS.TASBIH);
    } catch {}
    if (user) {
      syncToCloud(user.uid, {
        activePrograms: [initial],
        program: initial,
        archivedPrograms: archived,
        customChallenges,
        tasbihState: DEFAULT_TASBIH,
        kashkulEntries,
        sinsList,
        sinFolders,
      });
    }
    if (settings.soundEnabled) soundFx.playBell(330, 1.0);
  }, [activePrograms, activeProgramId, archivedPrograms, customChallenges, kashkulEntries, settings.soundEnabled, sinsList, sinFolders, user, syncToCloud]);

  // Tasbih Counters (Masbaha CRUD)
  const addTasbihCounter = useCallback((counter: Omit<TasbihCounter, 'id'>) => {
    const newCounter: TasbihCounter = {
      ...counter,
      id: 'tasbih_' + Date.now(),
      isDefault: false,
    };
    setTasbihCounters(prev => {
      const next = [...prev, newCounter];
      try {
        localStorage.setItem(STORAGE_KEYS.TASBIH_COUNTERS, JSON.stringify(next));
      } catch {}
      return next;
    });
    if (settings.soundEnabled) soundFx.playBell(528, 1.0);
  }, [settings.soundEnabled]);

  const updateTasbihCounter = useCallback((id: string, partial: Partial<TasbihCounter>) => {
    setTasbihCounters(prev => {
      const next = prev.map(c => c.id === id ? { ...c, ...partial } : c);
      try {
        localStorage.setItem(STORAGE_KEYS.TASBIH_COUNTERS, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const deleteTasbihCounter = useCallback((id: string) => {
    setTasbihCounters(prev => {
      const next = prev.filter(c => c.id !== id);
      try {
        localStorage.setItem(STORAGE_KEYS.TASBIH_COUNTERS, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const resetTasbihCountersToDefault = useCallback(() => {
    setTasbihCounters(DEFAULT_TASBIH_COUNTERS);
    try {
      localStorage.setItem(STORAGE_KEYS.TASBIH_COUNTERS, JSON.stringify(DEFAULT_TASBIH_COUNTERS));
    } catch {}
  }, []);

  // Export JSON
  const exportDataJSON = useCallback((): boolean => {
    try {
      const timestamp = new Date().toISOString();
      const rawBackupData = {
        app: 'Forty (الأربعينية)',
        version: '3.0.0',
        exportedAt: timestamp,
        user: user ? { uid: user.uid, email: user.email, displayName: user.displayName } : null,
        language,
        theme,
        program,
        activePrograms,
        activeProgramId,
        archivedPrograms,
        customChallenges,
        tasbihState,
        tasbihCounters,
        kashkulEntries,
        sinsList,
        sinFolders,
        sinTags,
        settings,
        lastBackupTimestamp: timestamp,
        updatedAt: timestamp,
      };
      const blob = new Blob([JSON.stringify(rawBackupData, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const dateStr = new Date().toISOString().split('T')[0];
      a.download = `arbaeen_full_backup_${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      const formattedTime = new Date().toLocaleString(language === 'ar' ? 'ar-SA' : 'en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
      setLastBackupDate(formattedTime);
      localStorage.setItem(STORAGE_KEYS.LAST_BACKUP, formattedTime);
      setBackupStatus('success');
      soundFx.playBell(528, 1.2);
      if (settings.hapticEnabled) triggerHaptic('success');
      setTimeout(() => setBackupStatus('idle'), 4000);
      return true;
    } catch (err: any) {
      console.error('Export error:', err);
      setBackupStatus('error');
      setBackupErrorMessage(err?.message || 'فشل تصدير ملف النسخة الاحتياطية');
      return false;
    }
  }, [
    user,
    language,
    theme,
    program,
    activePrograms,
    activeProgramId,
    archivedPrograms,
    customChallenges,
    tasbihState,
    tasbihCounters,
    kashkulEntries,
    sinsList,
    sinFolders,
    sinTags,
    settings,
  ]);

  // Import JSON
  const importDataJSON = useCallback(async (fileContent: string): Promise<{ success: boolean; message: string }> => {
    setBackupStatus('backing_up');
    setBackupErrorMessage(null);
    try {
      const data = JSON.parse(fileContent);
      if (!data || typeof data !== 'object') {
        setBackupStatus('error');
        setBackupErrorMessage('ملف البيانات غير صالح أو تالف.');
        return { success: false, message: 'ملف البيانات غير صالح أو تالف' };
      }

      const ok = applyRestoredData(data, 'file');
      if (ok) {
        return { success: true, message: 'تم استيراد كافة البيانات بنجاح واستعادتها بالكامل.' };
      } else {
        setBackupStatus('error');
        setBackupErrorMessage('لم يحتوي الملف على بيانات صالحة للاستعادة.');
        return { success: false, message: 'لم يحتوي الملف على بيانات صالحة للاستعادة' };
      }
    } catch (err: any) {
      console.error('Import error:', err);
      setBackupStatus('error');
      setBackupErrorMessage('فشل استيراد الملف: ' + (err?.message || 'صيغة JSON غير صالحة'));
      return { success: false, message: 'فشل استيراد الملف: ' + (err?.message || 'صيغة JSON غير صالحة') };
    }
  }, [applyRestoredData]);

  const translate = useCallback((key: string, params?: Record<string, string | number>) => {
    return t(language, key, params);
  }, [language]);

  return (
    <AppContext.Provider
      value={{
        language,
        direction,
        theme,
        setLanguage,
        setTheme,
        toggleTheme,
        translate,
        user,
        authLoading,
        cloudSyncing,
        lastCloudSync,
        loginWithGoogle,
        logout,
        activePrograms,
        activeProgramId,
        program,
        activeChallenge,
        allChallenges,
        customChallenges,
        switchActiveProgram,
        startNewArbainiya,
        stopArbainiya,
        resetArbainiyaToDay1,
        resetTrackToDayOne: resetArbainiyaToDay1,
        resetAllProgramsToDay1,
        updateChallenge,
        deleteChallenge,
        performBackup,
        restoreFromBackup,
        lastBackupDate,
        backupStatus,
        backupErrorMessage,
        backupRestoredInfo,
        importDataJSON,
        todayLog,
        settings,
        tasbihState,
        tasbihCounters,
        addTasbihCounter,
        updateTasbihCounter,
        deleteTasbihCounter,
        resetTasbihCountersToDefault,
        kashkulEntries,
        addKashkulEntry,
        updateKashkulEntry,
        deleteKashkulEntry,
        clearAllKashkulEntries,
        vigilancePillars,
        addVigilancePillar,
        updateVigilancePillar,
        deleteVigilancePillar,
        resetVigilancePillarsToDefault,
        sinsList,
        sinFolders,
        sinTags,
        addCustomSinPunishment,
        updateSinPunishment,
        deleteSinPunishment,
        addSinFolder,
        updateSinFolder,
        deleteSinFolder,
        moveSinToFolder,
        addSinTag,
        updateSinTag,
        deleteSinTag,
        dailyWisdom,
        dailyAyah,
        switchChallenge,
        createCustomChallenge,
        sealMusharata,
        recordMuraqabaCheckIn,
        addMuraqabaEntry,
        updateMuraqabaEntry,
        deleteMuraqabaEntry,
        submitMuhasaba,
        toggleDayRemedyItem,
        deleteDayRemedyItem,
        editDayRemedyItem,
        clearAllRemediesHistory,
        pendingRemediesList,
        remediesHistoryList,
        applyMercyRemedy,
        incrementTasbih,
        resetTasbih,
        setTasbihConfig,
        updateSettings,
        resetAllData,
        exportDataJSON,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
