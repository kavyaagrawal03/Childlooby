import type { ChildProfile, LittleBloomState } from '@/src/types';

const DB_NAME = 'littlebloom_db';
const DB_VERSION = 1;
const STORE_NAME = 'app_state';
const STATE_KEY = 'primary';
const LS_FALLBACK_KEY = 'littlebloom_state_v2';

export const todayKey = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const DEFAULT_AVATAR_CONFIG = {
  avatarName: 'Sunny Explorer',
  skinTone: '#f1c29b',
  hairStyle: 'short' as const,
  hairColor: '#3b2820',
  outfit: 'uniform' as const,
  outfitColor: '#7c6cf0',
  shoesColor: '#334155',
  glasses: 'none' as const,
  hat: 'none' as const,
  backpack: 'mint' as const,
  expression: 'happy' as const,
  animation: 'bounce' as const,
};

export const makeDefaultProfile = (id = 'child-1', name = 'Aarav'): ChildProfile => ({
  id,
  name,
  age: 5,
  className: 'UKG',
  currentClass: 'UKG',
  gender: 'prefer_not',
  favoriteColor: '#a78bfa',
  avatar: 'Sprout',
  avatarConfig: DEFAULT_AVATAR_CONFIG,
  mascot: 'Bloomy',
  level: 'beginner',
  language: 'en',
  languagePreference: 'both',
  dailyMinutesGoal: 25,
  createdAt: todayKey(),
});

export const createInitialState = (): LittleBloomState => {
  const primaryProfile = makeDefaultProfile();
  return {
    hasCompletedOnboarding: false,
    profile: primaryProfile,
    profiles: [primaryProfile],
    settings: {
      pin: '1234',
      aiEnabled: true,
      soundMuted: false,
      allowAllVideos: true,
      allowedVideoCategories: [
        'English',
        'Phonics',
        'Hindi',
        'Maths',
        'Science',
        'GK',
        'Stories',
        'Rhymes',
        'Life Skills',
      ],
      class1Unlocked: true,
      theme: 'light',
      palette: 'pastel',
      dailyLimitMinutes: 25,
      breakReminderMinutes: 15,
      routineBlockMinutes: 5,
    },
    completedLessons: [],
    completedVideos: [],
    completedStories: [],
    completedWorksheets: [],
    completedDiagrams: [],
    completedClass1Topics: [],
    badges: ['first_bloom'],
    trophies: [],
    treasures: ['shell'],
    stars: 0,
    activityLog: [],
    quizAttempts: [],
    gameScores: {},
    drawings: [],
    createdStories: [],
    vocabNotebook: [
      { id: 'v-1', word: 'Rainbow', meaning: 'Seven bright colours in the sky after rain', language: 'en', createdAt: todayKey() },
      { id: 'v-2', word: 'कमल', meaning: 'Lotus — national flower of India', language: 'hi', createdAt: todayKey() },
    ],
    digitalNotes: [],
    writingHistory: [],
    bloomChat: [],
    dailyMinutesByDate: {},
    weakTopics: {},
    gardenPlants: ['sprout'],
    unlockedAccessories: ['leaf'],
    equippedAccessory: 'leaf',
    unlockedRoomDecor: ['lamp', 'plant'],
    placedRoomDecor: ['lamp', 'plant'],
    pet: { name: 'Pebble', mood: 85, hunger: 80, energy: 90 },
    questionOfDayDate: '',
    downloadedContent: ['lessons', 'stories', 'worksheets', 'games'],
  };
};

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function mergeState(raw: Partial<LittleBloomState> | undefined): LittleBloomState {
  const fallback = createInitialState();
  if (!raw || typeof raw !== 'object') return fallback;
  const profile: ChildProfile = { ...fallback.profile, ...(raw.profile ?? {}) };
  const profiles =
    Array.isArray(raw.profiles) && raw.profiles.length > 0
      ? raw.profiles.map((p) => ({ ...fallback.profile, ...p }))
      : [profile];
  return {
    ...fallback,
    ...raw,
    profile,
    profiles,
    settings: { ...fallback.settings, ...(raw.settings ?? {}) },
    pet: { ...fallback.pet, ...(raw.pet ?? {}) },
    weakTopics: raw.weakTopics ?? {},
    completedClass1Topics: Array.isArray(raw.completedClass1Topics) ? raw.completedClass1Topics : [],
    trophies: Array.isArray(raw.trophies) ? raw.trophies : [],
    treasures: Array.isArray(raw.treasures) && raw.treasures.length > 0 ? raw.treasures : fallback.treasures,
    createdStories: Array.isArray(raw.createdStories) ? raw.createdStories : [],
    vocabNotebook: Array.isArray(raw.vocabNotebook) ? raw.vocabNotebook : fallback.vocabNotebook,
    digitalNotes: Array.isArray(raw.digitalNotes) ? raw.digitalNotes : [],
    writingHistory: Array.isArray(raw.writingHistory) ? raw.writingHistory : [],
    unlockedRoomDecor: Array.isArray(raw.unlockedRoomDecor) && raw.unlockedRoomDecor.length > 0 ? raw.unlockedRoomDecor : fallback.unlockedRoomDecor,
    placedRoomDecor: Array.isArray(raw.placedRoomDecor) ? raw.placedRoomDecor : fallback.placedRoomDecor,
    gardenPlants: Array.isArray(raw.gardenPlants) && raw.gardenPlants.length > 0 ? raw.gardenPlants : fallback.gardenPlants,
    unlockedAccessories: Array.isArray(raw.unlockedAccessories) && raw.unlockedAccessories.length > 0 ? raw.unlockedAccessories : fallback.unlockedAccessories,
    downloadedContent: Array.isArray(raw.downloadedContent) ? raw.downloadedContent : fallback.downloadedContent,
  };
}

export async function loadAppState(): Promise<LittleBloomState> {
  const fallback = createInitialState();
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(STATE_KEY);
      req.onsuccess = () => {
        if (req.result && typeof req.result === 'object') {
          resolve(mergeState(req.result));
        } else {
          const lsRaw = localStorage.getItem(LS_FALLBACK_KEY);
          if (lsRaw) {
            try {
              resolve(mergeState(JSON.parse(lsRaw)));
              return;
            } catch {
              // ignore corrupt json
            }
          }
          resolve(fallback);
        }
      };
      req.onerror = () => resolve(fallback);
    });
  } catch {
    try {
      const lsRaw = localStorage.getItem(LS_FALLBACK_KEY);
      if (lsRaw) {
        return mergeState(JSON.parse(lsRaw));
      }
    } catch {
      // ignore
    }
    return fallback;
  }
}

export async function saveAppState(state: LittleBloomState): Promise<void> {
  try {
    localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(state));
  } catch {
    // quota full on localStorage is okay if IndexedDB succeeds
  }
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(state, STATE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // ignore if IDB unavailable
  }
}

export async function resetAppState(): Promise<LittleBloomState> {
  const fresh = createInitialState();
  try {
    localStorage.removeItem(LS_FALLBACK_KEY);
  } catch {
    // ignore
  }
  await saveAppState(fresh);
  return fresh;
}

export async function estimateStorageUsageMB(): Promise<string> {
  try {
    if (navigator.storage && navigator.storage.estimate) {
      const { usage = 0 } = await navigator.storage.estimate();
      return (usage / (1024 * 1024)).toFixed(2);
    }
  } catch {
    // ignore
  }
  return '0.12';
}
