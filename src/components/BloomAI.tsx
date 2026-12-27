import { useEffect, useRef, useState } from 'react';
import { Loader2, Mic, MicOff, Send, ShieldAlert, Sparkles, Square, Volume2, WifiOff } from 'lucide-react';
import { matchOfflineBloom } from '@/src/data/curriculum';
import { canUseSpeechRecognition, speakSlowly, speakText, startListening, stopSpeaking } from '@/src/lib/audio';
import { useOnlineStatus } from '@/src/hooks/useOnlineStatus';
import { GlassCard } from '@/src/components/UI';
import type { BloomMessage, LittleBloomState } from '@/src/types';

const SUGGESTIONS = {
  en: [
    'Why do rainbows appear?',
    'How do plants grow?',
    'Help me add 2 + 3 with apples',
    'Tell me a tiny story about a star',
    'What are the 5 vowels?',
  ],
  hi: [
    'इंद्रधनुष कैसे बनता है?',
    'पौधे कैसे बड़े होते हैं?',
    '2 और 3 जोड़ना सिखाओ',
    'भारत का राष्ट्रीय पक्षी कौन है?',
  ],
};

export function BloomAI({
  state,
  onAppendChat,
}: {
  state: LittleBloomState;
  onAppendChat: (msg: BloomMessage) => void;
}) {
  const isOnline = useOnlineStatus();
  const lang = state.profile.language;
  const muted = state.settings.soundMuted;

  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'chat' | 'hint' | 'story' | 'practice' | 'pronounce' | 'revision'>('chat');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [listening, setListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const stopListenRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      stopListenRef.current?.();
    };
  }, []);

  if (!state.settings.aiEnabled) {
    return (
      <GlassCard className="mx-auto max-w-xl space-y-3 p-8 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-amber-500" />
        <h2 className="font-display text-2xl font-medium text-[var(--ink)]">Bloomy AI is paused</h2>
        <p className="text-sm text-[var(--ink-3)]">
          A parent has turned off Bloomy AI teacher in the Parent Hub. You can still enjoy all lessons, stories, games, and worksheets!
        </p>
      </GlassCard>
    );
  }

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    setError('');
    setInput('');

    const userMsg: BloomMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toISOString(),
    };
    onAppendChat(userMsg);

    // Offline mode: explicitly labeled saved garden help
    if (!isOnline) {
      const offlineText = matchOfflineBloom(text, lang);
      const reply: BloomMessage = {
        id: `b-${Date.now() + 1}`,
        role: 'bloom',
        text: offlineText,
        source: 'offline',
        timestamp: new Date().toISOString(),
      };
      onAppendChat(reply);
      speakText(offlineText, lang, { muted });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/bloom/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          childName: state.profile.name,
          age: state.profile.age,
          level: state.profile.level,
          currentClass: state.profile.currentClass,
          mode,
          language: lang,
          history: state.bloomChat.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || `Request failed (${response.status})`);
      }
      const reply: BloomMessage = {
        id: `b-${Date.now() + 1}`,
        role: 'bloom',
        text: data.reply,
        source: 'ai',
        timestamp: new Date().toISOString(),
      };
      onAppendChat(reply);
      speakText(data.reply, lang, { muted });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach Bloom AI right now.');
    } finally {
      setLoading(false);
    }
  };

  const toggleMic = () => {
    if (listening) {
      stopListenRef.current?.();
      stopListenRef.current = null;
      setListening(false);
      setInterimText('');
      return;
    }
    setListening(true);
    setInterimText('');
    setError('');
    stopListenRef.current = startListening(
      lang,
      (transcript) => {
        setListening(false);
        setInterimText('');
        void sendMessage(transcript);
      },
      () => {
        setListening(false);
        setInterimText('');
      },
      (msg) => {
        setListening(false);
        setInterimText('');
        setError(msg);
      },
      (interim) => {
        setInterimText(interim);
        setInput(interim);
      },
    );
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-2xl shadow-md">
            🌱
          </div>
          <div>
            <h1 className="font-display text-3xl font-medium text-[var(--ink)]">Bloomy AI Teacher</h1>
            <p className="text-xs text-[var(--ink-3)]">
              Kind, simple answers in {lang === 'hi' ? 'Hindi' : 'English'} · Child-safe & hint-first
            </p>
          </div>
        </div>
        {!isOnline && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-900">
            <WifiOff className="h-3.5 w-3.5" />
            Offline garden help active
          </div>
        )}
      </div>

      {/* Tutor Mode Chips */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {([
          { id: 'chat', label: 'Explain' },
          { id: 'hint', label: 'Give Hint' },
          { id: 'story', label: 'Tell Story' },
          { id: 'practice', label: 'Practice Qs' },
          { id: 'pronounce', label: 'Pronounce' },
          { id: 'revision', label: 'Revision Idea' },
        ] as const).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setMode(item.id)}
            className={`whitespace-nowrap shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              mode === item.id
                ? 'bg-[var(--dock)] text-[var(--dock-ink)] shadow-sm'
                : 'border border-[var(--line)] bg-[var(--panel)] text-[var(--ink-2)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Prompt Suggestions */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {(lang === 'hi' ? SUGGESTIONS.hi : SUGGESTIONS.en).map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => void sendMessage(chip)}
            className="whitespace-nowrap shrink-0 rounded-full border border-[var(--line)] bg-[var(--panel-strong)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] transition hover:-translate-y-0.5 hover:shadow-sm"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Chat Thread */}
      <GlassCard className="flex min-h-[360px] flex-col justify-between p-4 sm:p-6">
        <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
          {state.bloomChat.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Sparkles className="h-8 w-8 text-emerald-600" />
              <h2 className="mt-2 font-display text-xl font-medium text-[var(--ink)]">
                Hi {state.profile.name}! What are you curious about today?
              </h2>
              <p className="mt-1 max-w-sm text-xs text-[var(--ink-3)]">
                Ask about animals, numbers, letters, rainbows, or ask Bloomy for a tiny bedtime story.
              </p>
            </div>
          )}

          {state.bloomChat.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[82%] rounded-3xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-[var(--dock)] text-[var(--dock-ink)]'
                    : 'border border-[var(--line)] bg-white text-[#182018] shadow-sm dark:bg-white/95'
                }`}
              >
                <p className="whitespace-pre-line">{m.text}</p>
                {m.role === 'bloom' && (
                  <div className="mt-2 flex items-center justify-between gap-3 text-[10px] font-bold text-slate-500">
                    <span>{m.source === 'offline' ? 'Saved offline guide' : 'Bloomy Teacher'}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => speakText(m.text, lang, { muted })}
                        className="inline-flex items-center gap-1 text-emerald-700 hover:underline"
                      >
                        <Volume2 className="h-3 w-3" /> Read
                      </button>
                      <button
                        type="button"
                        onClick={() => speakSlowly(m.text, lang, { muted })}
                        className="inline-flex items-center gap-1 text-indigo-700 hover:underline"
                      >
                        🐢 Slow
                      </button>
                      <button
                        type="button"
                        onClick={stopSpeaking}
                        className="inline-flex items-center text-slate-500 hover:text-rose-600"
                        aria-label="Stop reading"
                      >
                        <Square className="h-2.5 w-2.5 fill-current" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-3)]">
              <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
              Bloomy is thinking gently…
            </div>
          )}
        </div>

        {listening && (
          <div className="mt-2 flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-800">
            <Mic className="h-3.5 w-3.5 animate-pulse" />
            <span>{interimText ? `Hearing: "${interimText}"` : lang === 'hi' ? 'सुन रहे हैं...' : 'Listening… speak clearly!'}</span>
          </div>
        )}

        {error && (
          <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-800">
            {error}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="mt-4 flex items-center gap-2 border-t border-[var(--line)] pt-3"
        >
          {canUseSpeechRecognition() && (
            <button
              type="button"
              onClick={toggleMic}
              aria-label={listening ? 'Stop listening' : 'Speak to Bloom'}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition ${
                listening ? 'bg-rose-500 text-white animate-pulse' : 'border border-[var(--line)] bg-white text-[#182018]'
              }`}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
          )}
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={lang === 'hi' ? 'ब्लूमी से कुछ पूछें...' : 'Ask Bloomy a question...'}
            className="h-11 flex-1 rounded-full border border-[var(--line)] bg-white/90 px-4 text-sm font-medium text-[#182018] outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-45"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </GlassCard>
    </div>
  );
}
