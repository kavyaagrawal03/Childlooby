import type { Language } from '@/src/types';

export type VoiceSpeed = 'slow' | 'normal' | 'lively';

export interface VoicePreferences {
  enVoiceURI: string;
  hiVoiceURI: string;
  speed: VoiceSpeed;
  pitch: number; // 0.85 - 1.25
  soundEffects: boolean;
  autoRead: boolean;
}

export interface VoiceOptionInfo {
  uri: string;
  name: string;
  lang: string;
  localService: boolean;
  score: number;
}

export interface VoiceRuntimeState {
  speaking: boolean;
  paused: boolean;
  listening: boolean;
  text: string;
  lang: Language;
  lastText: string;
  lastLang: Language;
  charIndex: number;
  enVoiceName: string;
  hiVoiceName: string;
  speechSupported: boolean;
  recognitionSupported: boolean;
}

const PREFS_KEY = 'littlebloom_voice_prefs_v1';

const SPEED_MAP: Record<VoiceSpeed, number> = {
  slow: 0.72,
  normal: 0.9,
  lively: 1.06,
};

const DEFAULT_PREFS: VoicePreferences = {
  enVoiceURI: '',
  hiVoiceURI: '',
  speed: 'normal',
  pitch: 1.04,
  soundEffects: true,
  autoRead: true,
};

let audioCtx: AudioContext | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let keepAliveTimer: number | null = null;
let activeSessionId = 0;
let listeners = new Set<() => void>();
let prefsListeners = new Set<() => void>();
let currentPrefs: VoicePreferences = loadVoicePreferences();

let runtimeState: VoiceRuntimeState = {
  speaking: false,
  paused: false,
  listening: false,
  text: '',
  lang: 'en',
  lastText: '',
  lastLang: 'en',
  charIndex: -1,
  enVoiceName: 'Default English',
  hiVoiceName: 'Default Hindi',
  speechSupported: typeof window !== 'undefined' && 'speechSynthesis' in window,
  recognitionSupported: canUseSpeechRecognition(),
};

function notifyRuntime() {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // ignore listener errors
    }
  });
}

function notifyPrefs() {
  prefsListeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // ignore listener errors
    }
  });
}

function loadVoicePreferences(): VoicePreferences {
  if (typeof window === 'undefined') return { ...DEFAULT_PREFS };
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw) as Partial<VoicePreferences>;
    return {
      enVoiceURI: typeof parsed.enVoiceURI === 'string' ? parsed.enVoiceURI : '',
      hiVoiceURI: typeof parsed.hiVoiceURI === 'string' ? parsed.hiVoiceURI : '',
      speed: parsed.speed === 'slow' || parsed.speed === 'lively' ? parsed.speed : 'normal',
      pitch: typeof parsed.pitch === 'number' ? Math.max(0.85, Math.min(1.25, parsed.pitch)) : 1.04,
      soundEffects: typeof parsed.soundEffects === 'boolean' ? parsed.soundEffects : true,
      autoRead: typeof parsed.autoRead === 'boolean' ? parsed.autoRead : true,
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function getVoicePreferences(): VoicePreferences {
  return currentPrefs;
}

export function updateVoicePreferences(partial: Partial<VoicePreferences>): VoicePreferences {
  currentPrefs = {
    ...currentPrefs,
    ...partial,
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(currentPrefs));
    } catch {
      // ignore quota errors
    }
  }
  refreshSelectedVoiceNames();
  notifyPrefs();
  notifyRuntime();
  return currentPrefs;
}

export function subscribeVoicePreferences(cb: () => void): () => void {
  prefsListeners.add(cb);
  return () => {
    prefsListeners.delete(cb);
  };
}

export function getVoiceRuntimeState(): VoiceRuntimeState {
  return runtimeState;
}

export function subscribeVoiceState(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function updateRuntime(partial: Partial<VoiceRuntimeState>) {
  runtimeState = { ...runtimeState, ...partial };
  notifyRuntime();
}

function scoreVoice(v: SpeechSynthesisVoice, targetLang: Language): number {
  const l = (v.lang || '').toLowerCase();
  const n = (v.name || '').toLowerCase();
  let score = 0;

  if (targetLang === 'hi') {
    if (l === 'hi-in') score += 60;
    else if (l.startsWith('hi')) score += 45;
    else return -1;
    if (n.includes('google') || n.includes('natural') || n.includes('neural')) score += 26;
    if (n.includes('swara') || n.includes('lekha') || n.includes('madhur') || n.includes('heera')) score += 24;
    if (n.includes('premium') || n.includes('enhanced')) score += 16;
  } else {
    if (l === 'en-in') score += 58;
    else if (l === 'en-gb') score += 46;
    else if (l === 'en-us') score += 44;
    else if (l.startsWith('en')) score += 30;
    else return -1;

    if (n.includes('natural') || n.includes('neural')) score += 30;
    if (n.includes('google')) score += 24;
    if (n.includes('neerja') || n.includes('prabhat') || n.includes('rishi') || n.includes('veena')) score += 22;
    if (n.includes('samantha') || n.includes('ava') || n.includes('aria') || n.includes('karen') || n.includes('moira')) score += 20;
    if (n.includes('premium') || n.includes('enhanced')) score += 16;
    if (n.includes('compact') || n.includes('espeak')) score -= 18;
  }

  if (v.localService) score += 4;
  return score;
}

function syncVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const list = window.speechSynthesis.getVoices();
    if (list && list.length > 0) {
      cachedVoices = list;
      refreshSelectedVoiceNames();
      notifyRuntime();
    }
  } catch {
    // ignore browser voice enumeration quirks
  }
}

function refreshSelectedVoiceNames() {
  const en = getBestVoice('en');
  const hi = getBestVoice('hi');
  runtimeState = {
    ...runtimeState,
    enVoiceName: en ? en.name : 'Default English',
    hiVoiceName: hi ? hi.name : 'Hindi (fallback)',
  };
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  syncVoices();
  try {
    window.speechSynthesis.addEventListener('voiceschanged', syncVoices);
  } catch {
    window.speechSynthesis.onvoiceschanged = syncVoices;
  }
}

export function getAvailableVoices(targetLang: Language): VoiceOptionInfo[] {
  syncVoices();
  return cachedVoices
    .map((v) => ({
      uri: v.voiceURI,
      name: v.name,
      lang: v.lang,
      localService: v.localService,
      score: scoreVoice(v, targetLang),
    }))
    .filter((v) => v.score >= 0)
    .sort((a, b) => b.score - a.score);
}

export function getBestVoice(targetLang: Language): SpeechSynthesisVoice | null {
  syncVoices();
  if (cachedVoices.length === 0) return null;

  const preferredURI = targetLang === 'hi' ? currentPrefs.hiVoiceURI : currentPrefs.enVoiceURI;
  if (preferredURI) {
    const chosen = cachedVoices.find((v) => v.voiceURI === preferredURI);
    if (chosen) return chosen;
  }

  const ranked = cachedVoices
    .map((v) => ({ v, s: scoreVoice(v, targetLang) }))
    .filter((x) => x.s >= 0)
    .sort((a, b) => b.s - a.s);

  return ranked[0]?.v ?? null;
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function shouldPlaySfx(muted?: boolean): boolean {
  return !muted && currentPrefs.soundEffects;
}

export function playTone(
  freq: number,
  duration = 0.22,
  type: OscillatorType = 'sine',
  muted = false,
  volume = 0.14,
) {
  if (!shouldPlaySfx(muted)) return;
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration + 0.02);
  } catch {
    // ignore Web Audio autoplay blocks
  }
}

export function playSuccessChime(muted = false) {
  if (!shouldPlaySfx(muted)) return;
  playTone(523.25, 0.16, 'triangle', muted, 0.13);
  window.setTimeout(() => playTone(659.25, 0.18, 'triangle', muted, 0.13), 100);
  window.setTimeout(() => playTone(783.99, 0.28, 'triangle', muted, 0.14), 205);
}

export function playCelebrationFanfare(muted = false) {
  if (!shouldPlaySfx(muted)) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => {
    window.setTimeout(() => playTone(n, i === notes.length - 1 ? 0.36 : 0.14, 'triangle', muted, 0.14), i * 95);
  });
}

export function playStarSparkle(muted = false) {
  if (!shouldPlaySfx(muted)) return;
  playTone(880, 0.1, 'sine', muted, 0.1);
  window.setTimeout(() => playTone(1174.66, 0.16, 'sine', muted, 0.09), 75);
}

export function playButtonClick(muted = false) {
  if (!shouldPlaySfx(muted)) return;
  playTone(580, 0.055, 'sine', muted, 0.06);
}

export function playGentlePop(muted = false) {
  if (!shouldPlaySfx(muted)) return;
  playTone(440, 0.09, 'sine', muted, 0.11);
}

export function playTryAgainTone(muted = false) {
  if (!shouldPlaySfx(muted)) return;
  playTone(320, 0.16, 'sine', muted, 0.11);
  window.setTimeout(() => playTone(265, 0.22, 'sine', muted, 0.11), 120);
}

/**
 * Removes emojis, markdown markup, and expands common math/learning symbols
 * so voices sound crisp, warm, and natural for young learners.
 */
export function cleanSpeechText(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_`~#]+/g, '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}]/gu, ' ')
    .replace(/•|·/g, ', ')
    .replace(/→|=>/g, ', ')
    .replace(/\s*\+\s*/g, ' plus ')
    .replace(/\s*×\s*/g, ' times ')
    .replace(/\s*÷\s*/g, ' divided by ')
    .replace(/\s*=\s*/g, ' equals ')
    .replace(/\s*&\s*/g, ' and ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Split long text into natural sentence chunks to avoid Chrome's ~15s cutoff. */
function chunkTextWithOffsets(text: string, maxLen = 145): { chunk: string; offset: number }[] {
  if (text.length <= maxLen) return [{ chunk: text, offset: 0 }];
  const out: { chunk: string; offset: number }[] = [];
  let cursor = 0;

  while (cursor < text.length) {
    let sliceEnd = Math.min(text.length, cursor + maxLen);
    if (sliceEnd < text.length) {
      const windowSlice = text.slice(cursor, sliceEnd);
      const bestBreak = Math.max(
        windowSlice.lastIndexOf('. '),
        windowSlice.lastIndexOf('! '),
        windowSlice.lastIndexOf('? '),
        windowSlice.lastIndexOf('। '),
        windowSlice.lastIndexOf('; '),
        windowSlice.lastIndexOf(', '),
        windowSlice.lastIndexOf(' '),
      );
      if (bestBreak > 24) {
        sliceEnd = cursor + bestBreak + 1;
      }
    }
    const piece = text.slice(cursor, sliceEnd).trim();
    if (piece.length > 0) {
      out.push({ chunk: piece, offset: cursor });
    }
    cursor = sliceEnd;
  }
  return out;
}

function clearKeepAlive() {
  if (keepAliveTimer !== null) {
    window.clearInterval(keepAliveTimer);
    keepAliveTimer = null;
  }
}

function startKeepAlive() {
  clearKeepAlive();
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  // Keeps Chromium desktop TTS from silently stalling on longer passages
  keepAliveTimer = window.setInterval(() => {
    try {
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      } else if (!window.speechSynthesis.speaking) {
        clearKeepAlive();
      }
    } catch {
      clearKeepAlive();
    }
  }, 10000);
}

export interface SpeakOptions {
  muted?: boolean;
  rate?: number;
  pitch?: number;
  slow?: boolean;
  preserveRawOffsets?: boolean;
  onWord?: (charIndex: number) => void;
  onEnd?: () => void;
}

export function speakText(
  rawText: string,
  lang: Language = 'en',
  options?: SpeakOptions,
) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options?.onEnd?.();
    return;
  }

  const sessionId = ++activeSessionId;
  clearKeepAlive();
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }

  const cleaned = options?.preserveRawOffsets ? rawText.trim() : cleanSpeechText(rawText);
  if (!cleaned) {
    updateRuntime({ speaking: false, paused: false, charIndex: -1 });
    options?.onEnd?.();
    return;
  }

  // Always remember last requested text so Replay works nicely
  updateRuntime({ lastText: rawText, lastLang: lang });

  if (options?.muted) {
    updateRuntime({ speaking: false, paused: false, text: '', charIndex: -1 });
    options?.onEnd?.();
    return;
  }

  const chunks = chunkTextWithOffsets(cleaned, 145);
  const voice = getBestVoice(lang);
  const baseRate = options?.slow ? 0.72 : (options?.rate ?? SPEED_MAP[currentPrefs.speed]);
  const pitch = options?.pitch ?? currentPrefs.pitch;

  updateRuntime({
    speaking: true,
    paused: false,
    text: cleaned,
    lang,
    charIndex: 0,
  });

  startKeepAlive();

  const speakChunk = (index: number) => {
    if (sessionId !== activeSessionId) return;
    if (index >= chunks.length) {
      clearKeepAlive();
      updateRuntime({ speaking: false, paused: false, charIndex: -1 });
      options?.onEnd?.();
      return;
    }

    const { chunk, offset } = chunks[index];
    const utterance = new SpeechSynthesisUtterance(chunk);
    utterance.lang = voice?.lang || (lang === 'hi' ? 'hi-IN' : 'en-IN');
    if (voice) utterance.voice = voice;
    utterance.rate = Math.max(0.55, Math.min(1.4, baseRate));
    utterance.pitch = Math.max(0.8, Math.min(1.3, pitch));

    if (options?.onWord) {
      utterance.onboundary = (event) => {
        if (sessionId !== activeSessionId) return;
        if (event.name === 'word') {
          const globalIdx = offset + event.charIndex;
          updateRuntime({ charIndex: globalIdx });
          options.onWord?.(globalIdx);
        }
      };
    }

    utterance.onend = () => {
      if (sessionId !== activeSessionId) return;
      speakChunk(index + 1);
    };
    utterance.onerror = () => {
      if (sessionId !== activeSessionId) return;
      clearKeepAlive();
      updateRuntime({ speaking: false, paused: false, charIndex: -1 });
      options?.onEnd?.();
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      clearKeepAlive();
      updateRuntime({ speaking: false, paused: false, charIndex: -1 });
      options?.onEnd?.();
    }
  };

  speakChunk(0);
}

export function speakSlowly(text: string, lang: Language = 'en', options?: Omit<SpeakOptions, 'slow'>) {
  speakText(text, lang, { ...options, slow: true });
}

export function speakSpellWord(word: string, lang: Language = 'en', options?: SpeakOptions) {
  const clean = word.trim();
  if (!clean) return;
  const letters = clean.split('').filter((ch) => /[a-zA-Z]/.test(ch));
  const phrase =
    lang === 'hi'
      ? `${clean}`
      : letters.length > 0 && letters.length <= 12
        ? `${clean}. Spelled: ${letters.join(', ')}. ${clean}!`
        : clean;
  speakText(phrase, lang, { ...options, rate: options?.rate ?? 0.78 });
}

export function pauseSpeaking() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      updateRuntime({ paused: true });
    }
  } catch {
    // ignore
  }
}

export function resumeSpeaking() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      updateRuntime({ paused: false });
    }
  } catch {
    // ignore
  }
}

export function togglePauseSpeaking() {
  if (runtimeState.paused) resumeSpeaking();
  else pauseSpeaking();
}

export function replayLastSpeech(muted = false, slow = false) {
  if (!runtimeState.lastText) return;
  speakText(runtimeState.lastText, runtimeState.lastLang, { muted, slow });
}

export function stopSpeaking() {
  activeSessionId += 1;
  clearKeepAlive();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  updateRuntime({ speaking: false, paused: false, charIndex: -1 });
}

interface SpeechRecLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous?: boolean;
  onresult: (e: {
    results: ArrayLike<{
      isFinal?: boolean;
      0: { transcript: string; confidence?: number };
    }>;
  }) => void;
  onend: () => void;
  onerror: (e: { error?: string }) => void;
  start: () => void;
  stop: () => void;
  abort?: () => void;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecLike;
    webkitSpeechRecognition?: new () => SpeechRecLike;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function canUseSpeechRecognition(): boolean {
  return Boolean(getSpeechRecognitionCtor());
}

function friendlyMicError(code?: string): string {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Please allow microphone access in your browser bar to use voice input.';
    case 'no-speech':
      return 'I did not hear anything yet. Tap the mic and speak clearly!';
    case 'audio-capture':
      return 'No microphone was found on this device.';
    case 'network':
      return 'Voice typing needs an internet connection right now.';
    case 'aborted':
      return '';
    default:
      return 'Could not hear clearly. Please try again!';
  }
}

export function startListening(
  lang: Language,
  onResult: (transcript: string) => void,
  onEnd?: () => void,
  onError?: (msg: string) => void,
  onInterim?: (transcript: string) => void,
): (() => void) | null {
  const Rec = getSpeechRecognitionCtor();
  if (!Rec) {
    onError?.('Voice input works best in Chrome, Edge, or Safari.');
    return null;
  }

  // Avoid microphone hearing the app's own voice
  stopSpeaking();

  const recognition = new Rec();
  recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
  recognition.interimResults = Boolean(onInterim);
  recognition.maxAlternatives = 1;

  let deliveredFinal = false;

  recognition.onresult = (e) => {
    let interimText = '';
    let finalText = '';
    for (let i = 0; i < e.results.length; i++) {
      const res = e.results[i];
      const t = res?.[0]?.transcript ?? '';
      if (res.isFinal === false) {
        interimText += t;
      } else {
        finalText += t;
      }
    }
    if (interimText && onInterim) {
      onInterim(interimText.trim());
    }
    if (finalText.trim()) {
      deliveredFinal = true;
      onResult(finalText.trim());
    }
  };

  recognition.onerror = (e) => {
    const msg = friendlyMicError(e.error);
    if (msg) onError?.(msg);
  };

  recognition.onend = () => {
    updateRuntime({ listening: false });
    onEnd?.();
  };

  try {
    updateRuntime({ listening: true });
    recognition.start();
  } catch {
    updateRuntime({ listening: false });
    onError?.('Could not start the microphone. Please try again.');
    return null;
  }

  return () => {
    updateRuntime({ listening: false });
    try {
      if (deliveredFinal) recognition.stop();
      else recognition.stop();
    } catch {
      try {
        recognition.abort?.();
      } catch {
        // ignore
      }
    }
  };
}
