import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles, Square, Volume2 } from 'lucide-react';
import { STORY_BOOKS } from '@/src/data/curriculum';
import { playSuccessChime, speakSlowly, speakSpellWord, speakText, stopSpeaking } from '@/src/lib/audio';
import { VoicePracticeButton, useVoicePrefs } from '@/src/components/VoiceStudio';
import { GlassCard } from '@/src/components/UI';
import type { LittleBloomState, StoryBook } from '@/src/types';

export function ReadingLibrary({
  state,
  onMarkStoryDone,
}: {
  state: LittleBloomState;
  onMarkStoryDone: (storyId: string, title: string) => void;
}) {
  const lang = state.profile.language;
  const muted = state.settings.soundMuted;

  const voicePrefs = useVoicePrefs();
  const [activeBook, setActiveBook] = useState<StoryBook | null>(null);
  const [pageIdx, setPageIdx] = useState(0);
  const [highlightChar, setHighlightChar] = useState<number>(-1);
  const [quizResult, setQuizResult] = useState('');

  const readPage = (text: string, bookLang: 'en' | 'hi', slow = false) => {
    setHighlightChar(0);
    const fn = slow ? speakSlowly : speakText;
    fn(text, bookLang, {
      muted,
      preserveRawOffsets: true,
      onWord: (ci) => setHighlightChar(ci),
      onEnd: () => setHighlightChar(-1),
    });
  };

  useEffect(() => {
    if (!activeBook || pageIdx >= activeBook.pages.length || !voicePrefs.autoRead || muted) return;
    const page = activeBook.pages[pageIdx];
    const timer = window.setTimeout(() => {
      readPage(page.text, activeBook.language);
    }, 260);
    return () => {
      window.clearTimeout(timer);
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeBook, pageIdx]);

  if (activeBook) {
    const isQuiz = pageIdx >= activeBook.pages.length;
    const page = activeBook.pages[Math.min(pageIdx, activeBook.pages.length - 1)];
    const displaySentence = page.text;
    const words = displaySentence.split(' ');
    let runningOffset = 0;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setActiveBook(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--panel-strong)] px-4 py-2 text-xs font-bold text-[var(--ink)]"
          >
            <ArrowLeft className="h-4 w-4" />
            All Books
          </button>
          <span className="text-xs font-semibold text-[var(--ink-3)]">
            {isQuiz ? 'Story Quiz' : `Page ${pageIdx + 1} / ${activeBook.pages.length}`}
          </span>
        </div>

        <GlassCard className="mx-auto max-w-3xl p-6 sm:p-10">
          {!isQuiz ? (
            <div className="space-y-6 text-center">
              <div
                className="mx-auto flex h-36 w-36 items-center justify-center rounded-[2rem] text-7xl shadow-sm"
                style={{ backgroundColor: activeBook.accent }}
              >
                {page.illustration}
              </div>

              <p className="font-display text-2xl leading-relaxed text-[var(--ink)] sm:text-3xl">
                {words.map((w, i) => {
                  const start = runningOffset;
                  runningOffset += w.length + 1;
                  const active = highlightChar >= start && highlightChar < runningOffset;
                  return (
                    <span
                      key={i}
                      className={`mr-1.5 inline-block rounded-lg px-1 transition ${
                        active ? 'bg-amber-200 text-[#182018]' : ''
                      }`}
                    >
                      {w}
                    </span>
                  );
                })}
              </p>

              <p className="text-sm text-[var(--ink-3)]">{page.textHi}</p>

              {page.vocab && (
                <div className="mx-auto inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-emerald-300/60 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-900">
                  <span>Word hint:</span>
                  <span className="underline">{page.vocab.word}</span>
                  <span>— {lang === 'hi' ? page.vocab.meaningHi : page.vocab.meaning}</span>
                  <button
                    type="button"
                    onClick={() => speakSpellWord(page.vocab!.word, 'en', { muted })}
                    className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 shadow-sm hover:bg-emerald-100"
                    title="Spell this word"
                  >
                    <Sparkles className="h-3 w-3" /> Spell
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={pageIdx === 0}
                  onClick={() => {
                    stopSpeaking();
                    setHighlightChar(-1);
                    setPageIdx((p) => Math.max(0, p - 1));
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-white/80 px-4 py-2.5 text-xs font-bold text-[#182018] disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" /> Prev
                </button>
                <button
                  type="button"
                  onClick={() => readPage(displaySentence, activeBook.language)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
                >
                  <Volume2 className="h-4 w-4" /> Read Aloud
                </button>
                <button
                  type="button"
                  onClick={() => readPage(displaySentence, activeBook.language, true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                  title="Read slowly for phonics"
                >
                  <span>🐢</span> Slow
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setHighlightChar(-1);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white px-3 py-2.5 text-xs font-bold text-[#444] hover:bg-rose-50 hover:text-rose-700"
                  title="Stop reading"
                  aria-label="Stop reading"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setHighlightChar(-1);
                    setPageIdx((p) => p + 1);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--dock)] px-5 py-2.5 text-xs font-bold text-[var(--dock-ink)]"
                >
                  {pageIdx + 1 === activeBook.pages.length ? 'Take Story Quiz' : 'Next'} <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="pt-1">
                <VoicePracticeButton targetText={displaySentence} lang={activeBook.language} muted={muted} />
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-center">
              <div className="text-5xl">🌟</div>
              <h2 className="font-display text-2xl font-medium text-[var(--ink)]">
                {lang === 'hi' ? activeBook.quiz.questionHi : activeBook.quiz.question}
              </h2>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {activeBook.quiz.options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      if (idx === activeBook.quiz.answerIndex) {
                        playSuccessChime(muted);
                        setQuizResult('Wonderful reading! +3 Stars ⭐');
                        onMarkStoryDone(activeBook.id, activeBook.title);
                      } else {
                        setQuizResult('Good try! Think back to the story pages.');
                      }
                    }}
                    className="rounded-2xl border border-[var(--line)] bg-white py-3.5 text-sm font-bold text-[#182018] shadow-sm hover:bg-emerald-50"
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {quizResult && <p className="text-sm font-bold text-emerald-700">{quizResult}</p>}
            </div>
          )}
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium text-[var(--ink)]">Reading Library</h1>
        <p className="text-sm text-[var(--ink-3)]">
          Gentle English & Hindi picture stories with read-aloud highlighting and mini comprehension quizzes.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {STORY_BOOKS.map((book) => {
          const done = state.completedStories.includes(book.id);
          return (
            <GlassCard
              key={book.id}
              onClick={() => {
                setActiveBook(book);
                setPageIdx(0);
                setQuizResult('');
                setHighlightChar(-1);
              }}
              className="flex flex-col justify-between gap-4 p-4"
            >
              <div
                className="flex h-32 items-center justify-center rounded-2xl text-6xl"
                style={{ backgroundColor: book.accent }}
              >
                {book.coverEmoji}
              </div>
              <div>
                <div className="flex items-center justify-between text-[11px] font-bold text-[var(--ink-3)]">
                  <span>{book.category} · {book.language === 'hi' ? 'Hindi' : 'English'}</span>
                  {done && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                </div>
                <h3 className="mt-1 font-display text-xl font-medium text-[var(--ink)]">{book.title}</h3>
                <p className="text-xs text-[var(--ink-3)]">{book.pages.length} illustrated pages</p>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
