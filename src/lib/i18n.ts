import type { Language } from '@/src/types';

const COPY = {
  en: {
    tagline: 'Learn something. Play something. Become something.',
    home: 'Home',
    academy: 'Academy',
    games: 'Games',
    videos: 'Videos',
    library: 'Library',
    diagrams: 'Diagrams',
    worksheets: 'Sheets',
    tests: 'Quizzes',
    garden: 'Garden',
    bloom: 'Bloom AI',
    parent: 'Parent',
    goodMorning: 'Good morning',
    goodAfternoon: 'Good afternoon',
    goodEvening: 'Good evening',
    continueLearning: 'Continue learning',
    dailyGoal: 'Daily Goal',
    starsEarned: 'Stars earned',
    lessonsDone: 'Lessons done',
    minutesToday: 'Minutes today',
    quizAccuracy: 'Quiz accuracy',
    exploreWorlds: 'Learning Worlds',
    todaysPlan: "Today's Productive Routine",
    dailyChallenge: 'Daily Mission',
    badgesTitle: 'Achievements',
    weeklyActivity: 'Weekly Learning Rhythm',
    askBloom: 'Ask Bloom anything...',
    listen: 'Listen',
    speak: 'Speak',
    offline: 'Offline mode',
    installApp: 'Install app',
  },
  hi: {
    tagline: 'कुछ सीखो। कुछ खेलो। कुछ बनो।',
    home: 'होम',
    academy: 'अकादमी',
    games: 'खेल',
    videos: 'वीडियो',
    library: 'कहानियाँ',
    diagrams: 'चित्र',
    worksheets: 'वर्कशीट',
    tests: 'क्विज़',
    garden: 'बगीचा',
    bloom: 'ब्लूम एआई',
    parent: 'अभिभावक',
    goodMorning: 'सुप्रभात',
    goodAfternoon: 'नमस्ते',
    goodEvening: 'शुभ संध्या',
    continueLearning: 'सीखना जारी रखें',
    dailyGoal: 'आज का लक्ष्य',
    starsEarned: 'मिले सितारे',
    lessonsDone: 'पूरे पाठ',
    minutesToday: 'आज के मिनट',
    quizAccuracy: 'क्विज़ सटीकता',
    exploreWorlds: 'सीखने की दुनिया',
    todaysPlan: 'आज की 5-भाग दिनचर्या',
    dailyChallenge: 'आज का मिशन',
    badgesTitle: 'उपलब्धियाँ',
    weeklyActivity: 'साप्ताहिक सीखने की लय',
    askBloom: 'ब्लूम से कुछ भी पूछें...',
    listen: 'सुनें',
    speak: 'बोलें',
    offline: 'ऑफ़लाइन मोड',
    installApp: 'ऐप इंस्टॉल करें',
  },
} as const;

export function t(lang: Language, key: keyof typeof COPY.en): string {
  return COPY[lang]?.[key] ?? COPY.en[key];
}

export function greetingForHour(lang: Language): string {
  const h = new Date().getHours();
  if (h < 12) return t(lang, 'goodMorning');
  if (h < 17) return t(lang, 'goodAfternoon');
  return t(lang, 'goodEvening');
}
