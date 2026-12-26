import { useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { ASSESSMENT_PACKS } from '@/src/data/curriculum';
import { playSuccessChime, playTryAgainTone, speakText } from '@/src/lib/audio';
import { GlassCard } from '@/src/components/UI';
import type { AssessmentPack, LittleBloomState } from '@/src/types';

export function AssessmentCenter({
  state,
  onSaveQuizAttempt,
  onRecordMistake,
}: {
  state: LittleBloomState;
  onSaveQuizAttempt: (quizId: string, title: string, subject: AssessmentPack['subject'], score: number, total: number) => void;
  onRecordMistake?: (subject: string) => void;
}) {
  const lang = state.profile.language;
  const muted = state.settings.soundMuted;

  const [activePack, setActivePack] = useState<AssessmentPack | null>(null);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const startPack = (pack: AssessmentPack) => {
    setActivePack(pack);
    setIdx(0);
    setScore(0);
    setPicked(null);
    setFinished(false);
  };

  if (activePack) {
    if (finished) {
      const pct = Math.round((score / activePack.questions.length) * 100);
      return (
        <GlassCard className="mx-auto max-w-xl space-y-4 p-8 text-center">
          <div className="text-6xl">{pct >= 80 ? '🏆' : pct >= 50 ? '🌟' : '🌱'}</div>
          <h2 className="font-display text-3xl font-medium text-[var(--ink)]">
            {score} out of {activePack.questions.length} correct!
          </h2>
          <p className="text-sm text-[var(--ink-3)]">
            {pct >= 80
              ? 'Superstar effort! You are blooming so brightly.'
              : 'Lovely practice! Every try helps your little mind grow stronger.'}
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => startPack(activePack)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-white px-5 py-2.5 text-xs font-bold text-[#182018]"
            >
              <RotateCcw className="h-4 w-4" /> Try Again
            </button>
            <button
              type="button"
              onClick={() => setActivePack(null)}
              className="rounded-full bg-[var(--dock)] px-5 py-2.5 text-xs font-bold text-[var(--dock-ink)]"
            >
              Back to Quizzes
            </button>
          </div>
        </GlassCard>
      );
    }

    const q = activePack.questions[idx];
    const progress = ((idx + 1) / activePack.questions.length) * 100;

    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setActivePack(null)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--panel-strong)] px-4 py-2 text-xs font-bold text-[var(--ink)]"
        >
          <ArrowLeft className="h-4 w-4" /> All Quizzes
        </button>

        <GlassCard className="mx-auto max-w-2xl space-y-5 p-6 sm:p-8">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--ink-3)]">
            <span>{activePack.title}</span>
            <span className="tabular-nums">{idx + 1} / {activePack.questions.length}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-black/[0.06]">
            <div className="h-full rounded-full bg-emerald-500 transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>

          <div className="text-center">
            {q.visual && <div className="mb-3 text-6xl">{q.visual}</div>}
            <h2 className="font-display text-2xl font-medium text-[var(--ink)] sm:text-3xl">
              {lang === 'hi' ? q.questionHi : q.question}
            </h2>
          </div>

          <div className="space-y-2.5">
            {q.options.map((opt, i) => {
              const isSelected = picked === i;
              const isCorrect = i === q.answerIndex;
              let cls = 'border-[var(--line)] bg-white/85 text-[#182018] hover:bg-white';
              if (picked !== null) {
                if (isCorrect) cls = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                else if (isSelected) cls = 'border-amber-400 bg-amber-50 text-amber-950';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => {
                    setPicked(i);
                    if (isCorrect) {
                      playSuccessChime(muted);
                      setScore((s) => s + 1);
                    } else {
                      playTryAgainTone(muted);
                      onRecordMistake?.(q.subject);
                    }
                    speakText(q.explanation, 'en', { muted });
                  }}
                  className={`w-full rounded-2xl border-2 px-5 py-3.5 text-left text-sm font-bold transition ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="flex flex-col items-start justify-between gap-3 rounded-2xl bg-emerald-50 p-4 sm:flex-row sm:items-center">
              <p className="text-xs font-bold text-emerald-950">{q.explanation}</p>
              <button
                type="button"
                onClick={() => {
                  if (idx + 1 >= activePack.questions.length) {
                    onSaveQuizAttempt(activePack.id, activePack.title, activePack.subject, score, activePack.questions.length);
                    setFinished(true);
                  } else {
                    setIdx((x) => x + 1);
                    setPicked(null);
                  }
                }}
                className="whitespace-nowrap shrink-0 rounded-full bg-[var(--dock)] px-5 py-2 text-xs font-bold text-[var(--dock-ink)]"
              >
                {idx + 1 >= activePack.questions.length ? 'See Result' : 'Next Question →'}
              </button>
            </div>
          )}
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium text-[var(--ink)]">Test & Assessment Center</h1>
        <p className="text-sm text-[var(--ink-3)]">
          Friendly, encouraging mini-checks saved automatically for Parent Hub progress tracking.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {ASSESSMENT_PACKS.map((pack) => {
          const attempts = state.quizAttempts.filter((a) => a.quizId === pack.id);
          const best = attempts.reduce((m, a) => Math.max(m, Math.round((a.score / a.total) * 100)), 0);
          return (
            <GlassCard key={pack.id} onClick={() => startPack(pack)} className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-[var(--ink-3)]">
                  <span className="uppercase">{pack.kind} quiz · {pack.questions.length} Qs</span>
                  {attempts.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Best {best}%
                    </span>
                  )}
                </div>
                <h2 className="mt-1 font-display text-2xl font-medium text-[var(--ink)]">
                  {lang === 'hi' ? pack.titleHi : pack.title}
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-3)]">{pack.description}</p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <Sparkles className="h-3.5 w-3.5" />
                Start gentle quiz →
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
