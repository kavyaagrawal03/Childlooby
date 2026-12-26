import type { Language } from '@/src/types';

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(freq: number, duration = 0.22, type: OscillatorType = 'sine', muted = false) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration + 0.02);
}

export function playSuccessChime(muted = false) {
  if (muted) return;
  playTone(523.25, 0.16, 'triangle', muted);
  setTimeout(() => playTone(659.25, 0.18, 'triangle', muted), 110);
  setTimeout(() => playTone(783.99, 0.28, 'triangle', muted), 220);
}

export function playGentlePop(muted = false) {
  if (muted) return;
  playTone(440, 0.09, 'sine', muted);
}

export function playTryAgainTone(muted = false) {
  if (muted) return;
  playTone(320, 0.16, 'sine', muted);
  setTimeout(() => playTone(265, 0.22, 'sine', muted), 120);
}

export function speakText(
  text: string,
  lang: Language = 'en',
  options?: {
    muted?: boolean;
    rate?: number;
    onWord?: (charIndex: number) => void;
    onEnd?: () => void;
  },
) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options?.onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  if (options?.muted) {
    options?.onEnd?.();
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
  utterance.rate = options?.rate ?? 0.9;
  utterance.pitch = 1.06;
  if (options?.onWord) {
    utterance.onboundary = (event) => {
      if (event.name === 'word') {
        options.onWord?.(event.charIndex);
      }
    };
  }
  utterance.onend = () => options?.onEnd?.();
  utterance.onerror = () => options?.onEnd?.();
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function canUseSpeechRecognition(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function startListening(
  lang: Language,
  onResult: (transcript: string) => void,
  onEnd?: () => void,
  onError?: (msg: string) => void,
): (() => void) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onend: () => void;
      onerror: (e: { error?: string }) => void;
      start: () => void;
      stop: () => void;
    };
    webkitSpeechRecognition?: new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onend: () => void;
      onerror: (e: { error?: string }) => void;
      start: () => void;
      stop: () => void;
    };
  };
  const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Rec) {
    onError?.('Voice input is not supported in this browser.');
    return null;
  }
  const recognition = new Rec();
  recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onresult = (e) => {
    const transcript = e.results?.[0]?.[0]?.transcript;
    if (transcript) onResult(transcript);
  };
  recognition.onerror = (e) => {
    onError?.(e.error ? `Voice input stopped (${e.error}).` : 'Could not hear clearly. Please try again.');
  };
  recognition.onend = () => onEnd?.();
  try {
    recognition.start();
  } catch {
    onError?.('Could not start microphone.');
  }
  return () => {
    try {
      recognition.stop();
    } catch {
      // ignore
    }
  };
}
