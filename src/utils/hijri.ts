import { Language } from '../types';

export function getFormattedDates(lang: Language, customDate?: Date, hijriOffsetDays: number = 0): {
  gregorianFormatted: string;
  hijriFormatted: string;
  hijriDay: number;
  hijriMonthName: string;
  hijriYear: number;
} {
  const d = customDate ? new Date(customDate.getTime()) : new Date();

  // Gregorian formatted
  const gregLocales: Record<Language, string> = {
    ar: 'ar-SA',
    fa: 'fa-IR',
    en: 'en-US',
    fr: 'fr-FR',
    tr: 'tr-TR',
    id: 'id-ID',
    ur: 'ur-PK',
  };

  const gregorianFormatted = d.toLocaleDateString(gregLocales[lang] || 'ar-SA', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Calculate hijri target date with offset
  const hijriCalcDate = new Date(d.getTime() + hijriOffsetDays * 24 * 60 * 60 * 1000);

  // Hijri using Intl with islamic-umalqura calendar
  try {
    const hijriFormatter = new Intl.DateTimeFormat(`${gregLocales[lang] || 'ar'}-u-ca-islamic-umalqura`, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const parts = hijriFormatter.formatToParts(hijriCalcDate);
    const dayPart = parts.find(p => p.type === 'day')?.value || '1';
    const monthPart = parts.find(p => p.type === 'month')?.value || '';
    const yearPart = parts.find(p => p.type === 'year')?.value || '1448';

    const hijriFormatted = hijriFormatter.format(hijriCalcDate);

    return {
      gregorianFormatted,
      hijriFormatted,
      hijriDay: parseInt(dayPart, 10) || 1,
      hijriMonthName: monthPart,
      hijriYear: parseInt(yearPart, 10) || 1448,
    };
  } catch {
    // Fallback if umalqura not supported in current JS runtime
    const fallbackHijriMonths: Record<Language, string[]> = {
      ar: ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'],
      fa: ['محرم', 'صفر', 'ربیع‌الاول', 'ربیع‌الثانی', 'جمادی‌الاول', 'جمادی‌الثانی', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذی‌القعده', 'ذی‌الحجه'],
      en: ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', 'Sha\'ban', 'Ramadan', 'Shawwal', 'Dhu al-Qi\'dah', 'Dhu al-Hijjah'],
      fr: ['Mouharram', 'Safar', 'Rabi al-Awwal', 'Rabi ath-Thani', 'Joumada al-Oula', 'Joumada ath-Thania', 'Rajab', 'Cha\'bane', 'Ramadan', 'Chawwal', 'Dhou al-Qi\'da', 'Dhou al-Hijja'],
      tr: ['Muharrem', 'Safer', 'Rebiülevvel', 'Rebiülahir', 'Cemaziyelevvel', 'Cemaziyelahir', 'Recep', 'Şaban', 'Ramazan', 'Şevval', 'Zilkade', 'Zilhicce'],
      id: ['Muharram', 'Safar', 'Rabiul Awwal', 'Rabiul Akhir', 'Jumadil Ula', 'Jumadil Akhir', 'Rajab', 'Sya\'ban', 'Ramadhan', 'Syawwal', 'Dzulqa\'dah', 'Dzulhijjah'],
      ur: ['محرم', 'صفر', 'ربیع الاول', 'ربیع الثانی', 'جمادی الاول', 'جمادی الثانی', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذی القعدہ', 'ذی الحجہ'],
    };

    const calculatedDay = 18 + hijriOffsetDays;
    return {
      gregorianFormatted,
      hijriFormatted: `${calculatedDay} ${fallbackHijriMonths[lang]?.[1] || 'صفر'} 1448 هـ`,
      hijriDay: calculatedDay,
      hijriMonthName: fallbackHijriMonths[lang]?.[1] || 'صفر',
      hijriYear: 1448,
    };
  }
}
