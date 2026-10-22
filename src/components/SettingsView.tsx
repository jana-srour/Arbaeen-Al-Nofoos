import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AppTheme, Language, CustomAlarm, SinPunishment } from '../types';
import { LANGUAGE_METADATA } from '../i18n/translations';
import { getFormattedDates } from '../utils/hijri';
import { notificationService } from '../services/notificationService';
import { soundFx, triggerHaptic } from '../utils/audio';
import { SINS_TABLE_METADATA } from '../data/sinsTable';
import { 
  Settings, 
  Globe, 
  Bell, 
  Volume2, 
  VolumeX,
  Vibrate, 
  ShieldCheck, 
  RotateCcw, 
  Download, 
  Check, 
  Sparkles,
  Lock,
  Clock,
  Sun,
  Moon,
  CheckCircle2,
  Calendar,
  Plus,
  Trash2,
  Play,
  Heart,
  BookOpen,
  HelpCircle,
  LogIn,
  LogOut,
  User as UserIcon,
  Cloud,
  CloudCheck,
  RefreshCw,
  AlertTriangle,
  Edit2,
  Save,
  X,
  Scale,
  Upload
} from 'lucide-react';

interface SettingsViewProps {
  onOpenLanguageModal?: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = () => {
  const { 
    translate, 
    language, 
    direction,
    theme,
    setTheme,
    setLanguage,
    user,
    authLoading,
    cloudSyncing,
    lastCloudSync,
    loginWithGoogle,
    logout,
    settings, 
    updateSettings, 
    resetAllData, 
    sinsList,
    addCustomSinPunishment,
    updateSinPunishment,
    deleteSinPunishment,
    performBackup,
    restoreFromBackup,
    lastBackupDate,
    backupStatus,
    backupErrorMessage,
    backupRestoredInfo,
    exportDataJSON,
    importDataJSON,
    activePrograms,
    activeProgramId,
    switchActiveProgram,
    resetArbainiyaToDay1,
    resetAllProgramsToDay1,
    stopArbainiya
  } = useApp();

  const [resetSuccess, setResetSuccess] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    type: 'reset_all' | 'reset_track' | 'stop_track';
    title: string;
    trackId?: string;
  } | null>(null);

  const handleConfirmAction = () => {
    if (!confirmDialog) return;
    if (confirmDialog.type === 'reset_all') {
      resetAllData();
      setResetSuccess(true);
      window.setTimeout(() => setResetSuccess(false), 3500);
    } else if (confirmDialog.type === 'reset_track' && confirmDialog.trackId) {
      resetArbainiyaToDay1(confirmDialog.trackId);
      setResetSuccess(true);
      window.setTimeout(() => setResetSuccess(false), 3500);
    } else if (confirmDialog.type === 'stop_track' && confirmDialog.trackId) {
      stopArbainiya(confirmDialog.trackId);
    }
    setConfirmDialog(null);
  };

  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>(() => 
    notificationService.getPermissionStatus()
  );

  // New Alarm form state
  const [showAddAlarm, setShowAddAlarm] = useState(false);
  const [editingAlarmId, setEditingAlarmId] = useState<string | null>(null);
  const [alarmTitle, setAlarmTitle] = useState('');
  const [alarmTime, setAlarmTime] = useState('15:00');
  const [alarmCategory, setAlarmCategory] = useState<CustomAlarm['category']>('muraqaba');

  // Preview current date with the configured hijri offset
  const dateInfo = getFormattedDates(language, undefined, settings.hijriDayOffset || 0);

  const handleRequestPermission = async () => {
    const status = await notificationService.requestPermission();
    setPermissionStatus(status);
    if (status === 'granted') {
      notificationService.trigger(
        'تم تفعيل التنبيهات بنجاح',
        'ستصلك تنبيهات المراقبة والمشارطة والمحاسبة والأوراد في مواعيدها المباركة.',
        'presence',
        settings.soundEnabled,
        settings.hapticEnabled
      );
    }
  };

  const handleTestNotification = () => {
    notificationService.trigger(
      '🕊️ تنبيه تجريبي: وقفة حضور قلبي',
      '«وَهُوَ مَعَكُمْ أَيْنَ مَا كُنْتُمْ» — هذا نموذج لتنبيهات المراقبة والمحاسبة.',
      'presence',
      settings.soundEnabled,
      settings.hapticEnabled
    );
  };

  // Alarm Add/Edit
  const handleSaveAlarm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alarmTitle.trim()) return;

    if (editingAlarmId) {
      // Edit existing
      const updated = (settings.customAlarms || []).map(a => 
        a.id === editingAlarmId 
          ? { ...a, title: alarmTitle.trim(), time: alarmTime, category: alarmCategory } 
          : a
      );
      updateSettings({ customAlarms: updated });
      setEditingAlarmId(null);
    } else {
      // Add new
      const newAlarm: CustomAlarm = {
        id: 'alarm_' + Date.now(),
        title: alarmTitle.trim(),
        time: alarmTime,
        enabled: true,
        category: alarmCategory,
        soundEnabled: true,
      };
      const updated = [...(settings.customAlarms || []), newAlarm];
      updateSettings({ customAlarms: updated });
    }

    setAlarmTitle('');
    setShowAddAlarm(false);
    soundFx.playBell(528, 1.0);
  };

  const startEditAlarm = (alarm: CustomAlarm) => {
    setEditingAlarmId(alarm.id);
    setAlarmTitle(alarm.title);
    setAlarmTime(alarm.time);
    setAlarmCategory(alarm.category || 'muraqaba');
    setShowAddAlarm(true);
  };

  const toggleAlarm = (alarmId: string) => {
    const updated = (settings.customAlarms || []).map((a) => 
      a.id === alarmId ? { ...a, enabled: !a.enabled } : a
    );
    updateSettings({ customAlarms: updated });
  };

  const deleteAlarm = (alarmId: string) => {
    const updated = (settings.customAlarms || []).filter((a) => a.id !== alarmId);
    updateSettings({ customAlarms: updated });
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 space-y-6 pb-24" dir={direction}>
      {/* Header */}
      <div className="border-b border-white/[0.08] pb-6">
        <h2 className="font-cairo text-2xl sm:text-3xl font-extrabold text-white">
          {translate('settings.title')}
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-1 font-cairo">
          {translate('settings.subtitle')}
        </p>
      </div>

      {resetSuccess && (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs font-semibold text-emerald-300 flex items-center gap-2 font-cairo">
          <Check className="h-4 w-4" />
          <span>{language === 'ar' ? 'تمت إعادة ضبط مسارك الأربعيني بنجاح إلى اليوم الأول.' : 'Your 40-Day Journey has been reset.'}</span>
        </div>
      )}

      {/* 0. GOOGLE PROFILE & PERSISTENT CLOUD BACKUP */}
      <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-[#161B22] to-[#0D1117] p-6 space-y-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400">
              <UserIcon className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-cairo text-base font-bold text-white flex items-center gap-2">
                <span>{translate('settings.google_profile')}</span>
                {user && (
                  <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-0.5 text-[10px] text-emerald-300 font-bold">
                    <Cloud className="h-3 w-3" />
                    <span>مزامنة ومسخ تلقائي مفعّل</span>
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-300 font-cairo">
                {user ? user.email : translate('settings.google_not_logged')}
              </p>
            </div>
          </div>

          <div>
            {user ? (
              <button
                onClick={logout}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs font-bold text-rose-300 hover:bg-rose-500/20 transition-colors font-cairo"
              >
                <LogOut className="h-4 w-4" />
                <span>{translate('settings.google_logout')}</span>
              </button>
            ) : (
              <button
                onClick={loginWithGoogle}
                disabled={authLoading}
                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white text-black text-xs font-bold hover:bg-slate-100 transition-all font-cairo shadow-lg shadow-white/10"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>{translate('settings.google_login')}</span>
              </button>
            )}
          </div>
        </div>

        {/* BACKUP & SYNC CONTROLS */}
        <div className="space-y-4 pt-1">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="text-xs text-slate-300 font-cairo space-y-1">
              <p className="font-bold text-emerald-300 text-sm flex items-center gap-2">
                <Cloud className="h-4 w-4" />
                <span>النسخ الاحتياطي الشامل والمزامنة السحابية اليومية</span>
              </p>
              <p className="text-slate-400 text-xs">
                {lastBackupDate 
                  ? `آخر نسخة احتياطية تم حفظها: ${lastBackupDate}`
                  : 'يحفظ جميع بيانات الأربعينيات، أيام المحاسبة، الإحصائيات، الكشكول، والسبحة.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => performBackup(true)}
                disabled={backupStatus === 'backing_up'}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition-all shadow-md shadow-emerald-500/20 font-cairo disabled:opacity-50"
                title="حفظ نسخة احتياطية سحابياً ومحلياً"
              >
                {backupStatus === 'backing_up' ? (
                  <RefreshCw className="h-4 w-4 animate-spin text-slate-950" />
                ) : (
                  <Cloud className="h-4 w-4 text-slate-950" />
                )}
                <span>حفظ نسخة الآن</span>
              </button>

              <button
                type="button"
                onClick={() => restoreFromBackup()}
                disabled={backupStatus === 'backing_up'}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-bold transition-all font-cairo disabled:opacity-50"
                title="استعادة البيانات من السحابة أو اللقطة المحلية"
              >
                <Download className="h-4 w-4 text-amber-400" />
                <span>استعادة النسخة</span>
              </button>

              <button
                type="button"
                onClick={exportDataJSON}
                className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-white/[0.1] bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 text-xs font-semibold transition-all font-cairo"
                title="تحميل ملف نسخة احتياطية على جهازك بصيغة JSON"
              >
                <Download className="h-3.5 w-3.5 text-cyan-400" />
                <span>تصدير JSON</span>
              </button>

              <label className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-white/[0.1] bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 text-xs font-semibold transition-all font-cairo cursor-pointer">
                <Upload className="h-3.5 w-3.5 text-indigo-400" />
                <span>استيراد JSON</span>
                <input
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      importDataJSON(file);
                      e.target.value = '';
                    }
                  }}
                />
              </label>
            </div>
          </div>

          {backupStatus === 'success' && (
            <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs text-emerald-300 font-semibold font-cairo space-y-2 animate-in fade-in duration-300">
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                <span className="font-bold">تمت استعادة / حفظ كافة البيانات والإحصائيات بنجاح!</span>
              </div>
              {backupRestoredInfo && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  <div className="rounded-xl bg-black/30 p-2 border border-emerald-500/20">
                    <span className="text-[10px] text-slate-400 block">المسار النشط ({backupRestoredInfo.tracksCount} مسار):</span>
                    <span className="text-xs font-bold text-white truncate block">{backupRestoredInfo.activeTrackTitle}</span>
                  </div>
                  <div className="rounded-xl bg-black/30 p-2 border border-emerald-500/20">
                    <span className="text-[10px] text-slate-400 block">سجلات الأيام والمحاسبة:</span>
                    <span className="text-xs font-bold text-emerald-300 block">{backupRestoredInfo.logsCount} يوم مسجل</span>
                  </div>
                  <div className="rounded-xl bg-black/30 p-2 border border-emerald-500/20">
                    <span className="text-[10px] text-slate-400 block">الكشكول والسبحة:</span>
                    <span className="text-xs font-bold text-amber-300 block">{backupRestoredInfo.notesCount} خاطرة | {backupRestoredInfo.tasbihCount} تسبيحة</span>
                  </div>
                  <div className="rounded-xl bg-black/30 p-2 border border-emerald-500/20">
                    <span className="text-[10px] text-slate-400 block">المصدر والوقت:</span>
                    <span className="text-xs font-bold text-cyan-300 block">
                      {backupRestoredInfo.source === 'cloud' ? 'السحابة' : backupRestoredInfo.source === 'file' ? 'ملف JSON' : 'لقطة محلية'} ({backupRestoredInfo.restoredAt})
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {backupStatus === 'error' && backupErrorMessage && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300 font-semibold font-cairo flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
              <span>{backupErrorMessage}</span>
            </div>
          )}

          {/* Divider */}
          <div className="h-px bg-white/[0.06] my-2" />

          {/* Auto Backup Config */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center font-cairo">
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.02] border border-white/[0.05]">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Cloud className="h-4 w-4 text-emerald-400" />
                  <span>النسخ الاحتياطي التلقائي اليومي</span>
                </span>
                <p className="text-[10px] text-slate-400">حفظ نسخة تلقائية على السحابة دون تدخل منك</p>
              </div>
              <button
                type="button"
                onClick={() => updateSettings({ autoBackupEnabled: !settings.autoBackupEnabled })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all focus:outline-none px-1 ${
                  settings.autoBackupEnabled !== false ? 'bg-emerald-500 justify-end' : 'bg-slate-700 justify-start'
                }`}
              >
                <span className="inline-block h-4 w-4 rounded-full bg-slate-950 transition-all" />
              </button>
            </div>

            {settings.autoBackupEnabled !== false && (
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.02] border border-white/[0.05] animate-in fade-in duration-200">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-amber-400" />
                    <span>توقيت الحفظ التلقائي</span>
                  </span>
                  <p className="text-[10px] text-slate-400">التوقيت اليومي لرفع النسخة الاحتياطية</p>
                </div>
                <input
                  type="time"
                  value={settings.autoBackupTime || '03:00'}
                  onChange={(e) => updateSettings({ autoBackupTime: e.target.value })}
                  className="rounded-xl border border-white/[0.1] bg-[#161B22] p-2 text-xs font-bold text-white font-mono focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MULTI-TRACK ARBAINIYAT MANAGEMENT */}
      <div className="rounded-3xl border border-amber-500/30 bg-[#161B22] p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-cairo text-base font-bold text-white flex items-center gap-2">
                <span>المسارات الأربعينية النشطة (تزكية الصفات)</span>
                <span className="rounded-full bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 text-[10px] text-amber-300 font-bold">
                  {activePrograms.length} مسار
                </span>
              </h3>
              <p className="text-xs text-slate-400 font-cairo">
                يمكنك مجاهدة وتزكية أكثر من صفة أخلاقية بمسارات أربعينية متوازية في وقت واحد.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {activePrograms.map((prog) => {
            const isCurrent = prog.id === activeProgramId;
            return (
              <div
                key={prog.id}
                className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                  isCurrent 
                    ? 'border-emerald-500/50 bg-emerald-500/10' 
                    : 'border-white/10 bg-slate-900/50 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`h-3 w-3 rounded-full ${isCurrent ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50' : 'bg-slate-600'}`} />
                  <div>
                    <p className="text-sm font-bold text-white font-cairo flex items-center gap-2">
                      <span>{prog.title}</span>
                      {isCurrent && (
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                          المسار الحالي المعروض
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-400 font-cairo">
                      اليوم الحالي: <span className="text-amber-300 font-bold">اليوم {prog.currentDay} من ٤٠</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {!isCurrent && (
                    <button
                      onClick={() => switchActiveProgram(prog.id)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 transition-colors font-cairo"
                    >
                      عرض المسار
                    </button>
                  )}

                  <button
                    onClick={() => setConfirmDialog({
                      type: 'reset_track',
                      title: prog.title,
                      trackId: prog.id
                    })}
                    className="px-3 py-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-bold transition-colors font-cairo"
                    title="إعادة البدء من اليوم الأول"
                  >
                    بدء من اليوم ١
                  </button>

                  {activePrograms.length > 1 && (
                    <button
                      onClick={() => setConfirmDialog({
                        type: 'stop_track',
                        title: prog.title,
                        trackId: prog.id
                      })}
                      className="p-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 transition-colors"
                      title="إيقاف المسار"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 1. Theme Selection (Light / Dark) */}
      <div className="rounded-3xl border border-white/[0.08] bg-[#161B22] p-6 space-y-4 shadow-xl">
        <div className="flex items-center gap-3 border-b border-white/[0.06] pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
            {theme === 'dark' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </div>
          <div>
            <h3 className="font-cairo text-sm font-bold text-white">
              {translate('settings.theme')}
            </h3>
            <p className="text-xs text-slate-400 font-cairo">
              {translate('settings.theme_desc')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {/* Dark Theme Option */}
          <button
            onClick={() => setTheme('dark')}
            className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${
              theme === 'dark'
                ? 'border-emerald-500 bg-emerald-500/10 text-white shadow-lg shadow-emerald-950/20'
                : 'border-white/[0.08] bg-[#0D1117] text-slate-400 hover:border-white/[0.15] hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-slate-900 border border-white/[0.1] flex items-center justify-center text-slate-300">
                <Moon className="h-4 w-4" />
              </div>
              <div className="text-right">
                <span className="font-cairo font-bold text-sm block text-slate-100">
                  {translate('settings.theme_dark')}
                </span>
                <span className="text-[11px] text-slate-400 font-cairo">
                  {language === 'ar' ? 'مريح للعين وخلوات الليل' : 'Optimized for night solitude'}
                </span>
              </div>
            </div>
            {theme === 'dark' && <CheckCircle2 className="h-5 w-5 text-emerald-400" />}
          </button>

          {/* Light Theme Option */}
          <button
            onClick={() => setTheme('light')}
            className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${
              theme === 'light'
                ? 'border-emerald-500 bg-emerald-500/10 text-white shadow-lg shadow-emerald-950/20'
                : 'border-white/[0.08] bg-[#0D1117] text-slate-400 hover:border-white/[0.15] hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-slate-100 border border-slate-300 flex items-center justify-center text-slate-800">
                <Sun className="h-4 w-4" />
              </div>
              <div className="text-right">
                <span className="font-cairo font-bold text-sm block text-slate-100">
                  {translate('settings.theme_light')}
                </span>
                <span className="text-[11px] text-slate-400 font-cairo">
                  {language === 'ar' ? 'نهاري مشرق وواضح' : 'Bright and high contrast'}
                </span>
              </div>
            </div>
            {theme === 'light' && <CheckCircle2 className="h-5 w-5 text-emerald-400" />}
          </button>
        </div>
      </div>

      {/* 2. Language Selection */}
      <div className="rounded-3xl border border-white/[0.08] bg-[#161B22] p-6 space-y-4 shadow-xl">
        <div className="flex items-center gap-3 border-b border-white/[0.06] pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Globe className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-cairo text-sm font-bold text-white">
              {translate('settings.language')}
            </h3>
            <p className="text-xs text-slate-400 font-cairo">
              {language === 'ar' ? 'اختر لغة واجهة التطبيق والترجمات' : 'Select interface language'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
          {Object.entries(LANGUAGE_METADATA).map(([key, meta]) => {
            const isSelected = language === key;
            return (
              <button
                key={key}
                onClick={() => setLanguage(key as Language)}
                className={`p-3 rounded-2xl border flex items-center justify-between transition-all ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300 shadow-md shadow-emerald-950/20'
                    : 'border-white/[0.06] bg-[#0D1117] text-slate-300 hover:border-white/[0.12] hover:bg-white/[0.02]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">{meta.flag}</span>
                  <span className="font-cairo font-bold text-xs">
                    {meta.nativeName}
                  </span>
                </div>
                {isSelected && <Check className="h-4 w-4 text-emerald-400" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Hijri Date Controller (Moonsighting offset) */}
      <div className="rounded-3xl border border-white/[0.08] bg-[#161B22] p-6 space-y-4 shadow-xl">
        <div className="flex items-center gap-3 border-b border-white/[0.06] pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-cairo text-sm font-bold text-white">
              {language === 'ar' ? 'ضبط التقويم الهجري القمري' : 'Hijri Lunar Calendar Tuning'}
            </h3>
            <p className="text-xs text-slate-400 font-cairo">
              {language === 'ar' ? 'تعديل تاريخ اليوم بحسب ثبوت رؤية الهلال في بلدك' : 'Adjust Hijri date based on local moonsighting'}
            </p>
          </div>
        </div>

        {/* Live Date Preview */}
        <div className="p-4 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] text-indigo-300 font-cairo block uppercase tracking-wider">
              {language === 'ar' ? 'التاريخ الهجري المعروض حالياً:' : 'Current Hijri Date Preview:'}
            </span>
            <span className="font-amiri text-lg font-bold text-white">
              {dateInfo.hijriFormatted}
            </span>
          </div>
          <span className="text-xs text-slate-300 font-cairo">
            {dateInfo.gregorianFormatted}
          </span>
        </div>

        {/* Offset Numerical Buttons (-2 to +2) */}
        <div className="space-y-2 pt-1">
          <label className="text-xs text-slate-300 font-cairo block">
            {language === 'ar' ? 'إزاحة التاريخ باليوم (تقديم أو تأخير):' : 'Day Offset (Advance / Delay):'}
          </label>
          <div className="grid grid-cols-5 gap-2">
            {[-2, -1, 0, 1, 2].map((offset) => {
              const isSelected = (settings.hijriDayOffset || 0) === offset;
              const label = offset > 0 ? `+${offset}` : `${offset}`;
              return (
                <button
                  key={offset}
                  onClick={() => updateSettings({ hijriDayOffset: offset })}
                  className={`py-2.5 rounded-xl text-xs font-bold font-mono transition-all border ${
                    isSelected
                      ? 'bg-indigo-500 text-white border-indigo-400 shadow-md shadow-indigo-950/30 ring-2 ring-indigo-400/30'
                      : 'bg-[#0D1117] text-slate-300 border-white/[0.08] hover:border-white/[0.2]'
                  }`}
                >
                  {label} {language === 'ar' ? (offset === 0 ? 'افتراضي' : 'يوم') : (offset === 0 ? 'Def' : 'd')}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Core Spiritual Stations Alarms (محطات السلوك الروحي الأساسية) */}
      <div className="rounded-3xl border border-white/[0.08] bg-[#161B22] p-6 space-y-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/[0.06] pb-4 gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-cairo text-sm sm:text-base font-bold text-white">
                {language === 'ar' ? 'المنبهات الروحية ومحطات السلوك الأربعيني' : 'Spiritual Alarms & Milestones'}
              </h3>
              <p className="text-xs text-slate-400 font-cairo">
                {language === 'ar' ? 'منبهات المشارطة والمراقبة والمحاسبة وأدعية ليالي الأسبوع المباركة' : 'Scheduled alarms for Musharata, Muraqaba, Muhasaba and Duas'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            {permissionStatus !== 'granted' ? (
              <button
                onClick={handleRequestPermission}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold hover:bg-amber-500/30 transition-colors"
              >
                <Bell className="h-3.5 w-3.5" />
                <span>{language === 'ar' ? 'تفعيل إشعارات المتصفح' : 'Enable Notifications'}</span>
              </button>
            ) : (
              <button
                onClick={handleTestNotification}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] border border-white/[0.1] text-slate-300 text-xs font-bold hover:bg-white/[0.1] transition-colors"
              >
                <Play className="h-3.5 w-3.5 text-amber-400" />
                <span>{language === 'ar' ? 'تجربة رنين التنبيه' : 'Test Alarm'}</span>
              </button>
            )}

            <button
              onClick={async () => {
                const next = !settings.notificationsEnabled;
                updateSettings({ notificationsEnabled: next });
                if (next) {
                  if (permissionStatus !== 'granted') {
                    await handleRequestPermission();
                  } else {
                    notificationService.trigger(
                      language === 'ar' ? 'تم تفعيل التنبيهات' : 'Notifications Enabled',
                      language === 'ar' ? 'تم تفعيل المنبهات الروحية بنجاح.' : 'Spiritual notifications are active.',
                      'presence',
                      settings.soundEnabled,
                      settings.hapticEnabled
                    );
                  }
                }
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                settings.notificationsEnabled
                  ? 'bg-emerald-500 text-black shadow-md shadow-emerald-950/30'
                  : 'bg-white/[0.06] text-slate-400'
              }`}
            >
              {settings.notificationsEnabled ? 'التنبيهات مفعلة' : 'معطلة'}
            </button>
          </div>
        </div>

        {/* List of the Spiritual Stations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
          {/* 1. Musharata (Morning / Fajr) */}
          <div className="p-4 rounded-2xl border border-white/[0.06] bg-[#0D1117] space-y-3 hover:border-amber-500/30 transition-all">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                  <Sun className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-white">منبه المشارطة وفجر العهد</h4>
                  <span className="text-[10px] text-slate-400 block">تجديد العهد والشروط الروحية عند الصباح</span>
                </div>
              </div>

              <button
                onClick={() => updateSettings({ musharataEnabled: !settings.musharataEnabled })}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                  settings.musharataEnabled ? 'bg-amber-500 text-black' : 'bg-white/[0.06] text-slate-400'
                }`}
              >
                {settings.musharataEnabled ? 'مفعل' : 'موقف'}
              </button>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-white/[0.04]">
              <span className="text-[11px] text-slate-400">وقت التنبيه الصباحي:</span>
              <input
                type="time"
                value={settings.reminderMorning || '05:00'}
                onChange={(e) => updateSettings({ reminderMorning: e.target.value })}
                disabled={!settings.musharataEnabled}
                className="rounded-lg border border-white/[0.1] bg-[#161B22] px-2.5 py-1 text-xs text-white font-mono focus:border-amber-500 focus:outline-none disabled:opacity-40"
              />
            </div>
          </div>

          {/* 2. Muhasaba (Evening / Nightly Accounting) */}
          <div className="p-4 rounded-2xl border border-white/[0.06] bg-[#0D1117] space-y-3 hover:border-indigo-500/30 transition-all">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                  <Moon className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-white">منبه المحاسبة وخلوة المساء</h4>
                  <span className="text-[10px] text-slate-400 block">جرد صحيفة الأعمال وتدوين الكفارات</span>
                </div>
              </div>

              <button
                onClick={() => updateSettings({ muhasabaEnabled: !settings.muhasabaEnabled })}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                  settings.muhasabaEnabled ? 'bg-indigo-500 text-white' : 'bg-white/[0.06] text-slate-400'
                }`}
              >
                {settings.muhasabaEnabled ? 'مفعل' : 'موقف'}
              </button>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-white/[0.04]">
              <span className="text-[11px] text-slate-400">وقت التنبيه المسائي:</span>
              <input
                type="time"
                value={settings.reminderEvening || '20:30'}
                onChange={(e) => updateSettings({ reminderEvening: e.target.value })}
                disabled={!settings.muhasabaEnabled}
                className="rounded-lg border border-white/[0.1] bg-[#161B22] px-2.5 py-1 text-xs text-white font-mono focus:border-indigo-500 focus:outline-none disabled:opacity-40"
              />
            </div>
          </div>

          {/* 3. Muraqaba & Random Heart Presence (المراقبة النهارية) */}
          <div className="p-4 rounded-2xl border border-white/[0.06] bg-[#0D1117] space-y-3 hover:border-rose-500/30 transition-all">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
                  <Heart className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-white">وقفات المراقبة وحضور القلب</h4>
                  <span className="text-[10px] text-slate-400 block">تنبيهات يقظة عشوائية بين (09:00 و 21:00)</span>
                </div>
              </div>

              <button
                onClick={() => updateSettings({ randomPresenceEnabled: !settings.randomPresenceEnabled })}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                  settings.randomPresenceEnabled ? 'bg-rose-500 text-white' : 'bg-white/[0.06] text-slate-400'
                }`}
              >
                {settings.randomPresenceEnabled ? 'مفعل' : 'موقف'}
              </button>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-white/[0.04]">
              <span className="text-[11px] text-slate-400">عدد الوقفات اليومية:</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((freq) => (
                  <button
                    key={freq}
                    disabled={!settings.randomPresenceEnabled}
                    onClick={() => updateSettings({ randomPresenceFrequency: freq })}
                    className={`h-7 w-7 rounded-lg text-xs font-bold font-mono transition-all ${
                      settings.randomPresenceFrequency === freq
                        ? 'bg-rose-500 text-white shadow-sm'
                        : 'bg-[#161B22] text-slate-400 border border-white/[0.08] hover:text-white disabled:opacity-40'
                    }`}
                  >
                    {freq}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4. Dua Kumayl (Thursday Night / Laylat al-Jumua) */}
          <div className="p-4 rounded-2xl border border-white/[0.06] bg-[#0D1117] space-y-3 hover:border-emerald-500/30 transition-all">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-white">تنبيه دعاء كميل (ليلة الجمعة)</h4>
                  <span className="text-[10px] text-slate-400 block">تذكير أسبوعي كل مساء خميس للمناجاة</span>
                </div>
              </div>

              <button
                onClick={() => updateSettings({ duaKumaylEnabled: !settings.duaKumaylEnabled })}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                  settings.duaKumaylEnabled ? 'bg-emerald-500 text-black' : 'bg-white/[0.06] text-slate-400'
                }`}
              >
                {settings.duaKumaylEnabled ? 'مفعل' : 'موقف'}
              </button>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-white/[0.04]">
              <span className="text-[11px] text-slate-400">ساعة التنبيه (ليلة الجمعة):</span>
              <input
                type="time"
                value={settings.duaKumaylTime || '21:00'}
                onChange={(e) => updateSettings({ duaKumaylTime: e.target.value })}
                disabled={!settings.duaKumaylEnabled}
                className="rounded-lg border border-white/[0.1] bg-[#161B22] px-2.5 py-1 text-xs text-white font-mono focus:border-emerald-500 focus:outline-none disabled:opacity-40"
              />
            </div>
          </div>

          {/* 5. Dua Tawassul (Tuesday Night / Laylat al-Arba'a) */}
          <div className="p-4 rounded-2xl border border-white/[0.06] bg-[#0D1117] space-y-3 hover:border-sky-500/30 transition-all">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400">
                  <BookOpen className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-white">تنبيه دعاء التوسل (ليلة الأربعاء)</h4>
                  <span className="text-[10px] text-slate-400 block">تذكير أسبوعي كل مساء ثلاثاء بالاستشفاع</span>
                </div>
              </div>

              <button
                onClick={() => updateSettings({ duaTawassulEnabled: !settings.duaTawassulEnabled })}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                  settings.duaTawassulEnabled ? 'bg-sky-500 text-black' : 'bg-white/[0.06] text-slate-400'
                }`}
              >
                {settings.duaTawassulEnabled ? 'مفعل' : 'موقف'}
              </button>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-white/[0.04]">
              <span className="text-[11px] text-slate-400">ساعة التنبيه (ليلة الأربعاء):</span>
              <input
                type="time"
                value={settings.duaTawassulTime || '20:45'}
                onChange={(e) => updateSettings({ duaTawassulTime: e.target.value })}
                disabled={!settings.duaTawassulEnabled}
                className="rounded-lg border border-white/[0.1] bg-[#161B22] px-2.5 py-1 text-xs text-white font-mono focus:border-sky-500 focus:outline-none disabled:opacity-40"
              />
            </div>
          </div>

          {/* 6. Daily Quran Reading */}
          <div className="p-4 rounded-2xl border border-white/[0.06] bg-[#0D1117] space-y-3 hover:border-amber-500/30 transition-all">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                  <BookOpen className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-white">تنبيه الورد القرآني اليومي</h4>
                  <span className="text-[10px] text-slate-400 block">تذكير يومي بتلاوة وتدبر آيات الذكر الحكيم</span>
                </div>
              </div>

              <button
                onClick={() => updateSettings({ quranReminderEnabled: !settings.quranReminderEnabled })}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                  settings.quranReminderEnabled ? 'bg-amber-500 text-black' : 'bg-white/[0.06] text-slate-400'
                }`}
              >
                {settings.quranReminderEnabled ? 'مفعل' : 'موقف'}
              </button>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-white/[0.04]">
              <span className="text-[11px] text-slate-400">وقت التنبيه القرآني:</span>
              <input
                type="time"
                value={settings.quranReminderTime || '18:00'}
                onChange={(e) => updateSettings({ quranReminderTime: e.target.value })}
                disabled={!settings.quranReminderEnabled}
                className="rounded-lg border border-white/[0.1] bg-[#161B22] px-2.5 py-1 text-xs text-white font-mono focus:border-amber-500 focus:outline-none disabled:opacity-40"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 5. Custom Alarms & Reminders */}
      <div className="rounded-3xl border border-white/[0.08] bg-[#161B22] p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-cairo text-sm font-bold text-white">
                {language === 'ar' ? 'المنبهات الروحية المخصصة (ساعة محددة)' : 'Custom Spiritual Alarms'}
              </h3>
              <p className="text-xs text-slate-400 font-cairo">
                {language === 'ar' ? 'إضافة وتعديل منبهات لساعات محددة للذكر والمراقبة والنوافل' : 'Add, edit and manage custom alarms'}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setEditingAlarmId(null);
              setAlarmTitle('');
              setAlarmTime('15:00');
              setShowAddAlarm(!showAddAlarm);
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs font-bold text-amber-300 hover:bg-amber-500/25 transition-colors font-cairo"
          >
            <Plus className="h-4 w-4" />
            <span>{language === 'ar' ? 'إضافة منبه' : 'Add Alarm'}</span>
          </button>
        </div>

        {/* Add / Edit Alarm Form */}
        {showAddAlarm && (
          <form onSubmit={handleSaveAlarm} className="p-4 rounded-2xl border border-amber-500/30 bg-[#0D1117] space-y-3 font-cairo">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-400">
                {editingAlarmId ? 'تعديل المنبه الروحي' : 'إضافة منبه روحي جديد'}
              </span>
              <button
                type="button"
                onClick={() => setShowAddAlarm(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={alarmTitle}
                onChange={(e) => setAlarmTitle(e.target.value)}
                placeholder="عنوان المنبه (مثال: صلاة الليل، ورد الاستغفار)"
                className="w-full rounded-xl border border-white/[0.08] bg-[#161B22] p-2.5 text-xs text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
              />
              <input
                type="time"
                required
                value={alarmTime}
                onChange={(e) => setAlarmTime(e.target.value)}
                className="w-full rounded-xl border border-white/[0.08] bg-[#161B22] p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowAddAlarm(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-amber-500 text-black text-xs font-bold hover:bg-amber-400"
              >
                {editingAlarmId ? 'حفظ التعديل' : 'إضافة المنبه'}
              </button>
            </div>
          </form>
        )}

        {/* Alarms List */}
        <div className="space-y-2 pt-1">
          {(!settings.customAlarms || settings.customAlarms.length === 0) ? (
            <div className="text-center p-4 text-xs text-slate-500 font-cairo">
              لا توجد منبهات مخصصة مضافة حالياً.
            </div>
          ) : (
            settings.customAlarms.map((alarm) => (
              <div
                key={alarm.id}
                className="p-4 rounded-2xl border border-white/[0.06] bg-[#0D1117] flex items-center justify-between font-cairo hover:border-amber-500/20 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl border ${alarm.enabled ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 'bg-white/[0.04] border-white/[0.06] text-slate-500'}`}>
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="font-cairo font-bold text-xs text-white block">
                      {alarm.title}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      {alarm.time}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => startEditAlarm(alarm)}
                    className="p-1.5 text-slate-400 hover:text-amber-300 hover:bg-amber-500/10 rounded-xl transition-colors"
                    title="تعديل المنبه"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>

                  <button
                    onClick={() => toggleAlarm(alarm.id)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-colors ${
                      alarm.enabled ? 'bg-amber-500 text-black' : 'bg-white/[0.06] text-slate-400'
                    }`}
                  >
                    {alarm.enabled ? 'مفعل' : 'موقف'}
                  </button>

                  <button
                    onClick={() => deleteAlarm(alarm.id)}
                    className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
                    title="حذف المنبه"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 6. Sound & Haptics */}
      <div className="rounded-3xl border border-white/[0.08] bg-[#161B22] p-6 space-y-4 shadow-xl">
        <div className="flex items-center gap-3 border-b border-white/[0.06] pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Volume2 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-cairo text-sm font-bold text-white">
              {language === 'ar' ? 'التفاعل الصوتي واللمسي' : 'Audio & Haptic Feedback'}
            </h3>
            <p className="text-xs text-slate-400 font-cairo">
              {language === 'ar' ? 'الرنين الإيماني (528Hz) واهتزازات خرز المسبحة' : 'Harmonic chime and bead click vibrations'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl border border-white/[0.06] bg-[#0D1117] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-white/[0.04] text-slate-300">
                {settings.soundEnabled ? <Volume2 className="h-4 w-4 text-emerald-400" /> : <VolumeX className="h-4 w-4 text-slate-500" />}
              </div>
              <div>
                <span className="font-cairo font-bold text-xs text-white block">
                  {translate('settings.sound')}
                </span>
                <span className="text-[10px] text-slate-500 font-cairo">
                  رنين الخلوة عند كل تسبيحة وإتمام
                </span>
              </div>
            </div>
            <button
              onClick={() => {
                const next = !settings.soundEnabled;
                updateSettings({ soundEnabled: next });
                if (next) soundFx.playBell(528, 1.2);
              }}
              className={`px-3 py-1.5 rounded-xl font-cairo text-xs font-bold transition-colors ${
                settings.soundEnabled ? 'bg-emerald-500 text-black' : 'bg-white/[0.06] text-slate-400'
              }`}
            >
              {settings.soundEnabled ? 'مفعل' : 'معطل'}
            </button>
          </div>

          <div className="p-4 rounded-2xl border border-white/[0.06] bg-[#0D1117] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-white/[0.04] text-slate-300">
                <Vibrate className={`h-4 w-4 ${settings.hapticEnabled ? 'text-emerald-400' : 'text-slate-500'}`} />
              </div>
              <div>
                <span className="font-cairo font-bold text-xs text-white block">
                  {translate('settings.haptic')}
                </span>
                <span className="text-[10px] text-slate-500 font-cairo">
                  نبضات لمسية خفيفة عند النقر
                </span>
              </div>
            </div>
            <button
              onClick={() => {
                const next = !settings.hapticEnabled;
                updateSettings({ hapticEnabled: next });
                if (next) triggerHaptic('medium');
              }}
              className={`px-3 py-1.5 rounded-xl font-cairo text-xs font-bold transition-colors ${
                settings.hapticEnabled ? 'bg-emerald-500 text-black' : 'bg-white/[0.06] text-slate-400'
              }`}
            >
              {settings.hapticEnabled ? 'مفعل' : 'معطل'}
            </button>
          </div>
        </div>
      </div>

      {/* 7. About the App / حول التطبيق */}
      <div className="rounded-3xl border border-white/[0.08] bg-[#161B22] p-6 space-y-4 shadow-xl">
        <div className="flex items-center gap-3 border-b border-white/[0.06] pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-cairo text-sm font-bold text-white">
              {language === 'ar' ? 'حول التطبيق' : 'About the App'}
            </h3>
            <p className="text-xs text-slate-400 font-cairo">
              {language === 'ar' ? 'تطبيق إيماني لليقظة، المحاسبة، والمجاهدة الروحية' : 'Spiritual application for vigilance, accountability and inner growth'}
            </p>
          </div>
        </div>

        <div className="space-y-3 font-cairo">
          <div className="p-4 rounded-2xl border border-white/[0.06] bg-[#0D1117] space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="h-14 w-14 rounded-2xl overflow-hidden border-2 border-amber-500/40 shadow-lg shadow-amber-950/30 bg-[#0D1117] shrink-0">
                  <img 
                    src="/assets/aistudio/arbaeen_al_nofoos_icon_9cd76c42.jpeg" 
                    alt="أربعين النفوس" 
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white font-amiri">أربعين النفوس</h4>
                  <p className="text-xs text-amber-300 font-amiri font-bold">«لستَ أنتَ ما تظنّ أنّك أنت»</p>
                  <p className="text-[11px] text-emerald-400 font-amiri font-semibold">فَابْدَأْ بالسَّفَر</p>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/[0.05] text-slate-300 border border-white/[0.1] shrink-0">الإصدار 2.5</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed pt-2 border-t border-white/[0.04]">
              {language === 'ar'
                ? 'منصة روحية متكاملة لمتابعة الأربعينيات التزكية والمحاسبة واليقظة القلبية (المشارطة، المراقبة، المحاسبة، والمعاتبة)، مصممة لتهذيب النفس وتزكية القلوب.'
                : 'A comprehensive spiritual platform for tracking 40-day purification journeys, heart vigilance, and self-accounting.'}
            </p>
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-300 font-bold">
                NL
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">تطوير وبرمجة</span>
                <span className="font-bold text-emerald-300 text-sm">Novera Labs</span>
              </div>
            </div>
            <span className="text-[11px] text-slate-400">
              {language === 'ar' ? 'جميع الحقوق محفوظة © 2026' : 'All Rights Reserved © 2026'}
            </span>
          </div>
        </div>
      </div>

      {/* In-App Confirmation Modal for Settings actions */}
      {confirmDialog && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div 
            onClick={() => setConfirmDialog(null)}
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
                  {confirmDialog.type === 'stop_track'
                    ? (language === 'ar' ? 'تأكيد إيقاف المسار' : 'Confirm Stopping Track')
                    : (language === 'ar' ? 'تأكيد تصفير المسار والبدء من اليوم ١' : 'Confirm Track Reset to Day 1')}
                </h3>
                <p className="text-xs text-slate-400">
                  {confirmDialog.title}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-3.5 text-xs text-slate-200 leading-relaxed space-y-1.5">
              <div className="font-semibold text-rose-300">
                {language === 'ar' ? '⚠️ تنبيه الأمان:' : '⚠️ Security & Safety:'}
              </div>
              {confirmDialog.type === 'stop_track' ? (
                <p className="text-[11px] text-slate-300">
                  {language === 'ar'
                    ? 'سيتم حفظ هذا المسار في الأرشيف وإيقافه من قائمة المسارات النشطة.'
                    : 'This track will be moved to the archive and removed from active list.'}
                </p>
              ) : (
                <>
                  <p className="text-[11px] text-slate-300">
                    {language === 'ar'
                      ? '• سيتم تصفير تقدم الأيام ليبدأ من اليوم الأول (٠٪) وتصفير السبحة.'
                      : '• Progress will reset to Day 1 (0%) and Tasbih will reset.'}
                  </p>
                  <p className="text-[11px] text-emerald-300/90 font-medium">
                    {language === 'ar'
                      ? '✓ كافة ملاحظاتك في الكشكول وسجل كفاراتك السابقة تبقى محفوظة بأمان في الأرشيف.'
                      : '✓ All your Kashkul reflections and past remedies remain safely archived.'}
                  </p>
                </>
              )}
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2.5 rounded-xl border border-white/[0.1] bg-white/[0.05] text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/[0.1] transition-colors"
              >
                {translate('common.cancel')}
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold shadow-lg shadow-rose-950/40 transition-colors flex items-center justify-center gap-2"
              >
                <Check className="h-4 w-4" />
                <span>{language === 'ar' ? 'تأكيد العملية' : 'Confirm Action'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
