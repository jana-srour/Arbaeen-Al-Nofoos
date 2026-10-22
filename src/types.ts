export type Language = 'ar' | 'fa' | 'en' | 'ur' | 'fr' | 'tr' | 'id';

export type TextDirection = 'rtl' | 'ltr';

export type AppTheme = 'dark' | 'light';

export type PillarType = 'musharata' | 'muraqaba' | 'muhasaba' | 'muaqaba';

export type DayStatus = 'completed' | 'slipped_remedied' | 'slipped_unremedied' | 'missed' | 'pending';

export type ChallengeCategory = 'tazkiyah' | 'ibadah' | 'akhlaq' | 'custom';

export type MoodType = 'peaceful' | 'grateful' | 'reflective' | 'struggling' | 'hopeful';

export interface RemedyOption {
  id: string;
  titleKey: string;
  defaultTitle: string;
  descriptionKey: string;
  defaultDesc: string;
  iconName: string;
  category: 'prayer' | 'dhikr' | 'charity' | 'fasting' | 'quran';
}

export interface ChallengeTrack {
  id: string;
  titleKey: string;
  defaultTitle: string;
  titleArabic: string;
  subtitleKey: string;
  defaultSubtitle: string;
  descriptionKey: string;
  defaultDescription: string;
  category: ChallengeCategory;
  recommendedRemedies: string[];
  focusPillars: {
    musharataPromptKey: string;
    defaultMusharataPrompt: string;
    muraqabaChecklistKeys: string[];
    defaultMuraqabaChecklist: string[];
    muhasabaCriteriaKeys: string[];
    defaultMuhasabaCriteria: string[];
  };
  colorTheme: string;
  icon: string;
  isCustom?: boolean;
}

export interface SelectedRemedy {
  id: string;
  remedyId: string;
  title: string;
  punishment?: string;
  completed: boolean;
  completedAt?: string;
}

export interface VigilancePillar {
  id: string;
  title: string;
  description: string;
  iconName: string;
  color: 'amber' | 'cyan' | 'rose' | 'emerald' | 'purple' | 'indigo' | 'orange' | 'teal' | string;
  isDefault?: boolean;
}

export interface MuraqabaEntry {
  id: string;
  time?: string; // HH:MM
  timeStr?: string; // HH:MM
  note?: string;
  organ?: 'tongue' | 'eye' | 'heart' | 'general' | 'presence' | string;
  organArabic?: string;
  createdAt?: string;
}

export interface DayLog {
  dayNumber: number; // 1 to 40
  date: string; // YYYY-MM-DD
  status: DayStatus;
  
  // Pillar 1: Musharata (Morning Intention)
  musharataCompleted: boolean;
  musharataTime?: string;
  intentionAffirmation?: string;
  
  // Pillar 2: Muraqaba (Daily Vigilance)
  muraqabaCheckInsCount: number;
  muraqabaNotes?: string[];
  muraqabaEntries?: MuraqabaEntry[];
  lastVigilanceCheckTime?: string;
  
  // Pillar 3: Muhasaba (Nightly Accounting)
  muhasabaCompleted: boolean;
  muhasabaTime?: string;
  performanceGrade: 'excellent' | 'good' | 'slipped' | 'failed';
  ratings: {
    intentionKept: number; // 1-5
    vigilanceMaintained: number; // 1-5
    innerPeace: number; // 1-5
  };
  slipDetails?: string;
  
  // Pillar 4: Mu'ataba & Mu'aqaba (Gentle Correction)
  remedyRequired: boolean;
  remedyId?: string;
  remedyTitle?: string;
  remedyCompleted: boolean;
  remedyCompletedAt?: string;
  selectedRemedies?: SelectedRemedy[];
  
  // Journal (Kashkul)
  journalEntry?: string;
  mood?: MoodType;
  tags?: string[];
}

export interface UserProgram {
  id: string;
  challengeId: string;
  title: string;
  category: ChallengeCategory;
  startDate: string; // ISO date string
  currentDay: number; // 1 to 40
  isCompleted: boolean;
  completedAt?: string;
  logs: Record<number, DayLog>; // Map day 1-40 to DayLog
  mercyRecoveriesUsed: number;
}

export interface DailyWisdom {
  id: number;
  arabicText: string;
  imamNameArabic: string;
  sourceArabic: string;
  translations: Record<Language, {
    text: string;
    source: string;
    explanation?: string;
  }>;
  category: 'nahj_al_balagha' | 'ahl_al_bayt' | 'kafi' | 'bihar_al_anwar';
}

export interface DailyAyahIrfan {
  id: number;
  ayahArabic: string;
  surahArabic: string;
  irfaniReflectionArabic: string;
  irfaniScholarArabic: string; // e.g. صدر المتألهين الشيرازي، العلامة الطباطبائي، الإمام الخميني، السيد علي القاضي
  translations: Record<Language, {
    ayahText: string;
    surah: string;
    irfaniReflection: string;
    scholar: string;
  }>;
}

export interface SpiritualSupplication {
  id: string;
  titleArabic: string;
  titleEn: string;
  sourceArabic: string;
  arabicText: string;
  translation: string;
  benefitsArabic: string;
}

export interface KashkulEntry {
  id: string;
  createdAt: string; // ISO date string
  dateStr: string; // YYYY-MM-DD
  dayNumber?: number; // Optional reference to 40-day track day
  title?: string;
  content: string;
  mood?: MoodType;
  tags?: string[];
}

export interface SinFolder {
  id: string;
  name: string;
  nameEn?: string;
  description?: string;
  icon?: string;
  color?: string; // 'amber' | 'emerald' | 'indigo' | 'rose' | 'sky' | 'purple' | 'teal' | 'orange' | 'fuchsia'
  isSystem?: boolean;
  createdAt?: string;
}

export interface SinTag {
  id: string;
  name: string;
  color?: string; // 'amber' | 'emerald' | 'indigo' | 'rose' | 'sky' | 'purple' | 'teal' | 'orange' | 'fuchsia' | 'cyan'
  icon?: string;
}

export interface SinPunishment {
  id: number;
  sin: string;
  punishment: string;
  sourceNote?: string;
  folderId?: string; // Links to SinFolder.id
  tags?: string[]; // Multiple topic tags e.g. ['آفات اللسان', 'استغفار']
  isCustom?: boolean;
}

export interface CustomAlarm {
  id: string;
  title: string;
  time: string; // "HH:MM"
  enabled: boolean;
  category?: 'muraqaba' | 'dhikr' | 'nafilah' | 'quran' | 'general';
  soundEnabled?: boolean;
}

export interface UserSettings {
  language: Language;
  theme: AppTheme;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  hijriDayOffset: number; // -2, -1, 0, 1, 2
  
  // Notification Master & Rules
  notificationsEnabled: boolean;
  
  // 1. Musharata (Fajr Dawn)
  musharataEnabled: boolean;
  reminderMorning: string; // e.g. "05:00"
  
  // 2. Muraqaba & Random Heart Presence Check-ins
  muraqabaEnabled: boolean;
  randomPresenceEnabled: boolean;
  randomPresenceFrequency: number; // times per day, e.g. 3
  
  // 3. Muhasaba (Dusk / Maghrib & Isha)
  muhasabaEnabled: boolean;
  reminderEvening: string; // e.g. "20:30"
  
  // 4. Special Spiritual Reminders
  quranReminderEnabled: boolean;
  quranReminderTime: string; // e.g. "18:00"
  duaKumaylEnabled: boolean; // Thursday night
  duaKumaylTime: string; // e.g. "21:00"
  duaTawassulEnabled: boolean; // Tuesday night
  duaTawassulTime: string; // e.g. "20:45"
  
  // 5. User Custom Alarms
  customAlarms: CustomAlarm[];
  
  journalPrivacyLock: boolean;
  securityPin?: string;
  autoAdvanceZahraTasbih?: boolean;
  autoBackupEnabled?: boolean;
  autoBackupTime?: string; // e.g. "03:00"
}

export interface TasbihState {
  currentCount: number;
  targetCount: number;
  selectedDhikrId: string;
  totalLifetimeCount: number;
  zahraStage?: number; // 0: Takbir (34), 1: Tahmid (33), 2: Tasbih (33)
}

export interface TasbihCounter {
  id: string;
  titleAr: string;
  titleEn?: string;
  target: number;
  descAr?: string;
  descEn?: string;
  isDefault?: boolean;
  isCustom?: boolean;
}

