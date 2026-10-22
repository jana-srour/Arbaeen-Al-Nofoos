import { UserSettings, CustomAlarm } from '../types';
import { soundFx, triggerHaptic } from '../utils/audio';

export interface AppNotificationToast {
  id: string;
  title: string;
  message: string;
  category: 'musharata' | 'muraqaba' | 'muhasaba' | 'quran' | 'kumayl' | 'tawassul' | 'presence' | 'alarm';
  timestamp: number;
}

type ToastListener = (toast: AppNotificationToast) => void;

class NotificationManager {
  private listeners: Set<ToastListener> = new Set();
  private intervalId: number | null = null;
  private lastTriggeredTimes: Map<string, string> = new Map(); // key -> "YYYY-MM-DD-HH:MM"
  private randomPresenceSlots: string[] = []; // "HH:MM" for today
  private lastGeneratedDate: string = '';

  subscribe(listener: ToastListener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(toast: AppNotificationToast) {
    this.listeners.forEach((fn) => fn(toast));
  }

  async requestPermission(): Promise<NotificationPermission> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'denied';
    }
    try {
      return await Notification.requestPermission();
    } catch {
      return 'denied';
    }
  }

  getPermissionStatus(): NotificationPermission {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'denied';
    }
    return Notification.permission;
  }

  // Trigger notification (both browser push + in-app toast + chime)
  trigger(
    title: string,
    message: string,
    category: AppNotificationToast['category'],
    sound = true,
    haptic = true
  ) {
    const toast: AppNotificationToast = {
      id: Math.random().toString(36).substring(2, 9),
      title,
      message,
      category,
      timestamp: Date.now(),
    };

    // 1. Emit to in-app toast listeners
    this.emit(toast);

    // 2. Play Audio & Haptic
    if (sound) {
      soundFx.playBell(528, 2.0);
    }
    if (haptic) {
      triggerHaptic('success');
    }

    // 3. Native Browser Notification (if granted)
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        const notif = new Notification(title, {
          body: message,
          icon: '/favicon.ico',
          tag: `forty-${category}`,
        });
        notif.onclick = () => {
          try {
            window.focus();
            notif.close();
          } catch {}
        };
      } catch {
        // Fallback or sandboxed environment
        if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
          navigator.serviceWorker.ready.then((reg) => {
            reg.showNotification(title, {
              body: message,
              icon: '/favicon.ico',
              tag: `forty-${category}`,
            });
          }).catch(() => {});
        }
      }
    }
  }

  private generateDailyPresenceSlots(frequency: number) {
    const todayStr = new Date().toISOString().split('T')[0];
    if (this.lastGeneratedDate === todayStr && this.randomPresenceSlots.length > 0) {
      return;
    }
    this.lastGeneratedDate = todayStr;
    const count = Math.max(1, Math.min(6, frequency || 3));
    const slots: string[] = [];
    
    // Spread randomly across waking hours (09:00 to 21:00)
    for (let i = 0; i < count; i++) {
      const minHour = 9 + Math.floor((12 / count) * i);
      const maxHour = 9 + Math.floor((12 / count) * (i + 1)) - 1;
      const h = Math.min(21, Math.max(9, minHour + Math.floor(Math.random() * (maxHour - minHour + 1))));
      const m = Math.floor(Math.random() * 60);
      const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      slots.push(timeStr);
    }
    this.randomPresenceSlots = slots;
  }

  // Start background ticker
  start(getSettings: () => UserSettings) {
    if (this.intervalId) return;

    this.intervalId = window.setInterval(() => {
      const settings = getSettings();
      if (!settings.notificationsEnabled) return;

      const now = new Date();
      const todayStr = now.toISOString().split('T')[0];
      const currentHour = String(now.getHours()).padStart(2, '0');
      const currentMinute = String(now.getMinutes()).padStart(2, '0');
      const currentTimeStr = `${currentHour}:${currentMinute}`;
      const dayOfWeek = now.getDay(); // 0 = Sun, 1 = Mon, 2 = Tue, 3 = Wed, 4 = Thu, 5 = Fri, 6 = Sat

      this.generateDailyPresenceSlots(settings.randomPresenceFrequency || 3);

      const checkAndTrigger = (key: string, targetTime: string, callback: () => void) => {
        const fullKey = `${key}-${todayStr}-${targetTime}`;
        if (currentTimeStr === targetTime && !this.lastTriggeredTimes.has(fullKey)) {
          this.lastTriggeredTimes.set(fullKey, currentTimeStr);
          callback();
        }
      };

      // 1. Musharata (Fajr Dawn Covenant)
      if (settings.musharataEnabled && settings.reminderMorning) {
        checkAndTrigger('musharata', settings.reminderMorning, () => {
          this.trigger(
            '☀️ موعد المشارطة وفجر العهد',
            '«اللهم إني أجدد لك في صبيحة هذا اليوم عهداً وعقداً وبيعة». ابدأ يومك بشرط الصدق واليقظة.',
            'musharata',
            settings.soundEnabled,
            settings.hapticEnabled
          );
        });
      }

      // 2. Muhasaba (Dusk / Maghrib & Isha Nightly Accounting)
      if (settings.muhasabaEnabled && settings.reminderEvening) {
        checkAndTrigger('muhasaba', settings.reminderEvening, () => {
          this.trigger(
            '🌙 موعد المحاسبة وخلوة المساء',
            '«حاسبوا أنفسكم قبل أن تحاسبوا». افتح لوحة المحاسبة لتسجيل ثمار يومك وجبر العثرات.',
            'muhasaba',
            settings.soundEnabled,
            settings.hapticEnabled
          );
        });
      }

      // 3. Daily Quran Reading
      if (settings.quranReminderEnabled && settings.quranReminderTime) {
        checkAndTrigger('quran', settings.quranReminderTime, () => {
          this.trigger(
            '📖 تلاوة القرآن الكريم',
            'نور قلبك بتلاوة وردك اليومي من كتاب الله المجيد وتدبر آياته.',
            'quran',
            settings.soundEnabled,
            settings.hapticEnabled
          );
        });
      }

      // 4. Dua Kumayl (Thursday Night - Day 4)
      if (settings.duaKumaylEnabled && dayOfWeek === 4 && settings.duaKumaylTime) {
        checkAndTrigger('kumayl', settings.duaKumaylTime, () => {
          this.trigger(
            '✨ ليلة الجمعة المباركة • دعاء كميل',
            '«اللهم إني أسألك برحمتك التي وسعت كل شيء...» طوبى لمن استفتح ليلته بالمناجاة والاستغفار.',
            'kumayl',
            settings.soundEnabled,
            settings.hapticEnabled
          );
        });
      }

      // 5. Dua Tawassul (Tuesday Night - Day 2)
      if (settings.duaTawassulEnabled && dayOfWeek === 2 && settings.duaTawassulTime) {
        checkAndTrigger('tawassul', settings.duaTawassulTime, () => {
          this.trigger(
            '🌿 ليلة الأربعاء • دعاء التوسل',
            '«يا وجيهاً عند الله، اشفع لنا عند الله». استنزل البركات والشفاعة بأهل بيت النبوة.',
            'tawassul',
            settings.soundEnabled,
            settings.hapticEnabled
          );
        });
      }

      // 6. Random Heart Presence Check-ins (حضور القلب)
      if (settings.randomPresenceEnabled) {
        this.randomPresenceSlots.forEach((slot, index) => {
          checkAndTrigger(`presence-${index}`, slot, () => {
            this.trigger(
              '🕊️ وقفة حضور قلبي (مراقبة)',
              '«وَهُوَ مَعَكُمْ أَيْنَ مَا كُنْتُمْ» — تنفّس بعمق، وتذكر أنك في عين الله، واهدأ بذكر (لا إله إلا الله).',
              'presence',
              settings.soundEnabled,
              settings.hapticEnabled
            );
          });
        });
      }

      // 7. Custom Alarms
      if (settings.customAlarms && settings.customAlarms.length > 0) {
        settings.customAlarms.forEach((alarm) => {
          if (alarm.enabled && alarm.time) {
            checkAndTrigger(`alarm-${alarm.id}`, alarm.time, () => {
              this.trigger(
                `⏰ تنبيه روحي: ${alarm.title}`,
                'حان الموعد المحدد لذكرك ومراقبتك.',
                'alarm',
                alarm.soundEnabled !== false && settings.soundEnabled,
                settings.hapticEnabled
              );
            });
          }
        });
      }
    }, 15000); // check every 15s
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}

export const notificationService = new NotificationManager();
