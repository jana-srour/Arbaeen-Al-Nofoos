import React, { useState, useEffect } from 'react';
import { AppNotificationToast, notificationService } from '../services/notificationService';
import { Bell, X, Sparkles, Moon, Sun, BookOpen, Clock, Heart } from 'lucide-react';

export const NotificationToastContainer: React.FC = () => {
  const [toasts, setToasts] = useState<AppNotificationToast[]>([]);

  useEffect(() => {
    const unsubscribe = notificationService.subscribe((newToast) => {
      setToasts((prev) => [newToast, ...prev.slice(0, 3)]);

      // Auto dismiss after 8 seconds
      setTimeout(() => {
        setToasts((current) => current.filter((t) => t.id !== newToast.id));
      }, 8000);
    });

    return () => unsubscribe();
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  if (toasts.length === 0) return null;

  const getCategoryIcon = (category: AppNotificationToast['category']) => {
    switch (category) {
      case 'musharata':
        return <Sun className="h-5 w-5 text-amber-400 shrink-0" />;
      case 'muhasaba':
        return <Moon className="h-5 w-5 text-indigo-400 shrink-0" />;
      case 'quran':
        return <BookOpen className="h-5 w-5 text-emerald-400 shrink-0" />;
      case 'presence':
        return <Heart className="h-5 w-5 text-rose-400 shrink-0 animate-pulse" />;
      case 'kumayl':
      case 'tawassul':
        return <Sparkles className="h-5 w-5 text-amber-300 shrink-0" />;
      case 'alarm':
      default:
        return <Clock className="h-5 w-5 text-emerald-400 shrink-0" />;
    }
  };

  return (
    <div className="fixed top-16 sm:top-20 inset-x-0 z-50 pointer-events-none flex flex-col items-center gap-2 px-4">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto w-full max-w-md rounded-2xl border border-emerald-500/40 bg-[#161B22]/95 backdrop-blur-xl p-4 shadow-2xl shadow-black/80 flex items-start gap-3 transition-all duration-300 animate-in fade-in slide-in-from-top-4"
        >
          <div className="rounded-xl bg-white/[0.05] p-2 border border-white/[0.08]">
            {getCategoryIcon(toast.category)}
          </div>

          <div className="flex-1 min-w-0">
            <h4 className="font-cairo text-sm font-bold text-white tracking-tight">
              {toast.title}
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed font-cairo mt-0.5">
              {toast.message}
            </p>
          </div>

          <button
            onClick={() => removeToast(toast.id)}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/[0.08] transition-colors"
            title="إغلاق التنبيه"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
