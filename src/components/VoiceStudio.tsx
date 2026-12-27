import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AudioLines,
  CheckCircle2,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import {
  canUseSpeechRecognition,
  getAvailableVoices,
  getVoicePreferences,
  getVoiceRuntimeState,
  playCelebrationFanfare,
  playGentlePop,
  playSuccessChime,
  replayLastSpeech,
  speakSlowly,
  speakSpellWord,
  speakText,
  startListening,
  stopSpeaking,
  subscribeVoicePreferences,
  subscribeVoiceState,
  togglePauseSpeaking,
  updateVoicePreferences,
  type VoiceSpeed,
} from '@/src/lib/audio';
import type { Language } from '@/src/types';

export function useVoiceRuntime() {
  return useSyncExternalStore(subscribeVoiceState, getVoiceRuntimeState, getVoiceRuntimeState);
}

export function useVoicePrefs() {
  return useSyncExternalStore(subscribeVoicePreferences, getVoicePreferences, getVoicePreferences);
}

/** Animated compact floating control pill that appears whenever LittleBloom speaks aloud. */
export function VoiceControlBar({
  muted,
  onOpenSettings,
}: {
  muted: boolean;
  onOpenSettings: () => void;
}) {
  const rt = useVoiceRuntime();
  const visible = rt.speaking || rt.paused;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.96 }}
          transition={{ duration: 0.22 }}
          className="no-print fixed bottom-20 left-1/2 z-50 flex w-[min(94vw,520px)] -translate-x-1/2 items-center gap-2.5 rounded-full border border-black/10 bg-[#171717]/95 px-3.5 py-2 text-white shadow-2xl backdrop-blur-md md:bottom-6"
        >
          {/* Equalizer indicator */}
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
            <AudioLines className={`h-4 w-4 ${rt.paused ? 'opacity-50' : 'animate-pulse'}`} />
          </span>

          {/* Active spoken snippet */}
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-semibold text-white/95">
              {rt.text || 'Reading aloud…'}
            </div>
            <div className="text-[10px] text-white/60">
              {rt.paused ? 'Paused' : rt.lang === 'hi' ? 'Hindi voice active' : 'English voice active'}
            </div>
          </div>

          <button
            type="button"
            onClick={togglePauseSpeaking}
            aria-label={rt.paused ? 'Resume reading' : 'Pause reading'}
            title={rt.paused ? 'Resume' : 'Pause'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/12 text-white transition hover:bg-white/22"
          >
            {rt.paused ? <Play className="h-3.5 w-3.5 fill-current" /> : <Pause className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => replayLastSpeech(muted, true)}
            aria-label="Replay slowly"
            title="Replay slowly (Turtle speed)"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/12 text-xs font-bold text-white transition hover:bg-white/22"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={stopSpeaking}
            aria-label="Stop reading"
            title="Stop"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-500/85 text-white transition hover:bg-rose-500"
          >
            <Square className="h-3 w-3 fill-current" />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Voice settings"
            title="Voice Studio settings"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white"
          >
            <Settings2 className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Complete Voice Studio modal: EN & HI voice picker, speed, pitch, SFX, auto-read, phrase tests & mic check. */
export function VoiceSettingsModal({
  open,
  onClose,
  childName,
  language,
  muted,
  onToggleMute,
}: {
  open: boolean;
  onClose: () => void;
  childName: string;
  language: Language;
  muted: boolean;
  onToggleMute: () => void;
}) {
  const prefs = useVoicePrefs();
  const rt = useVoiceRuntime();
  const [micStatus, setMicStatus] = useState('');
  const [micTranscript, setMicTranscript] = useState('');
  const [listening, setListening] = useState(false);
  const stopListenRef = useRef<(() => void) | null>(null);

  const enVoices = useMemo(() => (open ? getAvailableVoices('en') : []), [open, rt.enVoiceName]);
  const hiVoices = useMemo(() => (open ? getAvailableVoices('hi') : []), [open, rt.hiVoiceName]);

  useEffect(() => {
    if (!open && stopListenRef.current) {
      stopListenRef.current();
      stopListenRef.current = null;
      setListening(false);
    }
  }, [open]);

  const toggleMicTest = () => {
    if (listening) {
      stopListenRef.current?.();
      stopListenRef.current = null;
      setListening(false);
      return;
    }
    setMicTranscript('');
    setMicStatus(language === 'hi' ? 'सुन रहे हैं... नमस्ते बोलें!' : 'Listening… say "Hello LittleBloom!"');
    setListening(true);
    stopListenRef.current = startListening(
      language,
      (finalText) => {
        setMicTranscript(finalText);
        setMicStatus('Awesome! Your microphone is crystal clear!');
        setListening(false);
        playCelebrationFanfare(muted);
      },
      () => setListening(false),
      (msg) => {
        setMicStatus(msg);
        setListening(false);
      },
      (interim) => setMicTranscript(interim),
    );
  };

  const speeds: { id: VoiceSpeed; label: string; sub: string; emoji: string }[] = [
    { id: 'slow', label: 'Slow', sub: '0.72× Phonics', emoji: '🐢' },
    { id: 'normal', label: 'Natural', sub: '0.90× Clear', emoji: '🌱' },
    { id: 'lively', label: 'Lively', sub: '1.06× Fast', emoji: '🚀' },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Voice Studio settings"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[28px] border border-black/10 bg-[#fbfaf7] p-5 text-[#182018] shadow-2xl sm:p-7"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-900">
                  <AudioLines className="h-3.5 w-3.5" />
                  Voice Studio
                </div>
                <h2 className="mt-2 font-display text-2xl font-medium">
                  Make every voice crystal clear
                </h2>
                <p className="text-xs text-[#636f65]">
                  Pick your favourite English &amp; Hindi voices, speaking speed, sound effects, and test your mic.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Voice Studio"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/[0.06] text-[#182018] transition hover:bg-black/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!rt.speechSupported && (
              <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-950">
                Your browser does not support read-aloud speech. Chrome, Edge, or Safari work best.
              </div>
            )}

            {/* Quick Mute + Auto-Read + SFX */}
            <div className="mt-5 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  onToggleMute();
                  if (muted) playGentlePop(false);
                }}
                className={`rounded-2xl border px-3 py-2.5 text-center text-xs font-bold transition ${
                  !muted ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-black/10 bg-white text-[#555]'
                }`}
              >
                <div>{muted ? '🔇 Muted' : '🔊 Sound On'}</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !prefs.soundEffects;
                  updateVoicePreferences({ soundEffects: next });
                  if (next) playSuccessChime(muted);
                }}
                className={`rounded-2xl border px-3 py-2.5 text-center text-xs font-bold transition ${
                  prefs.soundEffects ? 'border-indigo-300 bg-indigo-50 text-indigo-900' : 'border-black/10 bg-white text-[#555]'
                }`}
              >
                <div>{prefs.soundEffects ? '✨ Chimes On' : '✨ Chimes Off'}</div>
              </button>
              <button
                type="button"
                onClick={() => updateVoicePreferences({ autoRead: !prefs.autoRead })}
                className={`rounded-2xl border px-3 py-2.5 text-center text-xs font-bold transition ${
                  prefs.autoRead ? 'border-amber-300 bg-amber-50 text-amber-950' : 'border-black/10 bg-white text-[#555]'
                }`}
              >
                <div>{prefs.autoRead ? '📖 Auto-Read' : '📖 Manual'}</div>
              </button>
            </div>

            {/* Speaking Speed */}
            <div className="mt-5">
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-[#636f65]">
                Speaking Speed
              </div>
              <div className="grid grid-cols-3 gap-2">
                {speeds.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      updateVoicePreferences({ speed: s.id });
                      speakText(
                        language === 'hi' ? `नमस्ते ${childName}, यह मेरी गति है।` : `Hi ${childName}, I am reading at ${s.label} speed!`,
                        language,
                        { muted },
                      );
                    }}
                    className={`rounded-2xl border px-3 py-2.5 text-left transition ${
                      prefs.speed === s.id
                        ? 'border-[#171717] bg-[#171717] text-white shadow-sm'
                        : 'border-black/10 bg-white text-[#182018] hover:bg-[#f4f1eb]'
                    }`}
                  >
                    <div className="text-sm font-bold">
                      {s.emoji} {s.label}
                    </div>
                    <div className={`text-[10px] ${prefs.speed === s.id ? 'text-white/75' : 'text-[#636f65]'}`}>
                      {s.sub}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Pitch / Warmth */}
            <div className="mt-5 rounded-2xl border border-black/[0.08] bg-white p-3.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Voice Warmth &amp; Pitch</span>
                <span className="tabular-nums text-[#4f4273]">{prefs.pitch.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                min="0.88"
                max="1.22"
                step="0.02"
                value={prefs.pitch}
                onChange={(e) => updateVoicePreferences({ pitch: Number(e.target.value) })}
                className="mt-2 w-full accent-[#4f4273]"
                aria-label="Voice pitch"
              />
              <div className="mt-1 flex justify-between text-[10px] text-[#636f65]">
                <span>Calm &amp; Deep</span>
                <span>Warm (1.04)</span>
                <span>Bright &amp; Cheerful</span>
              </div>
            </div>

            {/* Voice Pickers */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-black/[0.08] bg-white p-3.5">
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="lb-en-voice" className="text-xs font-bold text-[#182018]">
                    English Voice
                  </label>
                  <button
                    type="button"
                    onClick={() => speakText(`Hello ${childName}! Ready to explore LittleBloom today?`, 'en', { muted })}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 hover:bg-emerald-100"
                  >
                    <Volume2 className="h-3 w-3" /> Test
                  </button>
                </div>
                <select
                  id="lb-en-voice"
                  value={prefs.enVoiceURI}
                  onChange={(e) => {
                    updateVoicePreferences({ enVoiceURI: e.target.value });
                    window.setTimeout(() => {
                      speakText(`Hello ${childName}! I am your new English voice.`, 'en', { muted });
                    }, 60);
                  }}
                  className="w-full rounded-xl border border-black/10 bg-[#fbfaf7] px-2.5 py-2 text-xs font-semibold outline-none focus:border-[#4f4273]"
                >
                  <option value="">Auto Best ({rt.enVoiceName})</option>
                  {enVoices.map((v) => (
                    <option key={v.uri} value={v.uri}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-2xl border border-black/[0.08] bg-white p-3.5">
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="lb-hi-voice" className="text-xs font-bold text-[#182018]">
                    Hindi Voice (हिंदी)
                  </label>
                  <button
                    type="button"
                    onClick={() => speakText(`नमस्ते ${childName}! आज हम मिलकर बहुत मज़े से सीखेंगे।`, 'hi', { muted })}
                    className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-800 hover:bg-indigo-100"
                  >
                    <Volume2 className="h-3 w-3" /> सुनें
                  </button>
                </div>
                <select
                  id="lb-hi-voice"
                  value={prefs.hiVoiceURI}
                  onChange={(e) => {
                    updateVoicePreferences({ hiVoiceURI: e.target.value });
                    window.setTimeout(() => {
                      speakText(`नमस्ते ${childName}! मैं आपकी नई हिंदी आवाज़ हूँ।`, 'hi', { muted });
                    }, 60);
                  }}
                  className="w-full rounded-xl border border-black/10 bg-[#fbfaf7] px-2.5 py-2 text-xs font-semibold outline-none focus:border-[#4f4273]"
                >
                  <option value="">Auto Best ({rt.hiVoiceName})</option>
                  {hiVoices.map((v) => (
                    <option key={v.uri} value={v.uri}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
                {hiVoices.length === 0 && (
                  <p className="mt-1.5 text-[10px] text-amber-800">
                    No dedicated Hindi voice installed on this device yet; browser fallback will be used.
                  </p>
                )}
              </div>
            </div>

            {/* Phrase Test Buttons */}
            <div className="mt-5">
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-[#636f65]">
                Try Voice Modes
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => speakText(`Welcome back, ${childName}! Let's play and learn together.`, 'en', { muted })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-xs font-bold hover:bg-[#f4f1eb]"
                >
                  <Volume2 className="h-3.5 w-3.5 text-emerald-600" /> English Greeting
                </button>
                <button
                  type="button"
                  onClick={() => speakSlowly('A for Apple. B for Ball. C for Cat.', 'en', { muted })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-xs font-bold hover:bg-[#f4f1eb]"
                >
                  <span>🐢</span> Slow Phonics
                </button>
                <button
                  type="button"
                  onClick={() => speakSpellWord('Rainbow', 'en', { muted })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-xs font-bold hover:bg-[#f4f1eb]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" /> Spell &ldquo;Rainbow&rdquo;
                </button>
                <button
                  type="button"
                  onClick={() => speakText('अ से अनार, आ से आम। शाबाश!', 'hi', { muted })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-xs font-bold hover:bg-[#f4f1eb]"
                >
                  <span>🇮🇳</span> हिंदी स्वर
                </button>
                <button
                  type="button"
                  onClick={stopSpeaking}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-100"
                >
                  <Square className="h-3 w-3 fill-current" /> Stop
                </button>
              </div>
            </div>

            {/* Live Microphone Check */}
            <div className="mt-5 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-emerald-950">Microphone Check</div>
                  <div className="text-[11px] text-emerald-900/75">
                    {canUseSpeechRecognition()
                      ? 'Tap the mic and say a word to test voice input.'
                      : 'Voice input requires Chrome, Edge, or Safari.'}
                  </div>
                </div>
                {canUseSpeechRecognition() && (
                  <button
                    type="button"
                    onClick={toggleMicTest}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
                      listening
                        ? 'animate-pulse bg-rose-500 text-white'
                        : 'bg-[#171717] text-white hover:bg-[#2c2c2b]'
                    }`}
                  >
                    {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                    <span>{listening ? 'Stop Mic' : 'Test Mic'}</span>
                  </button>
                )}
              </div>
              {micStatus && <p className="mt-2.5 text-xs font-semibold text-emerald-900">{micStatus}</p>}
              {micTranscript && (
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#182018] shadow-sm">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Heard: &ldquo;{micTranscript}&rdquo;</span>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Child-friendly "Read / Say It!" mic practice helper for stories & vocabulary. */
export function VoicePracticeButton({
  targetText,
  lang,
  muted,
  onSuccess,
}: {
  targetText: string;
  lang: Language;
  muted: boolean;
  onSuccess?: () => void;
}) {
  const [listening, setListening] = useState(false);
  const [feedback, setFeedback] = useState('');
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      stopRef.current?.();
    };
  }, []);

  if (!canUseSpeechRecognition()) return null;

  const normalize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const handleToggle = () => {
    if (listening) {
      stopRef.current?.();
      stopRef.current = null;
      setListening(false);
      return;
    }
    setFeedback('');
    setListening(true);
    stopRef.current = startListening(
      lang,
      (transcript) => {
        setListening(false);
        const targetWords = normalize(targetText).split(' ').filter(Boolean);
        const heardWords = new Set(normalize(transcript).split(' ').filter(Boolean));
        const matched = targetWords.filter((w) => heardWords.has(w)).length;
        const ratio = targetWords.length > 0 ? matched / targetWords.length : 0;

        if (ratio >= 0.45) {
          playSuccessChime(muted);
          setFeedback(`Wonderful reading! You said: "${transcript}"`);
          onSuccess?.();
        } else {
          setFeedback(`Nice try! I heard "${transcript}". Tap Slow to hear it again.`);
        }
      },
      () => setListening(false),
      (msg) => {
        setListening(false);
        setFeedback(msg);
      },
      (interim) => setFeedback(`Listening: "${interim}"`),
    );
  };

  return (
    <div className="inline-flex flex-col items-center gap-1.5">
      <button
        type="button"
        onClick={handleToggle}
        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold shadow-sm transition ${
          listening
            ? 'animate-pulse bg-rose-500 text-white'
            : 'border border-indigo-200 bg-indigo-50 text-indigo-900 hover:bg-indigo-100'
        }`}
      >
        {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
        <span>{listening ? 'Stop Mic' : lang === 'hi' ? 'बोलकर पढ़ें' : 'Say It!'}</span>
      </button>
      {feedback && (
        <span className="max-w-xs text-center text-[11px] font-semibold text-indigo-900 dark:text-indigo-200">
          {feedback}
        </span>
      )}
    </div>
  );
}
