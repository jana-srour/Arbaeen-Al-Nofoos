import { DailyWisdom, DailyAyahIrfan, SpiritualSupplication } from '../types';

/**
 * حكمة اليوم من نهج البلاغة وتراث الأئمة الاثني عشر (عليهم السلام)
 * مصادر: نهج البلاغة، الكافي للكليني، بحار الأنوار للمجلسي، غرر الحكم، تحف العقول
 */
export const DAILY_WISDOM_COLLECTION: DailyWisdom[] = [
  {
    id: 1,
    arabicText: 'مَنْ حَاسَبَ نَفْسَهُ رَبِحَ، وَمَنْ غَفَلَ عَنْهَا خَسِرَ، وَمَنْ خَافَ أَمِنَ، وَمَنِ اعْتَبَرَ أَبْصَرَ، وَمَنْ أَبْصَرَ فَهِمَ، وَمَنْ فَهِمَ عَلِمَ.',
    imamNameArabic: 'أمير المؤمنين الإمام علي بن أبي طالب (عليه السلام)',
    sourceArabic: 'نهج البلاغة: قصار الحكم، الحكمة ٢٠٨',
    category: 'nahj_al_balagha',
    translations: {
      ar: {
        text: 'محاسبة النفس هي رأس مال الفلاح، والغفلة عنها تورث الخسران والعمى القلبي.',
        source: 'نهج البلاغة - الحكمة ٢٠٨',
        explanation: 'المحاسبة الدائمة ترتقي بالبصيرة حتى يصل العبد إلى عين اليقين وطمأنينة القلب.',
      },
      fa: {
        text: 'هر کس نفس خود را حسابرسی کند سود برده، و هر که از آن غافل شود زیان دیده است، و هر که [از خدا] بترسد در امان ماند، و هر که عبرت گیرد بینا شود.',
        source: 'نهج‌البلاغه: حکمت ۲۰۸',
        explanation: 'محاسبه نفس سرآغاز بیداری و صعود در مراتب عرفان و بندگی است.',
      },
      en: {
        text: 'Whoever calls himself to account gains profit, and whoever is heedless of it suffers loss. Whoever fears Allah attains security, and whoever takes heed gains insight.',
        source: 'Nahj al-Balagha: Saying 208 (Imam Ali peace be upon him)',
        explanation: 'Constant spiritual accounting transforms heedlessness into profound divine perception.',
      },
      ur: {
        text: 'جس نے اپنے نفس کا محاسبہ کیا وہ نفع میں رہا، اور جو اس سے غافل رہا اس نے نقصان اٹھایا، اور جس نے خوفِ خدا رکھا وہ امن پا گیا۔',
        source: 'نہج البلاغہ: حکمت ۲۰۸',
      },
      fr: {
        text: 'Quiconque examine son âme en tire profit, et quiconque la néglige est perdant.',
        source: 'Nahj al-Balagha: Maxime 208 (Imam Ali p)',
      },
      tr: {
        text: 'Kim nefsini hesaba çekerse kâr eder; kim ondan gafil olursa ziyana uğrar.',
        source: 'Nehcü\'l-Belâga: 208. Hikmet (Hz. Ali)',
      },
      id: {
        text: 'Barangsiapa menghisab dirinya maka ia beruntung, dan barangsiapa lalai darinya maka ia merugi.',
        source: 'Nahjul Balaghah: Hikmah 208 (Imam Ali as)',
      },
    },
  },
  {
    id: 2,
    arabicText: 'لَيْسَ مِنَّا مَنْ لَمْ يُحَاسِبْ نَفْسَهُ فِي كُلِّ يَوْمٍ؛ فَإِنْ عَمِلَ حَسَناً اسْتَزَادَ اللهَ، وَإِنْ عَمِلَ سَيِّئاً اسْتَغْفَرَ اللهَ مِنْهُ وَتَابَ إِلَيْهِ.',
    imamNameArabic: 'الإمام موسى بن جعفر الكاظم (عليه السلام)',
    sourceArabic: 'الكافي للشيخ الكليني: ج٢، ص٤٥٣، باب محاسبة النفس',
    category: 'kafi',
    translations: {
      ar: {
        text: 'المحاسبة اليومية شرط أصيل في الولاية والانتساب لمدرسة أهل البيت (ع).',
        source: 'الكافي للكليني: ج٢، باب محاسبة النفس',
        explanation: 'من عاش يومه دون تفتيش قلبه وعمله خرج عن منهج السالكين الصادقين.',
      },
      fa: {
        text: 'از ما نیست کسی که هر روز به حساب نفس خود نرسد؛ تا اگر کار نیکی انجام داده از خدا فزونی جوید و اگر گناهی مرتکب شده استغفار کرده و توبه نماید.',
        source: 'اصول کافی: جلد ۲، باب محاسبة النفس',
      },
      en: {
        text: 'He does not belong to us who does not take account of his soul every single day; if he has done good he asks Allah for increase, and if he did bad he seeks Allah\'s forgiveness and repents to Him.',
        source: 'Al-Kafi by al-Kulayni: Vol 2, p. 453 (Imam Musa al-Kazim peace be upon him)',
        explanation: 'Daily self-reckoning is the foundational discipline of the Ahl al-Bayt methodology.',
      },
      ur: {
        text: 'وہ ہم میں سے نہیں جو ہر روز اپنے نفس کا محاسبہ نہ کرے؛ اگر نیکی کی ہو تو مزید کی دعا کرے، اور اگر برائی ہوئی ہو تو استغفار اور توبہ کرے۔',
        source: 'اصول کافی: جلد ۲ (امام موسی کاظم علیہ السلام)',
      },
      fr: {
        text: 'N\'est pas des nôtres celui qui ne fait pas chaque jour l\'examen de son âme.',
        source: 'Al-Kafi de Cheikh al-Koulayni (Imam al-Kazim p)',
      },
      tr: {
        text: 'Her gün nefsini hesaba çekmeyen bizden değildir.',
        source: 'el-Kâfî: Cilt 2, s. 453 (İmam Musa Kâzım a.s.)',
      },
      id: {
        text: 'Bukan bagian dari kami orang yang tidak menghisab dirinya setiap hari.',
        source: 'Al-Kafi oleh Syaikh Al-Kulayni (Imam Musa Al-Kazhim as)',
      },
    },
  },
  {
    id: 3,
    arabicText: 'الْقَلْبُ حَرَمُ اللهِ، فَلَا تُسْكِنْ فِي حَرَمِ اللهِ غَيْرَ اللهِ.',
    imamNameArabic: 'الإمام جعفر بن محمد الصادق (عليه السلام)',
    sourceArabic: 'بحار الأنوار للعلامة المجلسي: ج٦٧، ص٢٥ / جامع الأخبار',
    category: 'bihar_al_anwar',
    translations: {
      ar: {
        text: 'القلب بيت التوحيد ومحل التجلي الإلهي، فلا تدع للأغيار وحب الدنيا موضعاً فيه.',
        source: 'بحار الأنوار: ج٦٧، ص٢٥',
        explanation: 'تخلية القلب من التعلقات الدنيوية هي شرط تحليته بالأنوار القدسية والمعرفة الحقيقية.',
      },
      fa: {
        text: 'دل، حرم و حریم خداست؛ پس در حرم خدا جز خدا را جای مده.',
        source: 'بحارالانوار: جلد ۶۷، صفحه ۲۵ (امام جعفر صادق علیه‌السلام)',
        explanation: 'تطهیر قلب از اغیار، کلید گشایش چشم دل به انوار حق است.',
      },
      en: {
        text: 'The heart is the sacred sanctuary of Allah, so do not settle anyone in Allah\'s sanctuary other than Allah.',
        source: 'Bihar al-Anwar: Vol 67, p. 25 (Imam Ja\'far al-Sadiq peace be upon him)',
        explanation: 'Purifying the inner heart from attachment to the transient world prepares it for divine manifestation.',
      },
      ur: {
        text: 'دل اللہ کا حرم ہے، پس اللہ کے حرم میں اللہ کے سوا کسی کو مت بساؤ۔',
        source: 'بحار الانوار: جلد ۶۷ (امام جعفر صادق علیہ السلام)',
      },
      fr: {
        text: 'Le cœur est le sanctuaire d\'Allah, n\'y loge donc rien d\'autre qu\'Allah.',
        source: 'Bihar al-Anwar: Vol 67 (Imam al-Sadiq p)',
      },
      tr: {
        text: 'Kalp Allah\'ın haremidir; Allah\'ın haremine O\'ndan başkasını sokmayın.',
        source: 'Bihârü\'l-Envâr: Cilt 67 (İmam Cafer-i Sâdık a.s.)',
      },
      id: {
        text: 'Hati adalah istana suci Allah, maka janganlah engkau tempatkan di dalam istana Allah selain Allah.',
        source: 'Biharul Anwar: Jilid 67 (Imam Ja\'far Ash-Shadiq as)',
      },
    },
  },
  {
    id: 4,
    arabicText: 'مَنْ أَصْلَحَ مَا بَيْنَهُ وَبَيْنَ اللهِ أَصْلَحَ اللهُ مَا بَيْنَهُ وَبَيْنَ النَّاسِ، وَمَنْ أَصْلَحَ أَمْرَ آخِرَتِهِ أَصْلَحَ اللهُ لَهُ أَمْرَ دُنْيَاهُ.',
    imamNameArabic: 'أمير المؤمنين الإمام علي بن أبي طالب (عليه السلام)',
    sourceArabic: 'نهج البلاغة: قصار الحكم، الحكمة ٨٩',
    category: 'nahj_al_balagha',
    translations: {
      ar: {
        text: 'إخلاص السريرة مع الله كفيل بإصلاح الظاهر وتيسير شؤون العباد والبلاد.',
        source: 'نهج البلاغة: الحكمة ٨٩',
      },
      fa: {
        text: 'هر کس رابطه خود را با خدا اصلاح کند، خداوند رابطه او را با مردم اصلاح می‌نماید، و هر که کار آخرتش را سامان دهد، خدا کار دنیایش را سامان می‌بخشد.',
        source: 'نهج‌البلاغه: حکمت ۸۹',
      },
      en: {
        text: 'Whoever rectifies what is between himself and Allah, Allah rectifies what is between him and the people. And whoever sets right the affairs of his Hereafter, Allah sets right for him the affairs of his world.',
        source: 'Nahj al-Balagha: Saying 89 (Imam Ali peace be upon him)',
      },
      ur: {
        text: 'جس نے اپنے اور اللہ کے درمیان معاملات کو درست کر لیا، اللہ اس کے اور لوگوں کے درمیان معاملات کو سنوار دیتا ہے۔',
        source: 'نہج البلاغہ: حکمت ۸۹',
      },
      fr: {
        text: 'Quiconque réconcilie sa relation avec Allah, Allah arrangera ses relations avec les gens.',
        source: 'Nahj al-Balagha: Maxime 89 (Imam Ali p)',
      },
      tr: {
        text: 'Kim kendisiyle Allah arasını düzeltirse, Allah da onunla insanlar arasını düzeltir.',
        source: 'Nehcü\'l-Belâga: 89. Hikmet (Hz. Ali)',
      },
      id: {
        text: 'Barangsiapa memperbaiki hubungannya dengan Allah, maka Allah akan memperbaiki hubungannya dengan sesama manusia.',
        source: 'Nahjul Balaghah: Hikmah 89 (Imam Ali as)',
      },
    },
  },
  {
    id: 5,
    arabicText: 'مَا أَعْلَصَ عَبْدٌ للهِ عَزَّ وَجَلَّ أَرْبَعِينَ صَبَاحاً إِلَّا جَرَتْ يَنَابِيعُ الْحِكْمَةِ مِنْ قَلْبِهِ عَلَى لِسَانِهِ.',
    imamNameArabic: 'رسول الله (صلى الله عليه وآله) وعن الإمام الباقر (عليه السلام)',
    sourceArabic: 'الكافي للكليني: ج٢، ص١٦، باب الإخلاص / عيون أخبار الرضا: ج٢، ص٦٩',
    category: 'kafi',
    translations: {
      ar: {
        text: 'الأصل القرآني والروائي لمسار الأربعينية: أربعون صباحاً من الإخلاص التام تفجر ينابيع المعرفة الإلهية.',
        source: 'الكافي للكليني: ج٢، باب الإخلاص',
        explanation: 'السر في الأربعين يوماً هو تجذر الملكات الفاضلة واقتلاع رذائل النفس بالرياضة الشرعية.',
      },
      fa: {
        text: 'هیچ بنده‌ای چهل بامداد خود را خالصانه وقف خداوند نکرد، مگر اینکه چشمه‌های حکمت از دلش بر زبانش جاری گشت.',
        source: 'اصول کافی: جلد ۲، باب الاخلاص',
      },
      en: {
        text: 'No servant purifies his intention sincerely for Allah for forty mornings except that the springs of wisdom gush forth from his heart onto his tongue.',
        source: 'Al-Kafi by al-Kulayni: Vol 2, Chapter on Sincerity',
        explanation: 'The forty-day spiritual discipline establishes virtues firmly into the spiritual heart.',
      },
      ur: {
        text: 'کسی بندے نے چالیس صبحیں خلوص نیت کے ساتھ اللہ کے لیے مخصوص نہیں کیں مگر یہ کہ حکمت کے چشمے اس کے دل سے اس کی زبان پر جاری ہو گئے۔',
        source: 'اصول کافی: جلد ۲',
      },
      fr: {
        text: 'Nul serviteur ne se consacre sincèrement à Allah pendant quarante matins sans que les sources de la sagesse ne jaillissent de son cœur sur sa langue.',
        source: 'Al-Kafi (Kulayni)',
      },
      tr: {
        text: 'Hiçbir kul kırk sabahını ihlasla Allah\'a adamaz ki, hikmet pınarları kalbinden diline akmasın.',
        source: 'el-Kâfî: Cilt 2 (İhlas Babı)',
      },
      id: {
        text: 'Tidaklah seorang hamba mengikhlaskan dirinya kepada Allah selama empat puluh pagi melainkan memancarlah mata air hikmah dari hatinya ke lisannya.',
        source: 'Al-Kafi oleh Syaikh Al-Kulayni',
      },
    },
  },
  {
    id: 6,
    arabicText: 'أَفْضَلُ الْجِهَادِ مَنْ جَاهَدَ نَفْسَهُ الَّتِي بَيْنَ جَنْبَيْهِ.',
    imamNameArabic: 'أمير المؤمنين الإمام علي بن أبي طالب (عليه السلام)',
    sourceArabic: 'بحار الأنوار: ج٦٧، ص٦٤ / غرر الحكم ودرر الكلم',
    category: 'bihar_al_anwar',
    translations: {
      ar: {
        text: 'الجهاد الأكبر هو تطهير الباطن من الأنانية والهوى وكبح شهوات النفس الأمارة بالسوء.',
        source: 'بحار الأنوار: ج٦٧، ص٦٤',
      },
      fa: {
        text: 'برترین جهاد، جهاد کسی است که با نفس سرکش خویش در درون خود پیکار کند.',
        source: 'غررالحکم و بحارالانوار',
      },
      en: {
        text: 'The supreme jihad is the struggle of a person against his own ego and lower desires.',
        source: 'Bihar al-Anwar: Vol 67, p. 64 (Imam Ali peace be upon him)',
      },
      ur: {
        text: 'افضل ترین جہاد یہ ہے کہ انسان اپنے اس نفس کے خلاف جہاد کرے جو اس کے دونوں پہلوؤں کے درمیان ہے۔',
        source: 'بحار الانوار: جلد ۶۷',
      },
      fr: {
        text: 'Le plus grand des combats est celui que l\'homme mène contre sa propre âme charnelle.',
        source: 'Bihar al-Anwar (Imam Ali p)',
      },
      tr: {
        text: 'Cihadın en üstünü, kişinin kendi nefsine karşı verdiği mücadeledir.',
        source: 'Bihârü\'l-Envâr (Hz. Ali)',
      },
      id: {
        text: 'Jihad yang paling utama adalah jihad seseorang melawan hawa nafsunya sendiri.',
        source: 'Biharul Anwar (Imam Ali as)',
      },
    },
  },
  {
    id: 7,
    arabicText: 'إِيَّاكَ وَمُصَادَقَةَ الْأَحْمَقِ؛ فَإِنَّهُ يُرِيدُ أَنْ يَنْفَعَكَ فَيَضُرُّكَ، وَإِيَّاكَ وَمُصَادَقَةَ الْكَذَّابِ؛ فَإِنَّهُ كَالسَّرَابِ يُقَرِّبُ عَلَيْكَ الْبَعِيدَ وَيُبَعِّدُ عَنْكَ الْقَرِيبَ.',
    imamNameArabic: 'الإمام محمد بن علي الباقر (عليه السلام)',
    sourceArabic: 'الكافي للكليني: ج٢، ص٣٧٦، باب من تكره مجالسته',
    category: 'kafi',
    translations: {
      ar: {
        text: 'حفظ الصحبة واختيار الخلان جزء لا يتجزأ من صيانة القلب ومراقبة السلوك.',
        source: 'الكافي للكليني: ج٢، باب من تكره مجالسته',
      },
      fa: {
        text: 'از دوستی با نادان بپرهیز که می‌خواهد به تو سود رساند اما زیان می‌زند، و از دوستی با دروغگو دوری گزین که چون سراب دور را نزدیک و نزدیک را دور می‌نماید.',
        source: 'اصول کافی: جلد ۲ (امام محمد باقر علیه‌السلام)',
      },
      en: {
        text: 'Beware of befriending the foolish, for he desires to benefit you but causes you harm; and beware of befriending the liar, for he is like a mirage, bringing far things near and pushing near things far.',
        source: 'Al-Kafi by al-Kulayni: Vol 2, p. 376 (Imam Muhammad al-Baqir as)',
      },
      ur: {
        text: 'احمق کی دوستی سے بچو، وہ تمہیں فائدہ پہنچانا چاہے گا مگر نقصان پہنچا بیٹھے گا، اور جھوٹے کی صحبت سے دور رہو۔',
        source: 'اصول کافی (امام محمد باقر علیہ السلام)',
      },
      fr: {
        text: 'Garde-toi de l\'amitié de l\'insensé et du menteur pour préserver la paix de ton esprit.',
        source: 'Al-Kafi (Imam al-Baqir p)',
      },
      tr: {
        text: 'Ahmakla ve yalancıyla dostluk kurmaktan sakın; zira dostların kalbin aynasıdır.',
        source: 'el-Kâfî (İmam Muhammed Bâkır a.s.)',
      },
      id: {
        text: 'Jauhilah berteman dengan orang yang bodoh dan pendusta untuk menjaga kesucian hati.',
        source: 'Al-Kafi (Imam Muhammad Al-Baqir as)',
      },
    },
  },
];

/**
 * آية اليوم ونفحات عرفانية مستلهمة من كبار أساطين العرفان والحكمة المتعالية:
 * - صدر المتألهين ملا صدرا الشيرازي (الحكمة المتعالية وتفسير القرآن)
 * - العلامة السيد محمد حسين الطباطبائي (الميزان في تفسير القرآن ورسالة الولاية)
 * - العارف السيد علي القاضي الطباطبائي (منهاج السلوك ومجاهدة النفس)
 * - الإمام الخميني (شرح الأربعين حديثاً وسر الصلاة)
 * - المولى محسن الفيض الكاشاني (المحجة البيضاء وعين اليقين)
 */
export const DAILY_AYAH_IRFAN_COLLECTION: DailyAyahIrfan[] = [
  {
    id: 1,
    ayahArabic: 'وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا ۚ وَإِنَّ اللَّهَ لَمَعَ الْمُحْسِنِينَ',
    surahArabic: 'سورة العنكبوت: الآية ٦٩',
    irfaniReflectionArabic: 'المجاهدة التزكوية هي شرط الكشف ورفع الحجب الظلمانية عن الروح؛ فبقدر ما يتخلى السالك عن إنيته ورعونته، يتجلى له الحق بنور الهداية الخاصة والولاية الإلهية.',
    irfaniScholarArabic: 'العلامة السيد محمد حسين الطباطبائي (تفسير الميزان)',
    translations: {
      ar: {
        ayahText: 'وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا ۚ وَإِنَّ اللَّهَ لَمَعَ الْمُحْسِنِينَ',
        surah: 'سورة العنكبوت: ٦٩',
        irfaniReflection: 'المجاهدة في الله ليست مجرد عمل بدني، بل هي خروج العبد من ظلمة حب النفس إلى فضاء شهود الحق، وحينها تفيض عليه السبل الربانية.',
        scholar: 'العلامة الطباطبائي (الميزان في تفسير القرآن)',
      },
      fa: {
        ayahText: 'وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا ۚ وَإِنَّ اللَّهَ لَمَعَ الْمُحْسِنِينَ',
        surah: 'سوره عنکبوت: آیه ۶۹',
        irfaniReflection: 'مجاهده فی‌الله شرط زدودن حجاب‌های ظلمانی از رخسار جان است؛ هر اندازه سالک از خودبینی رها شود، انوار هدایت خاصه بر قلبش می‌تابد.',
        scholar: 'علامه سید محمدحسین طباطبایی (تفسیر المیزان)',
      },
      en: {
        ayahText: 'And those who strive for Us - We will surely guide them to Our ways. And indeed, Allah is with the doers of good.',
        surah: 'Surah Al-Ankabut (29:69)',
        irfaniReflection: 'Spiritual struggle (Mujahadah) is the essential key to lifting the veils of ego. In proportion as the seeker dissolves self-centeredness, the Divine manifests the pathways of direct spiritual insight.',
        scholar: 'Allamah Sayyid Muhammad Husayn al-Tabataba\'i (Tafsir al-Mizan)',
      },
      ur: {
        ayahText: 'اور جن لوگوں نے ہمارے راستے میں جہاد اور مجاہدہ کیا، ہم ضرور انہیں اپنے راستوں کی ہدایت کریں گے۔',
        surah: 'سورۃ العنکبوت: ۶۹',
        irfaniReflection: 'نفس کی اصلاح اور مجاہدہ ہی وہ چراغ ہے جس سے باطن کے حجابات اٹھتے ہیں اور ربانی معرفت کے راستے کھلتے ہیں۔',
        scholar: 'علامہ طباطبائی (تفسیر المیزان)',
      },
      fr: {
        ayahText: 'Et quant à ceux qui luttent en Notre cause, Nous les guiderons assurément sur Nos sentiers.',
        surah: 'Sourate Al-Ankabut (29:69)',
        irfaniReflection: 'L\'effort spirituel intérieur dissipe les voiles de l\'ego pour laisser transparaître la lumière divine.',
        scholar: 'Allamah Tabataba\'i (Tafsir al-Mizan)',
      },
      tr: {
        ayahText: 'Bizim uğrumuzda mücahede edenleri, elbette yollarımıza eriştiririz.',
        surah: 'Ankebût Suresi: 69',
        irfaniReflection: 'Nefis tezkiyesi ve manevi mücahede, kalpteki karanlık perdelerin kalkmasının ve hakikat yollarının açılmasının sırrıdır.',
        scholar: 'Allame Tabatabaî (Tefsiru\'l-Mizan)',
      },
      id: {
        ayahText: 'Dan orang-orang yang berjihad untuk (mencari keridhaan) Kami, benar-benar akan Kami tunjukkan kepada mereka jalan-jalan Kami.',
        surah: 'Surah Al-Ankabut: 69',
        irfaniReflection: 'Mujahadah batiniah adalah kunci tersingkapnya hijab-hijab ego, mengalirkan pancaran petunjuk ilahi ke dalam sanubari.',
        scholar: 'Allamah Thabathaba\'i (Tafsir Al-Mizan)',
      },
    },
  },
  {
    id: 2,
    ayahArabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا عَلَيْكُمْ أَنفُسَكُمْ ۖ لَا يَضُرُّكُم مَّن ضَلَّ إِذَا اهْتَدَيْتُمْ',
    surahArabic: 'سورة المائدة: الآية ١٠٥',
    irfaniReflectionArabic: 'قوله "عليكم أنفسكم" دعوة للرجوع إلى باطن الذات وتجريد النفس من علائق الكثرة؛ فإن معرفة النفس هي المرآة الكبرى لمعرفة الرب تعالى.',
    irfaniScholarArabic: 'صدر المتألهين ملا صدرا الشيرازي (مفاتيح الغيب وتفسير القرآن الكريم)',
    translations: {
      ar: {
        ayahText: 'يَا أَيُّهَا الَّذِينَ آمَنُوا عَلَيْكُمْ أَنفُسَكُمْ ۖ لَا يَضُرُّكُم مَّن ضَلَّ إِذَا اهْتَدَيْتُمْ',
        surah: 'سورة المائدة: ١٠٥',
        irfaniReflection: 'الاشتغال بعيوب النفس وتزكيتها مقدم على كل التفات إلى الخلق، فمن عرف نفسه وتدرج في مراتب كمالها أشرقت عليه حقائق الملكوت.',
        scholar: 'صدر المتألهين الشيرازي (مفاتيح الغيب)',
      },
      fa: {
        ayahText: 'يَا أَيُّهَا الَّذِينَ آمَنُوا عَلَيْكُمْ أَنفُسَكُمْ',
        surah: 'سوره مائده: ۱۰۵',
        irfaniReflection: '«بر شما باد به مراقبت از جان‌هایتان»؛ بازگشت به باطن و معرفت نفس، شاهراه شناخت حق و رهایی از پراکندگی‌های عالم کثرت است.',
        scholar: 'صدرالمتألهین ملاصدرا شیرازی (مفاتیح الغیب)',
      },
      en: {
        ayahText: 'O you who have believed, upon you is [responsibility for] your own souls.',
        surah: 'Surah Al-Ma\'idah (5:105)',
        irfaniReflection: '"Upon you are your souls" is a sacred calling to retreat inward, withdrawing the heart from outward distractions. Knowing and purifying the inward self is the supreme mirror for knowing the Divine Creator.',
        scholar: 'Mulla Sadra Shirazi (Mafatih al-Ghayb)',
      },
      ur: {
        ayahText: 'اے ایمان والو! تم پر اپنے نفس کی اصلاح لازم ہے۔',
        surah: 'سورۃ المائدہ: ۱۰۵',
        irfaniReflection: 'اپنے باطن کی طرف پلٹنا اور نفس کو غیرِ خدا کے تعلق سے پاک کرنا ہی معرفتِ الہی کا سب سے بڑا آئینہ ہے۔',
        scholar: 'ملا صدرا شیرازی (مفاتیح الغیب)',
      },
      fr: {
        ayahText: 'Ô les croyants ! Veillez sur vous-mêmes.',
        surah: 'Sourate Al-Ma\'idah (5:105)',
        irfaniReflection: 'Se tourner vers l\'intériorité et purifier l\'âme de ses illusions est le miroir sublime de la connaissance d\'Allah.',
        scholar: 'Mulla Sadra Shirazi (Mafatih al-Ghayb)',
      },
      tr: {
        ayahText: 'Ey iman edenler! Siz kendinize bakın.',
        surah: 'Mâide Suresi: 105',
        irfaniReflection: 'Kendi derununa dönüp nefsi arındırmak, Hakk\'ın marifetine açılan en yüce tefekkür aynasıdır.',
        scholar: 'Molla Sadra Şîrâzî (Mefâtîhu\'l-Gayb)',
      },
      id: {
        ayahText: 'Wahai orang-orang yang beriman! Jagalah dirimu.',
        surah: 'Surah Al-Ma\'idah: 105',
        irfaniReflection: 'Menyelami kedalaman jiwa dan menyucikannya adalah cermin teragung untuk mengenal hakikat ketuhanan.',
        scholar: 'Mulla Sadra Syirazi (Mafatih Al-Ghaib)',
      },
    },
  },
  {
    id: 3,
    ayahArabic: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    surahArabic: 'سورة الرعد: الآية ٢٨',
    irfaniReflectionArabic: 'الذكر الحقيقي ليس حركة لسان خالية من المعنى، بل هو حضور القلب بالكامل في محضر الحق واستشعار عظمته حتى يغيب العبد عن كل ما سواه فيسكن روعه وتستقر سكينته.',
    irfaniScholarArabic: 'الإمام روح الله الموسوي الخميني (الأربعون حديثاً)',
    translations: {
      ar: {
        ayahText: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
        surah: 'سورة الرعد: ٢٨',
        irfaniReflection: 'الذكر القلبي المستمر يحول الوجود الإنساني من التشتت والاضطراب إلى الثبات في ساحة القدس الإلهي.',
        scholar: 'الإمام الخميني (الأربعون حديثاً)',
      },
      fa: {
        ayahText: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
        surah: 'سوره رعد: ۲۸',
        irfaniReflection: 'ذکر حقیقی، حضور تمام‌عیار قلب در محضر پروردگار است؛ آن‌گاه که دل از غیر حق فارغ شود، آرامش ازلی و سکینه رحمانی در آن جای می‌گیرد.',
        scholar: 'امام خمینی (شرح چهل حدیث)',
      },
      en: {
        ayahText: 'Unquestionably, by the remembrance of Allah hearts find rest.',
        surah: 'Surah Ar-Ra\'d (13:28)',
        irfaniReflection: 'True Dhikr is not mere verbal repetition, but the heart\'s total presence before the Divine Reality, freeing the soul from earthly anxieties into unbroken serenity.',
        scholar: 'Imam Ruhollah Khomeini (Forty Hadith)',
      },
      ur: {
        ayahText: 'خبردار! اللہ کے ذکر ہی سے دلوں کو اطمینان حاصل ہوتا ہے۔',
        surah: 'سورۃ الرعد: ۲۸',
        irfaniReflection: 'حقیقی ذکر یہ ہے کہ دل بارگاہِ حق میں حاضر ہو اور ماسوا سے کٹ کر کامل سکون و طمأنینت پائے۔',
        scholar: 'امام خمینی (شرح چالیس احادیث)',
      },
      fr: {
        ayahText: 'N\'est-ce point par l\'évocation d\'Allah que se tranquillisent les cœurs ?',
        surah: 'Sourate Ar-Ra\'d (13:28)',
        irfaniReflection: 'Le souvenir d\'Allah installe le cœur dans une présence absolue qui dissipe toute angoisse.',
        scholar: 'Imam Khomeini (Quarante Hadiths)',
      },
      tr: {
        ayahText: 'Bilesiniz ki, kalpler ancak Allah\'ı anmakla huzur bulur.',
        surah: 'Ra\'d Suresi: 28',
        irfaniReflection: 'Hakiki zikir, kalbin bütün mevcudiyetiyle Hakk\'ın huzurunda bulunması ve O\'ndan gayrı her şeyden sıyrılarak mutmain olmasıdır.',
        scholar: 'İmam Humeynî (Kırk Hadis Şerhi)',
      },
      id: {
        ayahText: 'Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram.',
        surah: 'Surah Ar-Ra\'d: 28',
        irfaniReflection: 'Dzikir yang sejati adalah hadirnya segenap hati di hadapan Allah, membebaskan jiwa dari kegelisahan duniawi menuju ketenangan abadi.',
        scholar: 'Imam Khomeini (Syarah Empat Puluh Hadits)',
      },
    },
  },
  {
    id: 4,
    ayahArabic: 'وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ ۚ وَاللَّهُ بِمَا تَعْمَلُونَ بَصِيرٌ',
    surahArabic: 'سورة الحديد: الآية ٤',
    irfaniReflectionArabic: 'هذه الآية هي قطب رحى "المراقبة"؛ فاستحضار المعية الإلهية القيومية المحيطة بكل ذرة يورث الحياء والخشوع الدائم في السر والعلن.',
    irfaniScholarArabic: 'العارف السيد علي القاضي الطباطبائي (وصاياه الأربعينية)',
    translations: {
      ar: {
        ayahText: 'وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ ۚ وَاللَّهُ بِمَا تَعْمَلُونَ بَصِيرٌ',
        surah: 'سورة الحديد: ٤',
        irfaniReflection: 'أصل المراقبة عند أهل السلوك هو التيقن بأنك في عين الله في كل نفس وحركة وسكنة، فلا تقع في الغفلة طرفة عين.',
        scholar: 'العارف السيد علي القاضي الطباطبائي',
      },
      fa: {
        ayahText: 'وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ',
        surah: 'سوره حدید: ۴',
        irfaniReflection: 'اساس مراقبه در سلوک الی‌الله، شهود حضور و معیت پروردگار است؛ سالک هرگز خود را خارج از محضر حق نمی‌بیند و پیوسته باادب و حیا زندگی می‌کند.',
        scholar: 'عارف کامل آیت‌الله سید علی قاضی طباطبایی',
      },
      en: {
        ayahText: 'And He is with you wherever you are. And Allah is Seeing of what you do.',
        surah: 'Surah Al-Hadid (57:4)',
        irfaniReflection: 'This verse is the foundational core of Muraqaba (Spiritual Vigilance). Experiencing divine omnipresence instills profound reverent awe and conscious sincerity in every breath.',
        scholar: 'Ayatollah Sayyid Ali al-Qadi al-Tabataba\'i (Spiritual Counsels)',
      },
      ur: {
        ayahText: 'اور وہ تمہارے ساتھ ہے جہاں کہیں بھی تم ہو، اور اللہ تمہارے اعمال کو خوب دیکھ رہا ہے۔',
        surah: 'سورۃ الحدید: ۴',
        irfaniReflection: 'مراقبہ کی اصل یہ ہے کہ انسان ہر سانس اور ہر لمحے اللہ کی معیت اور نگہبانی کو اپنے دل کے آئینے میں دیکھے۔',
        scholar: 'عارف باللہ سید علی قاضی طباطبائی',
      },
      fr: {
        ayahText: 'Et Il est avec vous où que vous soyez. Et Allah observe parfaitement ce que vous faites.',
        surah: 'Sourate Al-Hadid (57:4)',
        irfaniReflection: 'La présence divine continue est le fondement même de la vigilance spirituelle (Muraqaba).',
        scholar: 'Sayyid Ali al-Qadi al-Tabataba\'i',
      },
      tr: {
        ayahText: 'Nerede olursanız olun, O sizinle beraberdir.',
        surah: 'Hadîd Suresi: 4',
        irfaniReflection: 'Murakabenin esası, her an ve her nefeste Allah\'ın maiyetinde olduğunu bilip O\'nun huzurunda edeple durmaktır.',
        scholar: 'Seyyid Ali Kâdî Tabatabaî',
      },
      id: {
        ayahText: 'Dan Dia bersama kamu di mana saja kamu berada. Dan Allah Maha Melihat apa yang kamu kerjakan.',
        surah: 'Surah Al-Hadid: 4',
        irfaniReflection: 'Fondasi utama Muraqabah adalah menyadari kehadiran Allah yang senantiasa meliputi kita di setiap hembusan nafas.',
        scholar: 'Sayyid Ali Al-Qadhi Ath-Thabathaba\'i',
      },
    },
  },
  {
    id: 5,
    ayahArabic: 'قَدْ أَفْلَحَ مَن تَزَكَّىٰ * وَذَكَرَ اسْمَ رَبِّهِ فَصَلَّىٰ',
    surahArabic: 'سورة الأعلى: الآيتان ١٤-١٥',
    irfaniReflectionArabic: 'التزكية هي التخلية من الرذائل، والذكر هو التحلية بالأسماء الإلهية، والصلاة هي الفناء والتجلي في حضرة المحبوب الأقدس.',
    irfaniScholarArabic: 'المولى محسن الفيض الكاشاني (المحجة البيضاء في تهذيب الإحياء)',
    translations: {
      ar: {
        ayahText: 'قَدْ أَفْلَحَ مَن تَزَكَّىٰ * وَذَكَرَ اسْمَ رَبِّهِ فَصَلَّىٰ',
        surah: 'سورة الأعلى: ١٤-١٥',
        irfaniReflection: 'ترتيب الآية يوضح منازل السائرين: التطهير والتخلية أولاً، ثم استحضار الأسماء الإلهية، ثم معراج الصلاة وشهود الحق.',
        scholar: 'المولى الفيض الكاشاني (المحجة البيضاء)',
      },
      fa: {
        ayahText: 'قَدْ أَفْلَحَ مَن تَزَكَّىٰ * وَذَكَرَ اسْمَ رَبِّهِ فَصَلَّىٰ',
        surah: 'سوره اعلی: ۱۴-۱۵',
        irfaniReflection: 'تزکیه، تخلیه باطن از رذائل است؛ ذکر، تحلیه جان به انوار اسماءالله؛ و صلاه، معراج وصال و شهود حق در محراب بندگی است.',
        scholar: 'ملا محسن فیض کاشانی (المحجة البیضاء)',
      },
      en: {
        ayahText: 'He has certainly succeeded who purifies himself, and mentions the name of his Lord and prays.',
        surah: 'Surah Al-A\'la (87:14-15)',
        irfaniReflection: 'Tazkiyah is the purging of egoistic impurities; Dhikr is adorning the soul with divine attributes; and prayer (Salah) is the spiritual ascension into divine communion.',
        scholar: 'Mulla Muhsin al-Fayd al-Kashani (Al-Mahajjah al-Bayda)',
      },
      ur: {
        ayahText: 'یقیناً وہ کامیاب ہو گیا جس نے اپنا تزکیہ کیا، اور اپنے رب کا نام یاد کیا اور نماز پڑھی۔',
        surah: 'سورۃ الاعلیٰ: ۱۴-۱۵',
        irfaniReflection: 'تزکیہ سے باطن گناہوں سے پاک ہوتا ہے، ذکر سے دل منور ہوتا ہے، اور نماز معراجِ روح بن جاتی ہے۔',
        scholar: 'فیض کاشانی (المحجۃ البیضاء)',
      },
      fr: {
        ayahText: 'A réussi, certes, celui qui se purifie, et se rappelle le nom de son Seigneur, puis prie.',
        surah: 'Sourate Al-A\'la (87:14-15)',
        irfaniReflection: 'La purification est le détachement des vices, le rappel est la parure de l\'âme, et la prière est l\'ascension spirituelle.',
        scholar: 'Mulla Muhsin al-Fayd al-Kashani',
      },
      tr: {
        ayahText: 'Arınan ve Rabbinin adını anıp namaz kılan kesinlikle kurtuluşa ermiştir.',
        surah: 'A\'lâ Suresi: 14-15',
        irfaniReflection: 'Tezkiye nefsin kötülüklerden arınması, zikir ilahi isimlerle nurlanma, namaz ise vuslat ve miracdır.',
        scholar: 'Feyz-i Kâşânî (el-Mehaccetü\'l-Beyzâ)',
      },
      id: {
        ayahText: 'Sungguh beruntung orang yang menyucikan diri, dan mengingat nama Tuhannya, lalu dia shalat.',
        surah: 'Surah Al-A\'la: 14-15',
        irfaniReflection: 'Tazkiyah membersihkan batin, Dzikir menghiasi jiwa dengan cahaya asma Ilahi, dan Shalat adalah puncak mi\'raj penghambaan.',
        scholar: 'Faidh Al-Kasyani (Al-Mahajjah Al-Baidha\')',
      },
    },
  },
];

/**
 * مناجاة وأوراد الحضور القلبي (من الصحيفة السجادية للإمام زين العابدين عليه السلام)
 */
export const SPIRITUAL_SUPPLICATIONS: SpiritualSupplication[] = [
  {
    id: 'munajat_taibin',
    titleArabic: 'مُنَاجَاةُ التَّائِبِينَ',
    titleEn: 'The Whispered Prayer of the Repentant',
    sourceArabic: 'الصحيفة السجادية - الإمام زين العابدين (ع)',
    arabicText: 'إِلَهِي أَلْبَسَتْنِي الْخَطَايَا ثَوْبَ مَذَلَّتِي، وَجَلَّلَنِي التَّبَاعُدُ مِنْكَ لِبَاسَ مَسْكَنَتِي، وَأَمَاتَ قَلْبِي عَظِيمُ جِنَايَتِي، فَأَحْيِهِ بِتَوْبَةٍ مِنْكَ يَا أَمَلِي وَبُغْيَتِي، وَيَا سُؤْلِي وَمُنْيَتِي...',
    translation: 'My God! Wrongs have clad me in the garment of my abasement, separation from Thee has wrapped me in the raiment of my misery, and my momentous crime has deadened my heart! So revive it by a repentance from Thee, O my Hope and my Aim!',
    benefitsArabic: 'غسل أثر الزلات وجبر الانكسار القلبي وإحياء الروح بنور المغفرة والرجاء.',
  },
  {
    id: 'munajat_dhakirin',
    titleArabic: 'مُنَاجَاةُ الذَّاكِرِينَ',
    titleEn: 'The Whispered Prayer of the Rememberers',
    sourceArabic: 'الصحيفة السجادية - الإمام زين العابدين (ع)',
    arabicText: 'إِلَهِي لَوْلَا الْوَاجِبُ مِنْ قَبُولِ أَمْرِكَ لَنَزَّهْتُكَ عَنْ ذِكْرِي إِيَّاكَ، عَلَى أَنَّ ذِكْرِي لَكَ بِقَدْرِي لَا بِقَدْرِكَ، وَمَا عَسَى أَنْ يَبْلُغَ مِقْدَارِي حَتَّى أُجْعَلَ مَحَلّاً لِتَقْدِيسِكَ، وَمِنْ أَعْظَمِ النِّعَمِ عَلَيْنَا جَرَيَانُ ذِكْرِكَ عَلَى أَلْسِنَتِنَا...',
    translation: 'My God! Were it not for the obligation of accepting Thy command, I would declare Thee far too exalted for my remembrance of Thee, seeing that my remembrance of Thee is in the measure of my measure, not in the measure of Thy measure! And one of the greatest blessings upon us is the flowing of Thy remembrance upon our tongues...',
    benefitsArabic: 'ترسيخ الأدب التام مع الذات الإلهية واستشعار فضل التوفيق للذكر.',
  },
  {
    id: 'munajat_muridin',
    titleArabic: 'مُنَاجَاةُ الْمُرِيدِينَ وَالْمُحِبِّينَ',
    titleEn: 'The Whispered Prayer of the Seekers & Lovers',
    sourceArabic: 'الصحيفة السجادية - الإمام زين العابدين (ع)',
    arabicText: 'سُبْحَانَكَ مَا أَضْيَقَ الطُّرُقَ عَلَى مَنْ لَمْ تَكُنْ دَلِيلَهُ! وَمَا أَوْضَحَ الْحَقَّ عِنْدَ مَنْ هَدَيْتَهُ سَبِيلَهُ! إِلَهِي فَاسْلُكْ بِنَا سُبُلَ الْوُصُولِ إِلَيْكَ، وَسَيِّرْنَا فِي أَقْرَبِ الطُّرُقِ لِلْوُفُودِ عَلَيْكَ...',
    translation: 'Glory be to Thee! How narrow are the paths for him whom Thou hast not guided! And how plain is the truth for him whom Thou hast guided on his way! My God, make us travel upon the paths of arrival to Thee, and set us walking upon the nearest ways of reaching Thee!',
    benefitsArabic: 'طلب الهداية الخاصة والوصول إلى المقامات العالية وقطع مسافات السلوك.',
  },
  {
    id: 'dua_makarim_akhlaq',
    titleArabic: 'دُعَاءُ مَكَارِمِ الْأَخْلَاقِ وَمَرْضِيِّ الْأَفْعَالِ',
    titleEn: 'Supplication of Noble Moral Traits',
    sourceArabic: 'الصحيفة السجادية (الدعاء العشرون) - الإمام زين العابدين (ع)',
    arabicText: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَآلِهِ، وَبَلِّغْ بِإِيمَانِي أَكْمَلَ الْإِيمَانِ، وَاجْعَلْ يَقِينِي أَفْضَلَ الْيَقِينِ، وَانْتَهِ بِنِيَّتِي إِلَى أَحْسَنِ النِّيَّاتِ، وَبِعَمَلِي إِلَى أَحْسَنِ الْأَعْمَالِ... وَعَمِّرْنِي مَا كَانَ عُمْرِي بِذْلَةً فِي طَاعَتِكَ، فَإِذَا كَانَ عُمْرِي مَرْتَعاً لِلشَّيْطَانِ فَاقْبِضْنِي إِلَيْكَ...',
    translation: 'O Allah, bless Muhammad and his Household, make my faith reach the most perfect faith, make my certainty the most excellent certainty, and let my intention end in the best of intentions and my work in the best of works! Give me long life as long as my life is a lavish giving in Thy obedience, but when my life becomes a pasture for Satan, seize me to Thyself...',
    benefitsArabic: 'المنهاج العملي الأكمل لتهذيب الأخلاق وكبح وساوس الشيطان وتطهير النيات.',
  },
];
