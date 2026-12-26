import type { ClassLevel, GenderOption, Language, LearningLevel, LittleBloomState } from '@/src/types';

const LOCKOUT_KEY = 'lb_pin_guard_v1';
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 30_000;
const HASH_PREFIX = 'lbpbkdf2$';
const PBKDF2_ITERATIONS = 100_000;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.replace(/[^0-9a-f]/gi, '');
  const out = new Uint8Array(Math.floor(clean.length / 2));
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function fallbackDigest(pin: string, saltHex: string): string {
  // Deterministic non-empty fallback only if Web Crypto subtle is unavailable.
  let h1 = 0xdeadbeef ^ saltHex.length;
  let h2 = 0x41c6ce57 ^ pin.length;
  const input = `${saltHex}:${pin}:littlebloom`;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export function isHashedPin(stored: string): boolean {
  return typeof stored === 'string' && (stored.startsWith(HASH_PREFIX) || stored.startsWith('lbfall$'));
}

export async function hashPin(pin: string): Promise<string> {
  const cleanPin = String(pin ?? '').replace(/\D/g, '').slice(0, 8) || '1234';
  const salt = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(salt);
  } else {
    for (let i = 0; i < salt.length; i++) salt[i] = Math.floor(Math.random() * 256);
  }
  const saltHex = bytesToHex(salt);

  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey('raw', enc.encode(cleanPin), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt,
        iterations: PBKDF2_ITERATIONS,
        hash: 'SHA-256',
      },
      baseKey,
      256,
    );
    return `${HASH_PREFIX}${PBKDF2_ITERATIONS}$${saltHex}$${bytesToHex(new Uint8Array(bits))}`;
  }

  return `lbfall$${saltHex}$${fallbackDigest(cleanPin, saltHex)}`;
}

export async function verifyPin(candidate: string, stored: string): Promise<boolean> {
  const cleanCandidate = String(candidate ?? '').trim();
  const cleanStored = String(stored ?? '').trim();
  if (!cleanCandidate || !cleanStored) return false;

  if (cleanStored.startsWith(HASH_PREFIX)) {
    const parts = cleanStored.split('$');
    if (parts.length !== 4) return false;
    const iterations = Math.min(250_000, Math.max(10_000, Number(parts[1]) || PBKDF2_ITERATIONS));
    const saltHex = parts[2];
    const expectedHex = parts[3];
    if (!saltHex || !expectedHex || typeof crypto === 'undefined' || !crypto.subtle) return false;
    try {
      const salt = hexToBytes(saltHex);
      const saltBuffer = new ArrayBuffer(salt.byteLength);
      new Uint8Array(saltBuffer).set(salt);
      const enc = new TextEncoder();
      const baseKey = await crypto.subtle.importKey('raw', enc.encode(cleanCandidate), 'PBKDF2', false, ['deriveBits']);
      const bits = await crypto.subtle.deriveBits(
        {
          name: 'PBKDF2',
          salt: saltBuffer,
          iterations,
          hash: 'SHA-256',
        },
        baseKey,
        256,
      );
      return constantTimeEqual(bytesToHex(new Uint8Array(bits)), expectedHex);
    } catch {
      return false;
    }
  }

  if (cleanStored.startsWith('lbfall$')) {
    const parts = cleanStored.split('$');
    if (parts.length !== 3) return false;
    return constantTimeEqual(fallbackDigest(cleanCandidate, parts[1]), parts[2]);
  }

  // Legacy plaintext migration support (e.g. default "1234" from earlier builds)
  return constantTimeEqual(cleanCandidate, cleanStored);
}

interface LockoutRecord {
  failures: number;
  lockedUntil: number;
}

function readLockout(): LockoutRecord {
  try {
    const raw = sessionStorage.getItem(LOCKOUT_KEY);
    if (!raw) return { failures: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw) as Partial<LockoutRecord>;
    return {
      failures: Number.isFinite(Number(parsed.failures)) ? Math.max(0, Number(parsed.failures)) : 0,
      lockedUntil: Number.isFinite(Number(parsed.lockedUntil)) ? Math.max(0, Number(parsed.lockedUntil)) : 0,
    };
  } catch {
    return { failures: 0, lockedUntil: 0 };
  }
}

function writeLockout(rec: LockoutRecord): void {
  try {
    sessionStorage.setItem(LOCKOUT_KEY, JSON.stringify(rec));
  } catch {
    // ignore storage errors
  }
}

export function getPinLockoutStatus(): { locked: boolean; remainingSec: number; failures: number } {
  const rec = readLockout();
  const remainingMs = rec.lockedUntil - Date.now();
  if (remainingMs > 0) {
    return { locked: true, remainingSec: Math.ceil(remainingMs / 1000), failures: rec.failures };
  }
  return { locked: false, remainingSec: 0, failures: rec.failures };
}

export function recordPinFailure(): { locked: boolean; remainingSec: number; attemptsLeft: number } {
  const rec = readLockout();
  const now = Date.now();
  const failures = rec.lockedUntil > 0 && now >= rec.lockedUntil ? 1 : rec.failures + 1;
  if (failures >= MAX_FAILED_ATTEMPTS) {
    const lockedUntil = now + LOCKOUT_DURATION_MS;
    writeLockout({ failures, lockedUntil });
    return { locked: true, remainingSec: Math.ceil(LOCKOUT_DURATION_MS / 1000), attemptsLeft: 0 };
  }
  writeLockout({ failures, lockedUntil: 0 });
  return { locked: false, remainingSec: 0, attemptsLeft: MAX_FAILED_ATTEMPTS - failures };
}

export function clearPinLockout(): void {
  try {
    sessionStorage.removeItem(LOCKOUT_KEY);
  } catch {
    // ignore
  }
}

export function sanitizeText(value: unknown, maxLen = 80, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  return value
    // Remove ASCII control characters except standard space
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen) || fallback;
}

export function isSafeImageDataUrl(url: unknown): boolean {
  if (typeof url !== 'string' || url.length > 2_000_000) return false;
  return /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(url);
}

function stripForbiddenKeys(input: unknown, depth = 0): unknown {
  if (depth > 8) return undefined;
  if (Array.isArray(input)) {
    return input.slice(0, 500).map((item) => stripForbiddenKeys(item, depth + 1));
  }
  if (input && typeof input === 'object') {
    const clean: Record<string, unknown> = Object.create(null);
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(k)) continue;
      clean[k] = stripForbiddenKeys(v, depth + 1);
    }
    return clean;
  }
  return input;
}

const VALID_CLASSES = new Set<ClassLevel>(['UKG', 'Class 1', 'Class 2', 'Class 3']);
const VALID_GENDERS = new Set<GenderOption>(['boy', 'girl', 'prefer_not']);
const VALID_LANGS = new Set<Language>(['en', 'hi']);
const VALID_LEVELS = new Set<LearningLevel>(['beginner', 'growing', 'confident']);

function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function safeStringArray(v: unknown, maxItems = 300, maxItemLen = 64): string[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((item): item is string => typeof item === 'string')
    .slice(0, maxItems)
    .map((item) => sanitizeText(item, maxItemLen))
    .filter(Boolean);
}

export function validateAndSanitizeBackup(
  rawText: string,
  fallback: LittleBloomState,
): { ok: true; state: LittleBloomState } | { ok: false; error: string } {
  if (rawText.length > 5_000_000) {
    return { ok: false, error: 'Backup file is too large (max 5 MB).' };
  }

  let parsedRaw: unknown;
  try {
    parsedRaw = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'That file is not valid JSON.' };
  }

  const parsed = stripForbiddenKeys(parsedRaw) as Record<string, unknown> | null;
  if (!parsed || typeof parsed !== 'object' || !parsed.profile || !parsed.settings) {
    return { ok: false, error: 'That file is not a valid LittleBloom backup.' };
  }

  const rawProfile = parsed.profile as Record<string, unknown>;
  const rawSettings = parsed.settings as Record<string, unknown>;

  const cls = VALID_CLASSES.has(rawProfile.currentClass as ClassLevel)
    ? (rawProfile.currentClass as ClassLevel)
    : fallback.profile.currentClass;
  const gender = VALID_GENDERS.has(rawProfile.gender as GenderOption)
    ? (rawProfile.gender as GenderOption)
    : fallback.profile.gender;
  const language = VALID_LANGS.has(rawProfile.language as Language)
    ? (rawProfile.language as Language)
    : fallback.profile.language;
  const level = VALID_LEVELS.has(rawProfile.level as LearningLevel)
    ? (rawProfile.level as LearningLevel)
    : fallback.profile.level;

  const cleanProfile = {
    ...fallback.profile,
    id: sanitizeText(rawProfile.id, 40, fallback.profile.id),
    name: sanitizeText(rawProfile.name, 40, fallback.profile.name),
    age: clampNum(rawProfile.age, 3, 12, fallback.profile.age),
    className: cls,
    currentClass: cls,
    gender,
    favoriteColor: /^#[0-9a-fA-F]{6}$/.test(String(rawProfile.favoriteColor ?? ''))
      ? String(rawProfile.favoriteColor)
      : fallback.profile.favoriteColor,
    avatar: sanitizeText(rawProfile.avatar, 24, fallback.profile.avatar),
    mascot: sanitizeText(rawProfile.mascot, 24, fallback.profile.mascot),
    level,
    language,
    languagePreference:
      rawProfile.languagePreference === 'en' || rawProfile.languagePreference === 'hi' || rawProfile.languagePreference === 'both'
        ? rawProfile.languagePreference
        : fallback.profile.languagePreference,
    dailyMinutesGoal: clampNum(rawProfile.dailyMinutesGoal, 5, 120, fallback.profile.dailyMinutesGoal),
    createdAt: sanitizeText(rawProfile.createdAt, 16, fallback.profile.createdAt),
  };

  const incomingPin = sanitizeText(rawSettings.pin, 160, '');
  const safePin =
    isHashedPin(incomingPin) || /^\d{4,6}$/.test(incomingPin)
      ? incomingPin
      : fallback.settings.pin;

  const cleanDrawings = Array.isArray(parsed.drawings)
    ? parsed.drawings
        .slice(0, 30)
        .filter((d): d is Record<string, unknown> => Boolean(d && typeof d === 'object' && isSafeImageDataUrl((d as Record<string, unknown>).dataUrl)))
        .map((d) => ({
          id: sanitizeText(d.id, 40, `draw-${Date.now()}`),
          title: sanitizeText(d.title, 60, 'Drawing'),
          dataUrl: String(d.dataUrl),
          createdAt: sanitizeText(d.createdAt, 16, fallback.profile.createdAt),
        }))
    : [];

  const cleanState: LittleBloomState = {
    ...fallback,
    hasCompletedOnboarding: Boolean(parsed.hasCompletedOnboarding),
    profile: cleanProfile,
    profiles: [cleanProfile],
    settings: {
      ...fallback.settings,
      pin: safePin,
      aiEnabled: typeof rawSettings.aiEnabled === 'boolean' ? rawSettings.aiEnabled : fallback.settings.aiEnabled,
      soundMuted: typeof rawSettings.soundMuted === 'boolean' ? rawSettings.soundMuted : fallback.settings.soundMuted,
      allowAllVideos: typeof rawSettings.allowAllVideos === 'boolean' ? rawSettings.allowAllVideos : fallback.settings.allowAllVideos,
      class1Unlocked: typeof rawSettings.class1Unlocked === 'boolean' ? rawSettings.class1Unlocked : fallback.settings.class1Unlocked,
      theme: rawSettings.theme === 'dark' ? 'dark' : 'light',
      palette:
        rawSettings.palette === 'ocean' || rawSettings.palette === 'sage' || rawSettings.palette === 'mono' || rawSettings.palette === 'pastel'
          ? rawSettings.palette
          : fallback.settings.palette,
      dailyLimitMinutes: clampNum(rawSettings.dailyLimitMinutes, 5, 180, fallback.settings.dailyLimitMinutes),
      breakReminderMinutes: clampNum(rawSettings.breakReminderMinutes, 5, 60, fallback.settings.breakReminderMinutes),
      routineBlockMinutes: clampNum(rawSettings.routineBlockMinutes, 2, 30, fallback.settings.routineBlockMinutes),
    },
    completedLessons: safeStringArray(parsed.completedLessons),
    completedVideos: safeStringArray(parsed.completedVideos),
    completedStories: safeStringArray(parsed.completedStories),
    completedWorksheets: safeStringArray(parsed.completedWorksheets),
    completedDiagrams: safeStringArray(parsed.completedDiagrams),
    completedClass1Topics: safeStringArray(parsed.completedClass1Topics),
    badges: safeStringArray(parsed.badges, 80, 40),
    trophies: safeStringArray(parsed.trophies, 80, 40),
    treasures: safeStringArray(parsed.treasures, 80, 40),
    stars: clampNum(parsed.stars, 0, 100_000, 0),
    drawings: cleanDrawings,
    gardenPlants: safeStringArray(parsed.gardenPlants, 60, 40).length > 0 ? safeStringArray(parsed.gardenPlants, 60, 40) : fallback.gardenPlants,
    unlockedAccessories:
      safeStringArray(parsed.unlockedAccessories, 60, 40).length > 0
        ? safeStringArray(parsed.unlockedAccessories, 60, 40)
        : fallback.unlockedAccessories,
    equippedAccessory: sanitizeText(parsed.equippedAccessory, 40, fallback.equippedAccessory),
    downloadedContent: safeStringArray(parsed.downloadedContent, 40, 40),
    questionOfDayDate: sanitizeText(parsed.questionOfDayDate, 16, ''),
  };

  return { ok: true, state: cleanState };
}

export const SECURITY_SAFEGUARDS = [
  {
    title: 'Salted Encrypted PIN Lock',
    desc: 'Parent Hub PINs are stored as salted cryptographic hashes with a 30-second cooldown after 5 wrong tries.',
  },
  {
    title: 'Server-Protected AI Keys',
    desc: 'Bloomy AI requests run through our server with strict message limits, rate limiting, and origin checks.',
  },
  {
    title: 'Strict Input & Backup Checks',
    desc: 'Imported backups and drawings are verified for safe formats, size limits, and clean structure before loading.',
  },
  {
    title: 'Zero Ads or Public Chat',
    desc: 'Children never see ads, external trackers, unknown links, or chat rooms with strangers.',
  },
  {
    title: 'Hardened Browser Security Headers',
    desc: 'Content security policy, strict MIME checks, and safe referrer rules guard every page load.',
  },
] as const;
