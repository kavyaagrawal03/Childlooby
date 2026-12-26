import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Eraser,
  Minus,
  Music,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  ALPHABET_DATA,
  CALENDAR_DAYS,
  COMPUTER_TOPICS,
  CVC_WORDS,
  GK_TOPICS,
  HINDI_LETTERS,
  HINDI_WORDS,
  LIFE_SKILLS,
  SAFE_EXPERIMENTS,
  SCIENCE_TOPICS,
  SEASONS_LIST,
  SIGHT_WORDS,
  VOCAB_CATEGORIES,
} from '@/src/data/curriculum';
import { playGentlePop, playSuccessChime, playTone, speakText } from '@/src/lib/audio';
import { PillTabs, GlassCard } from '@/src/components/UI';
import type { AcademySubject, Language, LittleBloomState } from '@/src/types';

const XYLOPHONE_NOTES = [
  { note: 'C', label: 'Do', freq: 261.63, color: '#fb7185' },
  { note: 'D', label: 'Re', freq: 293.66, color: '#fb923c' },
  { note: 'E', label: 'Mi', freq: 329.63, color: '#facc15' },
  { note: 'F', label: 'Fa', freq: 349.23, color: '#4ade80' },
  { note: 'G', label: 'Sol', freq: 392.0, color: '#38bdf8' },
  { note: 'A', label: 'La', freq: 440.0, color: '#818cf8' },
  { note: 'B', label: 'Ti', freq: 493.88, color: '#c084fc' },
  { note: 'C5', label: 'Do+', freq: 523.25, color: '#f472b6' },
];

const PAINT_COLORS = ['#182018', '#e11d48', '#f59e0b', '#10b981', '#2563eb', '#7c3aed', '#ec4899'];

export function AcademyView({
  state,
  subject,
  onChangeSubject,
  onMarkLessonDone,
  onSaveDrawing,
  onDeleteDrawing,
}: {
  state: LittleBloomState;
  subject: AcademySubject;
  onChangeSubject: (s: AcademySubject) => void;
  onMarkLessonDone: (lessonId: string, subject: AcademySubject, title: string, stars?: number, mins?: number) => void;
  onSaveDrawing: (title: string, dataUrl: string) => void;
  onDeleteDrawing: (id: string) => void;
}) {
  const lang = state.profile.language;
  const muted = state.settings.soundMuted;

  const tabs: { id: AcademySubject; label: string }[] = [
    { id: 'english', label: lang === 'hi' ? 'अंग्रेज़ी' : 'English' },
    { id: 'hindi', label: 'हिंदी' },
    { id: 'maths', label: lang === 'hi' ? 'गणित' : 'Maths' },
    { id: 'science', label: lang === 'hi' ? 'विज्ञान' : 'Science' },
    { id: 'gk', label: lang === 'hi' ? 'सामान्य ज्ञान' : 'GK' },
    { id: 'computer', label: lang === 'hi' ? 'कंप्यूटर' : 'Computer' },
    { id: 'creativity', label: lang === 'hi' ? 'कला' : 'Creativity' },
    { id: 'lifeskills', label: lang === 'hi' ? 'जीवन कौशल' : 'Life Skills' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-medium text-[var(--ink)]">
            {lang === 'hi' ? 'लर्निंग अकादमी' : 'Learning Academy'}
          </h1>
          <p className="text-sm text-[var(--ink-3)]">
            Tap any card to hear pronunciation, play with objects, and earn stars.
          </p>
        </div>
        <PillTabs items={tabs} value={subject} onChange={onChangeSubject} layoutId="academy-tabs" />
      </div>

      {subject === 'english' && (
        <EnglishAcademy
          lang={lang}
          muted={muted}
          completedLessons={state.completedLessons}
          onComplete={(id, title) => onMarkLessonDone(id, 'english', title, 2, 2)}
        />
      )}
      {subject === 'hindi' && (
        <HindiAcademy
          muted={muted}
          completed={state.completedLessons}
          onComplete={(id, title) => onMarkLessonDone(id, 'hindi', title, 2, 2)}
        />
      )}
      {subject === 'maths' && (
        <div className="space-y-5">
          <MathsAcademy
            muted={muted}
            onComplete={(id, title) => onMarkLessonDone(id, 'maths', title, 3, 3)}
          />
          <CalendarSeasonsCard muted={muted} />
        </div>
      )}
      {subject === 'science' && (
        <div className="space-y-5">
          <InfoAcademy
            items={SCIENCE_TOPICS}
            prefix="sci"
            subject="science"
            lang={lang}
            muted={muted}
            completed={state.completedLessons}
            onComplete={(id, title) => onMarkLessonDone(id, 'science', title, 2, 2)}
          />
          <SafeExperimentsCard muted={muted} />
        </div>
      )}
      {subject === 'gk' && (
        <InfoAcademy
          items={GK_TOPICS}
          prefix="gk"
          subject="gk"
          lang={lang}
          muted={muted}
          completed={state.completedLessons}
          onComplete={(id, title) => onMarkLessonDone(id, 'gk', title, 2, 2)}
        />
      )}
      {subject === 'computer' && (
        <InfoAcademy
          items={COMPUTER_TOPICS}
          prefix="comp"
          subject="computer"
          lang={lang}
          muted={muted}
          completed={state.completedLessons}
          onComplete={(id, title) => onMarkLessonDone(id, 'computer', title, 2, 2)}
        />
      )}
      {subject === 'creativity' && (
        <CreativityAcademy
          muted={muted}
          drawings={state.drawings}
          onSaveDrawing={onSaveDrawing}
          onDeleteDrawing={onDeleteDrawing}
        />
      )}
      {subject === 'lifeskills' && (
        <LifeSkillsAcademy
          lang={lang}
          muted={muted}
          completed={state.completedLessons}
          onComplete={(id, title) => onMarkLessonDone(id, 'lifeskills', title, 3, 2)}
        />
      )}
    </div>
  );
}

/* ── A. English Academy (Full A–Z + CVC + Sight + Vocab) ── */
function EnglishAcademy({
  lang,
  muted,
  completedLessons,
  onComplete,
}: {
  lang: Language;
  muted: boolean;
  completedLessons: string[];
  onComplete: (id: string, title: string) => void;
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [quizResult, setQuizResult] = useState<string | null>(null);
  const active = ALPHABET_DATA[selectedIdx];
  const lessonId = `alpha-${active.letter}`;
  const isDone = completedLessons.includes(lessonId);

  const speakLetter = (entry = active) => {
    speakText(
      lang === 'hi'
        ? `${entry.letter} से ${entry.wordHi}। ${entry.sentenceHi}`
        : `${entry.letter} is for ${entry.word}. ${entry.sentence}`,
      lang,
      { muted },
    );
  };

  return (
    <div className="space-y-6">
      {/* Selected A–Z Hero Stage */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div
          className="rounded-[var(--r-xl)] p-6 shadow-md lg:col-span-5"
          style={{ backgroundColor: active.color, color: '#182018' }}
        >
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-white/75 px-3 py-1 text-xs font-bold">
              {active.isVowel ? 'Vowel ✨' : 'Consonant'}
            </span>
            <button
              type="button"
              onClick={() => speakLetter()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#182018] px-3.5 py-2 text-xs font-semibold text-white transition hover:scale-105"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Listen
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div>
              <div className="font-display text-7xl font-semibold leading-none">
                {active.letter}
                <span className="ml-2 text-5xl font-normal opacity-65">
                  {active.letter.toLowerCase()}
                </span>
              </div>
              <div className="mt-2 text-2xl font-bold">{active.word}</div>
              <div className="text-sm font-semibold opacity-70">
                {active.wordHi} · {active.phonics}
              </div>
            </div>
            <motion.div
              key={active.letter}
              initial={{ scale: 0.7, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              className="text-7xl select-none"
            >
              {active.emoji}
            </motion.div>
          </div>

          <p className="mt-4 rounded-2xl bg-white/75 p-3.5 text-sm font-medium leading-snug">
            {lang === 'hi' ? active.sentenceHi : active.sentence}
          </p>

          {/* Mini Letter Quiz */}
          <div className="mt-4">
            <div className="text-xs font-bold uppercase tracking-wider opacity-70">
              Quick Mini-Game: Which starts with {active.letter}?
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {active.quizOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    if (opt === active.word) {
                      playSuccessChime(muted);
                      setQuizResult('Yay! You got it right! ⭐');
                      onComplete(lessonId, `Letter ${active.letter} — ${active.word}`);
                    } else {
                      playGentlePop(muted);
                      setQuizResult(`Hint: Listen for the "${active.phonics}" sound.`);
                    }
                  }}
                  className="rounded-xl bg-white/90 py-2 text-xs font-bold text-[#182018] shadow-sm transition hover:bg-white"
                >
                  {opt}
                </button>
              ))}
            </div>
            {quizResult && (
              <div className="mt-2.5 flex items-center justify-between text-xs font-bold">
                <span>{quizResult}</span>
                {isDone && <CheckCircle2 className="h-4 w-4 text-emerald-700" />}
              </div>
            )}
          </div>
        </div>

        {/* Full A–Z Tap Grid */}
        <GlassCard className="lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-medium text-[var(--ink)]">
              Interactive A–Z Garden
            </h2>
            <span className="text-xs font-semibold text-[var(--ink-3)]">
              {completedLessons.filter((id) => id.startsWith('alpha-')).length} / 26 explored
            </span>
          </div>
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-7 md:grid-cols-9">
            {ALPHABET_DATA.map((entry, idx) => {
              const selected = idx === selectedIdx;
              const done = completedLessons.includes(`alpha-${entry.letter}`);
              return (
                <button
                  key={entry.letter}
                  type="button"
                  onClick={() => {
                    setSelectedIdx(idx);
                    setQuizResult(null);
                    playGentlePop(muted);
                    speakLetter(entry);
                  }}
                  className={`relative flex aspect-square flex-col items-center justify-center rounded-2xl border text-lg font-bold transition ${
                    selected
                      ? 'scale-105 border-[var(--ink)] bg-[var(--dock)] text-[var(--dock-ink)] shadow-md'
                      : entry.isVowel
                        ? 'border-emerald-400/40 bg-emerald-50/70 text-[#182018] hover:scale-105 dark:bg-emerald-950/40 dark:text-emerald-200'
                        : 'border-[var(--line)] bg-white/70 text-[var(--ink)] hover:scale-105 dark:bg-white/[0.05]'
                  }`}
                >
                  <span>{entry.letter}</span>
                  {done && (
                    <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-emerald-500" />
                  )}
                </button>
              );
            })}
          </div>
        </GlassCard>
      </div>

      {/* CVC Words & Sight Words */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <GlassCard>
          <h3 className="font-display text-xl font-medium text-[var(--ink)]">Three-Letter CVC Words</h3>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {CVC_WORDS.map((c) => (
              <button
                key={c.word}
                type="button"
                onClick={() => speakText(`${c.sound}. ${c.word}`, lang, { muted })}
                className="flex flex-col items-center rounded-2xl border border-[var(--line)] bg-white/60 p-3 transition hover:-translate-y-0.5 hover:bg-white dark:bg-white/[0.04]"
              >
                <span className="text-3xl">{c.emoji}</span>
                <span className="mt-1 text-sm font-extrabold tracking-widest text-[var(--ink)]">{c.word}</span>
                <span className="text-[11px] text-[var(--ink-3)]">{c.hi}</span>
              </button>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <h3 className="font-display text-xl font-medium text-[var(--ink)]">Sight Words & Sentences</h3>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {SIGHT_WORDS.map((sw) => (
              <button
                key={sw.word}
                type="button"
                onClick={() => speakText(`${sw.word}. ${sw.example}`, 'en', { muted })}
                className="rounded-2xl border border-[var(--line)] bg-white/60 p-3 text-left transition hover:bg-white dark:bg-white/[0.04]"
              >
                <div className="text-base font-extrabold text-indigo-700 dark:text-indigo-300">{sw.word}</div>
                <div className="mt-0.5 text-[11px] text-[var(--ink-3)]">{sw.example}</div>
              </button>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Picture Vocabulary */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {VOCAB_CATEGORIES.map((cat) => (
          <GlassCard key={cat.title}>
            <h3 className="font-display text-lg font-medium text-[var(--ink)]">
              {lang === 'hi' ? cat.titleHi : cat.title}
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {cat.items.map((item) => (
                <button
                  key={item.word}
                  type="button"
                  onClick={() => speakText(lang === 'hi' ? item.hi : item.word, lang, { muted })}
                  className="flex items-center gap-2 rounded-xl border border-[var(--line)] bg-white/60 px-2.5 py-2 text-left transition hover:bg-white dark:bg-white/[0.04]"
                >
                  <span className="text-xl">{item.emoji}</span>
                  <div>
                    <div className="text-xs font-bold text-[var(--ink)]">{item.word}</div>
                    <div className="text-[10px] text-[var(--ink-3)]">{item.hi}</div>
                  </div>
                </button>
              ))}
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

/* ── B. Mathematics Academy (Interactive Object Addition + Tracing Canvas) ── */
function MathsAcademy({
  muted,
  onComplete,
}: {
  muted: boolean;
  onComplete: (id: string, title: string) => void;
}) {
  const [groupA, setGroupA] = useState(2);
  const [groupB, setGroupB] = useState(1);
  const [op, setOp] = useState<'+' | '-'>('+');
  const [guessMsg, setGuessMsg] = useState('');
  const answer = op === '+' ? groupA + groupB : Math.max(0, groupA - groupB);

  // Number Tracing Canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [traceNum, setTraceNum] = useState(1);
  const drawing = useRef(false);

  const clearTrace = () => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
  };

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const options = Array.from(new Set([answer, answer + 1, Math.max(0, answer - 1), answer + 2]))
    .slice(0, 4)
    .sort((a, b) => a - b);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Interactive Visual Apple Arithmetic */}
      <GlassCard className="lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-medium text-[var(--ink)]">
              Apple Basket Maths
            </h2>
            <p className="text-xs text-[var(--ink-3)]">Add or remove apples and count them all together.</p>
          </div>
          <div className="flex gap-1 rounded-full bg-black/[0.05] p-1 dark:bg-white/10">
            {(['+', '-'] as const).map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => {
                  setOp(sym);
                  if (sym === '-' && groupB > groupA) setGroupB(groupA);
                  setGuessMsg('');
                }}
                className={`rounded-full px-3.5 py-1 text-sm font-bold ${
                  op === sym ? 'bg-[var(--dock)] text-[var(--dock-ink)]' : 'text-[var(--ink-3)]'
                }`}
              >
                {sym === '+' ? 'Add +' : 'Take −'}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 items-center gap-4 rounded-3xl border border-[var(--line)] bg-amber-50/60 p-5 sm:grid-cols-[1fr_auto_1fr] dark:bg-amber-950/20">
          <div className="text-center">
            <div className="flex min-h-[72px] flex-wrap items-center justify-center gap-1.5 text-3xl">
              {Array.from({ length: groupA }).map((_, i) => (
                <span key={i}>🍎</span>
              ))}
            </div>
            <div className="mt-2 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setGroupA((n) => Math.max(1, n - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm"
              >
                <Minus className="h-4 w-4 text-[#182018]" />
              </button>
              <span className="w-8 font-display text-2xl font-bold tabular-nums text-[var(--ink)]">{groupA}</span>
              <button
                type="button"
                onClick={() => setGroupA((n) => Math.min(8, n + 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm"
              >
                <Plus className="h-4 w-4 text-[#182018]" />
              </button>
            </div>
          </div>

          <div className="text-center font-display text-4xl font-bold text-emerald-700 dark:text-emerald-400">
            {op}
          </div>

          <div className="text-center">
            <div className="flex min-h-[72px] flex-wrap items-center justify-center gap-1.5 text-3xl">
              {Array.from({ length: groupB }).map((_, i) => (
                <span key={i} className={op === '-' ? 'opacity-50' : ''}>
                  {op === '-' ? '🍏' : '🍎'}
                </span>
              ))}
            </div>
            <div className="mt-2 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setGroupB((n) => Math.max(0, n - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm"
              >
                <Minus className="h-4 w-4 text-[#182018]" />
              </button>
              <span className="w-8 font-display text-2xl font-bold tabular-nums text-[var(--ink)]">{groupB}</span>
              <button
                type="button"
                onClick={() => setGroupB((n) => Math.min(op === '-' ? groupA : 6, n + 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm"
              >
                <Plus className="h-4 w-4 text-[#182018]" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <div className="text-sm font-bold text-[var(--ink)]">
            How many apples are left? Tap the answer:
          </div>
          <div className="mt-3 grid grid-cols-4 gap-3">
            {options.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  if (n === answer) {
                    playSuccessChime(muted);
                    speakText(`Awesome! ${groupA} ${op === '+' ? 'plus' : 'minus'} ${groupB} equals ${answer}.`, 'en', { muted });
                    setGuessMsg(`Spot on! The answer is ${answer} ⭐`);
                    onComplete('maths-apples', 'Apple Basket Maths');
                  } else {
                    playGentlePop(muted);
                    setGuessMsg('Almost! Try counting each apple slowly.');
                  }
                }}
                className="rounded-2xl border border-[var(--line)] bg-white/85 py-3.5 font-display text-2xl font-bold tabular-nums text-[#182018] shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-50"
              >
                {n}
              </button>
            ))}
          </div>
          {guessMsg && (
            <p className="mt-3 text-sm font-bold text-emerald-700 dark:text-emerald-400">{guessMsg}</p>
          )}
        </div>
      </GlassCard>

      {/* Number Tracing Pad */}
      <GlassCard className="lg:col-span-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-medium text-[var(--ink)]">Number Tracing</h2>
            <p className="text-xs text-[var(--ink-3)]">Trace with your finger or mouse</p>
          </div>
          <button
            type="button"
            onClick={clearTrace}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-white/75 px-3 py-1.5 text-xs font-semibold text-[#182018]"
          >
            <Eraser className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>

        <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-1">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => {
                setTraceNum(num);
                clearTrace();
                speakText(String(num), 'en', { muted });
              }}
              className={`h-9 w-9 shrink-0 rounded-xl text-sm font-bold tabular-nums transition ${
                traceNum === num
                  ? 'bg-[var(--dock)] text-[var(--dock-ink)]'
                  : 'border border-[var(--line)] bg-white/60 text-[var(--ink)]'
              }`}
            >
              {num}
            </button>
          ))}
        </div>

        <div className="relative mt-3 h-60 w-full overflow-hidden rounded-3xl border-2 border-dashed border-[var(--line-strong)] bg-white">
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-[170px] font-bold text-slate-200 select-none">
            {traceNum}
          </div>
          <canvas
            ref={canvasRef}
            width={400}
            height={280}
            className="relative z-10 h-full w-full touch-none"
            onPointerDown={(e) => {
              drawing.current = true;
              const ctx = e.currentTarget.getContext('2d');
              if (!ctx) return;
              const p = getPos(e);
              ctx.strokeStyle = '#10b981';
              ctx.lineWidth = 14;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
            }}
            onPointerMove={(e) => {
              if (!drawing.current) return;
              const ctx = e.currentTarget.getContext('2d');
              if (!ctx) return;
              const p = getPos(e);
              ctx.lineTo(p.x, p.y);
              ctx.stroke();
            }}
            onPointerUp={() => {
              drawing.current = false;
            }}
            onPointerLeave={() => {
              drawing.current = false;
            }}
          />
        </div>
      </GlassCard>
    </div>
  );
}

/* ── C & D. Science & GK Topic Explorers ── */
function InfoAcademy({
  items,
  prefix,
  subject,
  lang,
  muted,
  completed,
  onComplete,
}: {
  items: { id: string; title: string; titleHi: string; emoji: string; fact: string; factHi: string }[];
  prefix: string;
  subject: AcademySubject;
  lang: Language;
  muted: boolean;
  completed: string[];
  onComplete: (id: string, title: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => {
        const done = completed.includes(item.id) || completed.includes(`${prefix}-${item.id}`);
        return (
          <GlassCard key={item.id} className="flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-start justify-between">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-black/[0.04] text-3xl dark:bg-white/10">
                  {item.emoji}
                </span>
                {done && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
              </div>
              <h3 className="mt-3 font-display text-xl font-medium text-[var(--ink)]">
                {lang === 'hi' ? item.titleHi : item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-2)]">
                {lang === 'hi' ? item.factHi : item.fact}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  speakText(lang === 'hi' ? `${item.titleHi}. ${item.factHi}` : `${item.title}. ${item.fact}`, lang, { muted })
                }
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--line)] bg-white/75 py-2 text-xs font-bold text-[#182018]"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Listen
              </button>
              <button
                type="button"
                onClick={() => {
                  playSuccessChime(muted);
                  onComplete(item.id, `${subject.toUpperCase()}: ${item.title}`);
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--dock)] py-2 text-xs font-bold text-[var(--dock-ink)]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {done ? 'Reviewed' : 'Got it +2⭐'}
              </button>
            </div>
          </GlassCard>
        );
      })}
    </div>
  );
}

/* ── E. Creativity Studio (Canvas Drawing Pad + Xylophone + Saved Gallery) ── */
function CreativityAcademy({
  muted,
  drawings,
  onSaveDrawing,
  onDeleteDrawing,
}: {
  muted: boolean;
  drawings: LittleBloomState['drawings'];
  onSaveDrawing: (title: string, dataUrl: string) => void;
  onDeleteDrawing: (id: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [color, setColor] = useState(PAINT_COLORS[3]);
  const [brushSize, setBrushSize] = useState(10);
  const [title, setTitle] = useState('My Happy Picture');
  const [savedNotice, setSavedNotice] = useState('');
  const isDrawing = useRef(false);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
  }, []);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * e.currentTarget.width,
      y: ((e.clientY - r.top) / r.height) * e.currentTarget.height,
    };
  };

  const stamp = (emoji: string) => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.font = '48px sans-serif';
    ctx.fillText(emoji, 60 + Math.random() * (c.width - 140), 70 + Math.random() * (c.height - 120));
    playGentlePop(muted);
  };

  const clear = () => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
  };

  const save = () => {
    const c = canvasRef.current;
    if (!c) return;
    onSaveDrawing(title.trim() || 'LittleBloom Art', c.toDataURL('image/png'));
    playSuccessChime(muted);
    setSavedNotice('Saved to your gallery! 🎨');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <GlassCard className="lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-xl border border-[var(--line)] bg-white/80 px-3 py-1.5 text-sm font-bold text-[#182018] outline-none"
              placeholder="Artwork name"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clear}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-white/80 px-3 py-1.5 text-xs font-bold text-[#182018]"
              >
                <Eraser className="h-3.5 w-3.5" />
                Clear
              </button>
              <button
                type="button"
                onClick={save}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white shadow-sm"
              >
                <Save className="h-3.5 w-3.5" />
                Save Art
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {PAINT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`h-8 w-8 rounded-full border-2 transition ${
                  color === c ? 'scale-110 border-[#182018]' : 'border-white'
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Color ${c}`}
              />
            ))}
            <span className="mx-1 h-6 w-px bg-[var(--line)]" />
            {[6, 12, 22].map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setBrushSize(sz)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                  brushSize === sz ? 'border-[#182018] bg-[#182018] text-white' : 'border-[var(--line)] bg-white/75 text-[#182018]'
                }`}
              >
                {sz === 6 ? 'Fine' : sz === 12 ? 'Bold' : 'Big'}
              </button>
            ))}
            <span className="mx-1 h-6 w-px bg-[var(--line)]" />
            {['🌈', '⭐', '🌻', '🦋', '❤️'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => stamp(st)}
                className="h-8 w-8 rounded-xl bg-white/70 text-lg hover:scale-110"
                title="Add sticker stamp"
              >
                {st}
              </button>
            ))}
          </div>

          <div className="mt-3 overflow-hidden rounded-3xl border border-[var(--line-strong)] bg-white shadow-inner">
            <canvas
              ref={canvasRef}
              width={760}
              height={400}
              className="h-[300px] w-full touch-none sm:h-[360px]"
              onPointerDown={(e) => {
                isDrawing.current = true;
                const ctx = e.currentTarget.getContext('2d');
                if (!ctx) return;
                const p = pos(e);
                ctx.strokeStyle = color;
                ctx.lineWidth = brushSize;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
              }}
              onPointerMove={(e) => {
                if (!isDrawing.current) return;
                const ctx = e.currentTarget.getContext('2d');
                if (!ctx) return;
                const p = pos(e);
                ctx.lineTo(p.x, p.y);
                ctx.stroke();
              }}
              onPointerUp={() => {
                isDrawing.current = false;
              }}
              onPointerLeave={() => {
                isDrawing.current = false;
              }}
            />
          </div>
          {savedNotice && <p className="mt-2 text-xs font-bold text-emerald-700">{savedNotice}</p>}
        </GlassCard>

        {/* Rainbow Xylophone */}
        <GlassCard className="lg:col-span-4">
          <div className="flex items-center gap-2">
            <Music className="h-5 w-5 text-indigo-600" />
            <h3 className="font-display text-xl font-medium text-[var(--ink)]">Rainbow Xylophone</h3>
          </div>
          <p className="mt-0.5 text-xs text-[var(--ink-3)]">Tap each colourful key to play a melody!</p>
          <div className="mt-4 space-y-2">
            {XYLOPHONE_NOTES.map((n, i) => (
              <button
                key={n.note}
                type="button"
                onClick={() => playTone(n.freq, 0.45, 'triangle', muted)}
                style={{ backgroundColor: n.color, width: `${100 - i * 4.5}%` }}
                className="flex h-10 items-center justify-between rounded-2xl px-4 text-sm font-extrabold text-[#182018] shadow-sm transition hover:brightness-105 active:scale-[0.98]"
              >
                <span>{n.note}</span>
                <span className="opacity-80">{n.label}</span>
              </button>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Saved Drawings Gallery */}
      {drawings.length > 0 && (
        <GlassCard>
          <h3 className="font-display text-xl font-medium text-[var(--ink)]">My Saved Gallery</h3>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {drawings.map((d) => (
              <div key={d.id} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white p-2">
                <img src={d.dataUrl} alt={d.title} className="h-28 w-full rounded-xl object-cover" />
                <div className="mt-2 flex items-center justify-between px-1">
                  <span className="truncate text-xs font-bold text-[#182018]">{d.title}</span>
                  <button
                    type="button"
                    onClick={() => onDeleteDrawing(d.id)}
                    className="text-rose-500 hover:text-rose-700"
                    aria-label="Delete artwork"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );
}

/* ── F. Confidence & Life Skills ── */
function LifeSkillsAcademy({
  lang,
  muted,
  completed,
  onComplete,
}: {
  lang: Language;
  muted: boolean;
  completed: string[];
  onComplete: (id: string, title: string) => void;
}) {
  const [feedback, setFeedback] = useState<Record<string, string>>({});

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {LIFE_SKILLS.map((ls) => {
        const done = completed.includes(ls.id);
        return (
          <GlassCard key={ls.id} className="space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black/[0.04] text-2xl dark:bg-white/10">
                  {ls.emoji}
                </span>
                <div>
                  <h3 className="font-display text-xl font-medium text-[var(--ink)]">
                    {lang === 'hi' ? ls.titleHi : ls.title}
                  </h3>
                  <p className="text-xs text-[var(--ink-3)]">{ls.scenario}</p>
                </div>
              </div>
              {done && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
            </div>

            <p className="text-sm font-semibold text-[var(--ink)]">{ls.prompt}</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ls.choices.map((ch) => (
                <button
                  key={ch.label}
                  type="button"
                  onClick={() => {
                    setFeedback((prev) => ({ ...prev, [ls.id]: ch.note }));
                    if (ch.safe) {
                      playSuccessChime(muted);
                      onComplete(ls.id, ls.title);
                    } else {
                      playGentlePop(muted);
                    }
                    speakText(ch.note, 'en', { muted });
                  }}
                  className="rounded-2xl border border-[var(--line)] bg-white/75 px-3 py-2.5 text-left text-xs font-bold text-[#182018] transition hover:bg-white"
                >
                  {ch.label}
                </button>
              ))}
            </div>
            {feedback[ls.id] && (
              <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
                {feedback[ls.id]}
              </p>
            )}
          </GlassCard>
        );
      })}
    </div>
  );
}

/* ── G. Hindi Academy (स्वर, व्यंजन & शब्द निर्माण) ── */
function HindiAcademy({
  muted,
  completed,
  onComplete,
}: {
  muted: boolean;
  completed: string[];
  onComplete: (id: string, title: string) => void;
}) {
  const [group, setGroup] = useState<'all' | 'swar' | 'vyanjan'>('all');
  const filtered = group === 'all' ? HINDI_LETTERS : HINDI_LETTERS.filter((l) => l.kind === group);
  const [selectedChar, setSelectedChar] = useState(HINDI_LETTERS[0].char);
  const active = filtered.find((l) => l.char === selectedChar) ?? filtered[0];
  const lessonId = `hi-${active.char}`;
  const isDone = completed.includes(lessonId);

  const speakHindi = (entry = active) => {
    speakText(`${entry.char} से ${entry.word}। ${entry.sentence}`, 'hi', { muted });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'all' as const, label: 'सभी अक्षर (All)' },
          { id: 'swar' as const, label: 'स्वर (Vowels)' },
          { id: 'vyanjan' as const, label: 'व्यंजन (Consonants)' },
        ].map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => {
              setGroup(opt.id);
              const next = opt.id === 'all' ? HINDI_LETTERS : HINDI_LETTERS.filter((l) => l.kind === opt.id);
              if (next[0]) setSelectedChar(next[0].char);
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              group === opt.id
                ? 'bg-[var(--dock)] text-[var(--dock-ink)] shadow-sm'
                : 'border border-[var(--line)] bg-white/75 text-[var(--ink)]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <GlassCard className="lg:col-span-5">
          <motion.div
            key={active.char}
            initial={{ opacity: 0.7, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center rounded-3xl p-6 text-center text-[#182018]"
            style={{ backgroundColor: active.color }}
          >
            <div className="text-7xl font-extrabold leading-none">{active.char}</div>
            <div className="mt-2 text-xs font-bold uppercase tracking-wider opacity-70">
              {active.kind === 'swar' ? 'स्वर' : 'व्यंजन'} · {active.roman}
            </div>
            <div className="mt-3 text-6xl">{active.emoji}</div>
            <div className="mt-3 font-display text-3xl font-semibold">{active.word}</div>
            <div className="text-xs font-semibold opacity-75">{active.meaningEn}</div>
            <p className="mt-3 max-w-xs text-sm font-medium leading-relaxed">{active.sentence}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => speakHindi(active)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#182018] px-4 py-2 text-xs font-bold text-white"
              >
                <Volume2 className="h-3.5 w-3.5" />
                सुनें (Listen)
              </button>
              <button
                type="button"
                onClick={() => {
                  playSuccessChime(muted);
                  onComplete(lessonId, `Hindi: ${active.char} — ${active.word}`);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-2 text-xs font-bold text-[#182018] shadow-sm"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                {isDone ? 'पूर्ण (Done)' : 'सीख लिया +2⭐'}
              </button>
            </div>
          </motion.div>
        </GlassCard>

        <GlassCard className="lg:col-span-7">
          <h2 className="font-display text-xl font-medium text-[var(--ink)]">अक्षर बोर्ड (Letter Board)</h2>
          <p className="mt-0.5 text-xs text-[var(--ink-3)]">किसी भी अक्षर पर टैप करें और आवाज़ सुनें</p>
          <div className="mt-4 grid grid-cols-4 gap-2.5 sm:grid-cols-6">
            {filtered.map((entry) => {
              const selected = entry.char === active.char;
              const done = completed.includes(`hi-${entry.char}`);
              return (
                <button
                  key={entry.char}
                  type="button"
                  onClick={() => {
                    setSelectedChar(entry.char);
                    playGentlePop(muted);
                    speakHindi(entry);
                  }}
                  className={`relative flex flex-col items-center justify-center rounded-2xl border p-3 transition ${
                    selected
                      ? 'border-[var(--ink)] bg-[var(--dock)] text-[var(--dock-ink)] shadow-md scale-[1.03]'
                      : 'border-[var(--line)] bg-white/75 text-[#182018] hover:-translate-y-0.5 hover:bg-white'
                  }`}
                >
                  <span className="text-2xl font-extrabold">{entry.char}</span>
                  <span className={`text-[10px] font-semibold ${selected ? 'opacity-80' : 'text-[#526055]'}`}>
                    {entry.roman}
                  </span>
                  {done && (
                    <CheckCircle2 className="absolute right-1.5 top-1.5 h-3.5 w-3.5 text-emerald-500" />
                  )}
                </button>
              );
            })}
          </div>
        </GlassCard>
      </div>

      <GlassCard>
        <h2 className="font-display text-xl font-medium text-[var(--ink)]">आसान शब्द पढ़ें (Simple Hindi Words)</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          {HINDI_WORDS.map((w) => (
            <button
              key={w.word}
              type="button"
              onClick={() => {
                playGentlePop(muted);
                speakText(`${w.word}, मतलब ${w.meaning}`, 'hi', { muted });
              }}
              className="flex flex-col items-center gap-1 rounded-2xl border border-[var(--line)] bg-white/80 p-3 text-center transition hover:-translate-y-0.5 hover:bg-white"
            >
              <span className="text-3xl">{w.emoji}</span>
              <span className="text-lg font-extrabold text-[#182018]">{w.word}</span>
              <span className="text-[11px] font-semibold text-[#526055]">
                {w.roman} · {w.meaning}
              </span>
            </button>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

/* ── H. Calendar Days & Four Seasons (inside Maths Academy) ── */
function CalendarSeasonsCard({ muted }: { muted: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <GlassCard className="lg:col-span-6">
        <h2 className="font-display text-xl font-medium text-[var(--ink)]">Days of the Week</h2>
        <p className="mt-0.5 text-xs text-[var(--ink-3)]">Tap each day to hear its name</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {CALENDAR_DAYS.map((day, idx) => (
            <button
              key={day}
              type="button"
              onClick={() => {
                playGentlePop(muted);
                speakText(`${day}, day ${idx + 1} of the week`, 'en', { muted });
              }}
              className="inline-flex items-center gap-2 rounded-2xl border border-[var(--line)] bg-white/80 px-3.5 py-2 text-xs font-bold text-[#182018] transition hover:bg-white"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-extrabold text-indigo-700">
                {idx + 1}
              </span>
              {day}
            </button>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="lg:col-span-6">
        <h2 className="font-display text-xl font-medium text-[var(--ink)]">Seasons of the Year</h2>
        <p className="mt-0.5 text-xs text-[var(--ink-3)]">Explore weather and nature changes</p>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {SEASONS_LIST.map((s) => (
            <button
              key={s.name}
              type="button"
              onClick={() => {
                playGentlePop(muted);
                speakText(`${s.name}. ${s.note}`, 'en', { muted });
              }}
              className="flex items-start gap-2.5 rounded-2xl border border-[var(--line)] bg-white/80 p-3 text-left transition hover:bg-white"
            >
              <span className="text-2xl">{s.emoji}</span>
              <div>
                <div className="text-sm font-bold text-[#182018]">{s.name}</div>
                <div className="text-[11px] leading-snug text-[#526055]">{s.note}</div>
              </div>
            </button>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

/* ── I. Safe Parent-Guided Home Experiments (inside Science Academy) ── */
function SafeExperimentsCard({ muted }: { muted: boolean }) {
  return (
    <GlassCard>
      <h2 className="font-display text-xl font-medium text-[var(--ink)]">Safe Home Experiments</h2>
      <p className="mt-0.5 text-xs text-[var(--ink-3)]">Simple activities to try together with a grown-up</p>
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        {SAFE_EXPERIMENTS.map((exp) => (
          <div
            key={exp.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--line)] bg-white/75 p-4 text-[#182018]"
          >
            <div>
              <div className="text-3xl">{exp.emoji}</div>
              <h3 className="mt-2 font-display text-lg font-medium">{exp.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#526055]">{exp.steps}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                playGentlePop(muted);
                speakText(`${exp.title}. ${exp.steps}`, 'en', { muted });
              }}
              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--line)] bg-white px-3.5 py-1.5 text-xs font-bold text-[#182018]"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Read Steps
            </button>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}

