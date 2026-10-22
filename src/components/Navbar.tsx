import React from 'react';
import { useApp } from '../context/AppContext';
import { getFormattedDates } from '../utils/hijri';
import { LANGUAGE_METADATA } from '../i18n/translations';
import { 
  Compass, 
  Moon, 
  Sun,
  BookOpen, 
  Grid, 
  CircleDot, 
  Settings as SettingsIcon, 
  Globe 
} from 'lucide-react';

interface NavbarProps {
  currentView: 'dashboard' | 'catalog' | 'analytics' | 'muraqaba' | 'settings';
  setCurrentView: (view: 'dashboard' | 'catalog' | 'analytics' | 'muraqaba' | 'settings') => void;
  onOpenLanguageModal: () => void;
  onOpenMuhasabaWizard: () => void;
  onOpenSettings: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  onOpenLanguageModal,
  onOpenMuhasabaWizard,
  onOpenSettings,
}) => {
  const { language, translate, direction, theme, toggleTheme, settings } = useApp();
  const dateInfo = getFormattedDates(language, undefined, settings.hijriDayOffset || 0);

  const navItems = [
    { id: 'dashboard', labelKey: 'nav.home', icon: Compass },
    { id: 'catalog', labelKey: 'nav.catalog', icon: BookOpen },
    { id: 'analytics', labelKey: 'nav.analytics', icon: Grid },
    { id: 'muraqaba', labelKey: 'nav.muraqaba', icon: CircleDot },
  ] as const;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#0D1117]/85 backdrop-blur-xl transition-all" dir={direction}>
      {/* Top Banner Ticker with Hijri Date and Sacred Aesthetic */}
      <div className="border-b border-white/[0.04] bg-[#161B22]/50 px-4 py-1.5 text-xs text-slate-400">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-amiri text-sm">{dateInfo.hijriFormatted}</span>
            </span>
            <span className="hidden text-slate-600 sm:inline">•</span>
            <span className="hidden text-slate-400 sm:inline font-mono text-xs">{dateInfo.gregorianFormatted}</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden font-amiri text-xs text-amber-300/90 md:inline">
              أربعين النفوس: «لستَ أنتَ ما تظنّ أنّك أنت — فَابْدَأْ بالسَّفَر»
            </span>

            {/* Settings button in the upper banner */}
            <button
              onClick={onOpenSettings}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold transition-all font-cairo ${
                currentView === 'settings'
                  ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                  : 'border-white/[0.08] bg-white/[0.04] text-slate-300 hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-300'
              }`}
              title={translate('settings.title')}
            >
              <SettingsIcon className="h-3.5 w-3.5 text-emerald-400" />
              <span>{translate('settings.title')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Nav Bar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand Logo */}
        <div 
          onClick={() => setCurrentView('dashboard')}
          className="flex cursor-pointer items-center gap-2.5 sm:gap-3 group select-none min-w-0"
        >
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl overflow-hidden border border-amber-500/40 shadow-[0_0_20px_rgba(245,158,11,0.25)] transition-transform group-hover:scale-105 bg-[#0D1117]">
            <img 
              src="/assets/aistudio/arbaeen_al_nofoos_icon_9cd76c42.jpeg" 
              alt="أربعين النفوس" 
              className="h-full w-full object-cover"
            />
            <div className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-[#0D1117] animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h1 className="font-cairo text-base sm:text-lg font-bold tracking-tight text-white group-hover:text-emerald-300 transition-colors whitespace-nowrap">
                {language === 'ar' ? 'الأربعينية' : translate('app.name')}
              </h1>
              <span className="hidden sm:inline-block rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-400 font-cairo whitespace-nowrap">
                {language === 'ar' ? 'أربعين النفوس' : 'Tazkiyah'}
              </span>
            </div>
            <p className="text-[10px] sm:text-xs text-slate-400 block font-cairo leading-tight mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis">
              {language === 'ar' ? 'مشارطة • مراقبة • محاسبة • معاتبة' : translate('app.motto')}
            </p>
          </div>
        </div>

        {/* Desktop Navigation Tabs */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#161B22]/80 border border-white/[0.08] p-1 rounded-2xl shadow-inner">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl transition-all font-cairo ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-md shadow-emerald-900/30 border border-emerald-400/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{translate(item.labelKey)}</span>
              </button>
            );
          })}
        </nav>

        {/* Actions (Night Muhasaba, Quick Theme Switcher, Settings) */}
        <div className="flex items-center gap-2">
          {/* Quick Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-[#161B22]/80 text-slate-300 hover:border-amber-500/40 hover:bg-amber-500/10 hover:text-amber-300 transition-all shadow-sm"
            title={theme === 'dark' ? 'التحويل إلى الوضع النهاري' : 'التحويل إلى الوضع الليلي'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-400" />}
          </button>

          {/* Night Muhasaba quick button */}
          <button
            onClick={onOpenMuhasabaWizard}
            className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-xs font-bold text-indigo-300 hover:bg-indigo-500/20 hover:border-indigo-400/50 transition-all shadow-sm font-cairo"
            title="جلسة المحاسبة الليلية"
          >
            <Moon className="h-4 w-4 text-indigo-400" />
            <span>{translate('pillar.muhasaba.title')}</span>
          </button>

          {/* Settings button */}
          <button
            onClick={onOpenSettings}
            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all ${
              currentView === 'settings'
                ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300'
                : 'border-white/[0.08] bg-[#161B22]/80 text-slate-400 hover:border-emerald-500/30 hover:bg-white/[0.04] hover:text-white'
            }`}
            title={translate('settings.title')}
          >
            <SettingsIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-white/[0.08] bg-[#0D1117]/95 backdrop-blur-xl px-2 py-2 safe-area-bottom">
        <div className="flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-xl transition-all ${
                  isActive
                    ? 'text-emerald-400 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className={`flex h-7 w-7 items-center justify-center rounded-lg transition-all ${
                  isActive ? 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-300' : ''
                }`}>
                  <Icon className="h-4 w-4" />
                </div>
                <span className="text-[10px] leading-tight line-clamp-1 font-cairo">{translate(item.labelKey)}</span>
              </button>
            );
          })}

          {/* Quick mobile muhasaba trigger */}
          <button
            onClick={onOpenMuhasabaWizard}
            className="flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-xl transition-all text-indigo-400"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/20 border border-indigo-500/30 text-indigo-300">
              <Moon className="h-4 w-4" />
            </div>
            <span className="text-[10px] leading-tight line-clamp-1 font-cairo">{translate('pillar.muhasaba.title')}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
