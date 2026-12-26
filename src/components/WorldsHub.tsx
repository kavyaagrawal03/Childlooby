import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  GraduationCap,
  Lightbulb,
  Lock,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import {
  CLASS1_TOPICS,
  TREASURE_ITEMS,
  TROPHY_DEFS,
  TWENTY_WORLDS,
  type WorldSectionDef,
} from '@/src/data/worldsData';
import { BADGE_DEFS } from '@/src/data/curriculum';
import { playGentlePop, playSuccessChime, playTryAgainTone, speakText } from '@/src/lib/audio';
import { GlassCard, PillTabs } from '@/src/components/UI';
import { ClassPathsCard } from '@/src/components/ClassPathsCard';
import type { AcademySubject, LittleBloomState, NavTab, WorldSectionId } from '@/src/types';

export function WorldsHub({
  state,
  initialSection,
  onNavigate,
  onOpenAcademySubject,
  onMarkLessonDone,
  onCompleteClass1Topic,
  onRecordMistake,
}: {
  state: LittleBloomState;
  initialSection?: WorldSectionId | null;
  onNavigate: (tab: NavTab) => void;
  onOpenAcademySubject: (subj: AcademySubject) => void;
  onMarkLessonDone: (id: string, subj: AcademySubject, title: string, stars?: number, mins?: number) => void;
  onCompleteClass1Topic: (topicId: string, title: string) => void;
  onRecordMistake: (subject: string) => void;
}) {
  const [selectedId, setSelectedId] = useState<WorldSectionId | null>(initialSection ?? null);
  const [filter, setFilter] = useState<'all' | 'UKG' | 'Class 1'>('all');
  const lang = state.profile.language;
  const muted = state.settings.soundMuted;

  const selectedWorld = useMemo(
    () => TWENTY_WORLDS.find((w) => w.id === selectedId) ?? null,
    [selectedId],
  );

  const visibleWorlds = useMemo(() => {
    if (filter === 'all') return TWENTY_WORLDS;
    return TWENTY_WORLDS.filter((w) => w.levelTag === filter || w.levelTag === 'Both');
  }, [filter]);

  if (selectedWorld) {
    if (selectedWorld.id === 'future') {
      return (
        <FutureClassSection
          state={state}
          onBack={() => setSelectedId(null)}
          onCompleteTopic={onCompleteClass1Topic}
          onRecordMistake={onRecordMistake}
          onNavigate={onNavigate}
        />
      );
    }
    if (selectedWorld.id === 'revision') {
      return (
        <SmartRevisionSection
          state={state}
          onBack={() => setSelectedId(null)}
          onNavigate={onNavigate}
          onOpenAcademySubject={onOpenAcademySubject}
        />
      );
    }
    if (selectedWorld.id === 'museum') {
      return (
        <AchievementMuseumSection
          state={state}
          onBack={() => setSelectedId(null)}
          onNavigate={onNavigate}
        />
      );
    }

    return (
      <WorldDetailPage
        world={selectedWorld}
        state={state}
        onBack={() => setSelectedId(null)}
        onOpenTool={() => {
          if (selectedWorld.targetSubject) {
            onOpenAcademySubject(selectedWorld.targetSubject);
          } else {
            onNavigate(selectedWorld.targetTab);
          }
        }}
        onMarkLesson={(id, title) =>
          onMarkLessonDone(id, selectedWorld.targetSubject ?? 'gk', title, 2, 2)
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-medium text-[var(--ink)]">
            {lang === 'hi' ? '20 सीखने की दुनिया' : '20 Learning Worlds'}
          </h1>
          <p className="text-sm text-[var(--ink-3)]">
            Every section includes real lessons, audio read-aloud, activities, and progress tracking.
          </p>
        </div>
        <PillTabs
          items={[
            { id: 'all', label: 'All 20' },
            { id: 'UKG', label: 'UKG' },
            { id: 'Class 1', label: 'Class 1 Prep' },
          ]}
          value={filter}
          onChange={setFilter}
          layoutId="worlds-filter"
        />
      </div>

      {/* Featured Quick Banners */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <button
          type="button"
          onClick={() => setSelectedId('future')}
          className="flex items-center justify-between rounded-3xl border border-indigo-200/80 bg-[#ede9fe] p-4 text-left text-[#231f42] transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wider opacity-70">Gradual Bridge</div>
            <div className="mt-0.5 font-display text-xl font-medium">Future Class (Class 1)</div>
            <div className="text-xs opacity-75">
              {state.completedClass1Topics.length}/{CLASS1_TOPICS.length} readiness topics
            </div>
          </div>
          <GraduationCap className="h-9 w-9 opacity-80" />
        </button>

        <button
          type="button"
          onClick={() => setSelectedId('revision')}
          className="flex items-center justify-between rounded-3xl border border-emerald-200/80 bg-[#dcf8ec] p-4 text-left text-[#16362b] transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wider opacity-70">Adaptive Engine</div>
            <div className="mt-0.5 font-display text-xl font-medium">Smart Revision Centre</div>
            <div className="text-xs opacity-75">Gentle practice from real progress</div>
          </div>
          <Sparkles className="h-9 w-9 opacity-80" />
        </button>

        <button
          type="button"
          onClick={() => setSelectedId('museum')}
          className="flex items-center justify-between rounded-3xl border border-amber-200/80 bg-[#fff6cc] p-4 text-left text-[#3f3108] transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wider opacity-70">Celebration</div>
            <div className="mt-0.5 font-display text-xl font-medium">Achievement Museum</div>
            <div className="text-xs opacity-75">
              {state.stars} stars · {state.badges.length} badges
            </div>
          </div>
          <Trophy className="h-9 w-9 opacity-80" />
        </button>
      </div>

      {/* Class-Wise Curriculum Paths (UKG, Class 1, Class 2, Class 3) */}
      <ClassPathsCard
        state={state}
        onMarkLessonDone={onMarkLessonDone}
        onRecordMistake={onRecordMistake}
      />

      {/* All 20 World Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visibleWorlds.map((w) => {
          const doneCount =
            w.id === 'future'
              ? state.completedClass1Topics.length
              : w.lessons.filter((l) => state.completedLessons.includes(l.id)).length;
          const totalCount = w.id === 'future' ? CLASS1_TOPICS.length : w.lessons.length;
          const pct = totalCount > 0 ? Math.min(100, Math.round((doneCount / totalCount) * 100)) : 0;

          return (
            <motion.button
              key={w.id}
              type="button"
              whileHover={{ y: -3 }}
              onClick={() => {
                playGentlePop(muted);
                setSelectedId(w.id);
              }}
              className="flex flex-col justify-between gap-3 rounded-[24px] border border-black/[0.06] p-4 text-left shadow-sm transition hover:shadow-md"
              style={{ backgroundColor: w.color, color: '#182018' }}
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 text-2xl shadow-sm">
                    {w.emoji}
                  </span>
                  <span className="text-[11px] font-bold opacity-60 tabular-nums">#{w.number}</span>
                </div>
                <h2 className="mt-3 font-display text-xl font-medium leading-snug">
                  {lang === 'hi' ? w.titleHi : w.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed opacity-75">{w.subtitle}</p>
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-bold opacity-80">
                  <span>{w.levelTag}</span>
                  <span className="tabular-nums">{pct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/10">
                  <div className="h-full rounded-full bg-[#182018]/75 transition-all" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function WorldDetailPage({
  world,
  state,
  onBack,
  onOpenTool,
  onMarkLesson,
}: {
  world: WorldSectionDef;
  state: LittleBloomState;
  onBack: () => void;
  onOpenTool: () => void;
  onMarkLesson: (id: string, title: string) => void;
}) {
  const lang = state.profile.language;
  const muted = state.settings.soundMuted;

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--panel-strong)] px-4 py-2 text-xs font-bold text-[var(--ink)]"
      >
        <ArrowLeft className="h-4 w-4" />
        All 20 Worlds
      </button>

      <div
        className="flex flex-col justify-between gap-4 rounded-[28px] p-6 text-[#182018] sm:flex-row sm:items-center sm:p-8"
        style={{ backgroundColor: world.color }}
      >
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-white/85 text-4xl shadow-sm">
            {world.emoji}
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider opacity-65">
              World #{world.number} · {world.levelTag}
            </div>
            <h1 className="font-display text-3xl font-medium">
              {lang === 'hi' ? world.titleHi : world.title}
            </h1>
            <p className="text-sm opacity-80">{world.subtitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenTool}
          className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[#182018] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:scale-[1.02]"
        >
          <span>Open Activities</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {world.lessons.map((lesson) => {
          const done = state.completedLessons.includes(lesson.id);
          const text = lang === 'hi' ? lesson.detailHi : lesson.detail;
          return (
            <GlassCard key={lesson.id} className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between">
                  <span className="text-4xl">{lesson.emoji}</span>
                  {done && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                </div>
                <h3 className="mt-3 font-display text-xl font-medium text-[var(--ink)]">
                  {lesson.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-2)]">{text}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => speakText(`${lesson.title}. ${text}`, lang, { muted })}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--line)] bg-white/80 py-2 text-xs font-bold text-[#182018]"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Listen
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSuccessChime(muted);
                    onMarkLesson(lesson.id, `${world.title}: ${lesson.title}`);
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--dock)] py-2 text-xs font-bold text-[var(--dock-ink)]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {done ? 'Reviewed' : 'Learned +2⭐'}
                </button>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}

/* ── Dedicated Future Class (Class 1 Preparation) Section ── */
function FutureClassSection({
  state,
  onBack,
  onCompleteTopic,
  onRecordMistake,
  onNavigate,
}: {
  state: LittleBloomState;
  onBack: () => void;
  onCompleteTopic: (topicId: string, title: string) => void;
  onRecordMistake: (subject: string) => void;
  onNavigate: (tab: NavTab) => void;
}) {
  const [hintId, setHintId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; msg: string }>>({});
  const muted = state.settings.soundMuted;

  if (!state.settings.class1Unlocked) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--panel-strong)] px-4 py-2 text-xs font-bold text-[var(--ink)]"
        >
          <ArrowLeft className="h-4 w-4" /> All 20 Worlds
        </button>
        <GlassCard className="mx-auto max-w-lg py-10 text-center">
          <Lock className="mx-auto h-10 w-10 text-indigo-500" />
          <h2 className="mt-3 font-display text-2xl font-medium text-[var(--ink)]">
            Future Class is Paused by Parent
          </h2>
          <p className="mt-2 text-sm text-[var(--ink-3)]">
            Enjoy UKG lessons at your own calm pace! A grown-up can unlock Class 1 Preparation anytime inside the Parent Hub.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('parent')}
            className="mt-5 rounded-full bg-[var(--dock)] px-5 py-2.5 text-xs font-bold text-[var(--dock-ink)]"
          >
            Open Parent Hub
          </button>
        </GlassCard>
      </div>
    );
  }

  const pct = Math.round((state.completedClass1Topics.length / CLASS1_TOPICS.length) * 100);

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--panel-strong)] px-4 py-2 text-xs font-bold text-[var(--ink)]"
      >
        <ArrowLeft className="h-4 w-4" /> All 20 Worlds
      </button>

      <div className="rounded-[28px] bg-[#ede9fe] p-6 text-[#231f42] sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider opacity-70">
              Future Class Academy · Zero Pressure
            </div>
            <h1 className="mt-1 font-display text-3xl font-medium">
              UKG → Class 1 Preparation Roadmap
            </h1>
            <p className="mt-1 max-w-xl text-sm opacity-80">
              Gentle peeks at reading comprehension, Hindi matras, tens & ones, grouping, time, and EVS whenever you feel curious!
            </p>
          </div>
          <div className="shrink-0 rounded-2xl bg-white/80 px-5 py-3 text-center shadow-sm">
            <div className="font-display text-3xl font-semibold tabular-nums">{pct}%</div>
            <div className="text-[11px] font-bold opacity-70">
              {state.completedClass1Topics.length} / {CLASS1_TOPICS.length} Skills Ready
            </div>
          </div>
        </div>
      </div>

      {/* Already Knows vs Learning Next */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <GlassCard>
          <h2 className="font-display text-lg font-medium text-[var(--ink)]">What {state.profile.name} Already Knows</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {state.completedLessons.length > 0 && (
              <span className="rounded-xl bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
                {state.completedLessons.length} UKG lessons completed
              </span>
            )}
            {state.completedStories.length > 0 && (
              <span className="rounded-xl bg-sky-100 px-3 py-1 text-xs font-bold text-sky-900">
                {state.completedStories.length} stories read
              </span>
            )}
            {Object.keys(state.gameScores).length > 0 && (
              <span className="rounded-xl bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                {Object.keys(state.gameScores).length} games explored
              </span>
            )}
            {state.completedLessons.length === 0 && state.completedStories.length === 0 && (
              <span className="text-xs text-[var(--ink-3)]">
                Complete a UKG lesson or story to see strengths appear here automatically!
              </span>
            )}
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="font-display text-lg font-medium text-[var(--ink)]">Class 1 Skills Ahead</h2>
          <p className="mt-2 text-xs leading-relaxed text-[var(--ink-2)]">
            Reading short paragraphs · Forming neat sentences · Hindi matras · Tens & ones place value · Equal grouping · O’clock time · Clean water & EVS · Safe computer basics.
          </p>
        </GlassCard>
      </div>

      {/* Interactive Class 1 Mini-Lessons */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {CLASS1_TOPICS.map((t) => {
          const done = state.completedClass1Topics.includes(t.id);
          const fb = feedback[t.id];
          return (
            <GlassCard key={t.id} className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-100 text-2xl">
                    {t.emoji}
                  </span>
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                      {t.subject}
                    </div>
                    <h3 className="font-display text-lg font-medium text-[var(--ink)]">{t.title}</h3>
                  </div>
                </div>
                {done && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
              </div>

              <div className="rounded-2xl bg-black/[0.03] px-3.5 py-2.5 text-xs font-medium text-[var(--ink-2)] dark:bg-white/[0.06]">
                {t.example}
              </div>

              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-[var(--ink)]">{t.question}</p>
                <button
                  type="button"
                  onClick={() => setHintId(hintId === t.id ? null : t.id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-900"
                >
                  <Lightbulb className="h-3 w-3" /> Hint
                </button>
              </div>

              {hintId === t.id && (
                <div className="rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-950">
                  Hint: {t.hint}
                </div>
              )}

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {t.options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      if (idx === t.answerIndex) {
                        playSuccessChime(muted);
                        speakText(`Great thinking! ${opt} is right!`, 'en', { muted });
                        setFeedback((p) => ({ ...p, [t.id]: { ok: true, msg: `Great effort! "${opt}" is right ⭐` } }));
                        onCompleteTopic(t.id, `Class 1: ${t.title}`);
                      } else {
                        playTryAgainTone(muted);
                        onRecordMistake(t.subject.toLowerCase());
                        setFeedback((p) => ({ ...p, [t.id]: { ok: false, msg: `Nice try! Peek at the hint: ${t.hint}` } }));
                      }
                    }}
                    className="rounded-xl border border-[var(--line)] bg-white/85 px-3 py-2 text-xs font-bold text-[#182018] transition hover:bg-white"
                  >
                    {opt}
                  </button>
                ))}
              </div>

              {fb && (
                <p className={`text-xs font-bold ${fb.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-300'}`}>
                  {fb.msg}
                </p>
              )}
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}

/* ── Smart Revision Centre (Real Adaptive Recommendations) ── */
function SmartRevisionSection({
  state,
  onBack,
  onNavigate,
  onOpenAcademySubject,
}: {
  state: LittleBloomState;
  onBack: () => void;
  onNavigate: (tab: NavTab) => void;
  onOpenAcademySubject: (subj: AcademySubject) => void;
}) {
  const weakList = Object.entries(state.weakTopics)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--panel-strong)] px-4 py-2 text-xs font-bold text-[var(--ink)]"
      >
        <ArrowLeft className="h-4 w-4" /> All 20 Worlds
      </button>

      <div>
        <h1 className="font-display text-3xl font-medium text-[var(--ink)]">Smart Revision Centre</h1>
        <p className="text-sm text-[var(--ink-3)]">
          Gentle recommendations calculated strictly from {state.profile.name}’s saved lessons and quizzes.
        </p>
      </div>

      <GlassCard className="space-y-3">
        <h2 className="font-display text-xl font-medium text-[var(--ink)]">Topics to Revisit Calmly</h2>
        {weakList.length === 0 ? (
          <p className="text-sm text-[var(--ink-2)]">
            No tricky spots recorded yet! Play a quiz or Class 1 check to let the Smart Engine spot topics worth practicing together.
          </p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {weakList.map(([subj, count]) => (
              <button
                key={subj}
                type="button"
                onClick={() => {
                  const map: Record<string, AcademySubject> = {
                    english: 'english',
                    hindi: 'hindi',
                    maths: 'maths',
                    science: 'science',
                    evs: 'science',
                    gk: 'gk',
                    computer: 'computer',
                  };
                  onOpenAcademySubject(map[subj] ?? 'english');
                }}
                className="flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-950 transition hover:bg-amber-100"
              >
                <span className="capitalize">{subj}</span>
                <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[11px] tabular-nums">
                  Practice ({count})
                </span>
              </button>
            ))}
          </div>
        )}
      </GlassCard>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <GlassCard className="space-y-2" onClick={() => onNavigate('tests')}>
          <div className="text-3xl">📝</div>
          <h3 className="font-display text-xl font-medium text-[var(--ink)]">Take a Quick Quiz</h3>
          <p className="text-xs text-[var(--ink-3)]">
            {state.quizAttempts.length} quizzes saved so far.
          </p>
        </GlassCard>
        <GlassCard className="space-y-2" onClick={() => onNavigate('worksheets')}>
          <div className="text-3xl">📄</div>
          <h3 className="font-display text-xl font-medium text-[var(--ink)]">Practice Worksheets</h3>
          <p className="text-xs text-[var(--ink-3)]">
            {state.completedWorksheets.length} worksheets completed.
          </p>
        </GlassCard>
        <GlassCard className="space-y-2" onClick={() => onNavigate('bloom')}>
          <div className="text-3xl">🌱</div>
          <h3 className="font-display text-xl font-medium text-[var(--ink)]">Ask Bloomy for Hints</h3>
          <p className="text-xs text-[var(--ink-3)]">
            Gentle bilingual step-by-step explanations.
          </p>
        </GlassCard>
      </div>
    </div>
  );
}

/* ── Achievement Museum ── */
function AchievementMuseumSection({
  state,
  onBack,
  onNavigate,
}: {
  state: LittleBloomState;
  onBack: () => void;
  onNavigate: (tab: NavTab) => void;
}) {
  const earnedTrophies = new Set<string>();
  if (state.completedLessons.length + state.completedClass1Topics.length >= 1) earnedTrophies.add('starter-cup');
  if (state.completedStories.length >= 2) earnedTrophies.add('reader-cup');
  if (Object.keys(state.gameScores).length >= 3) earnedTrophies.add('gamer-cup');
  if (state.drawings.length + state.createdStories.length >= 1) earnedTrophies.add('artist-cup');
  if (state.completedClass1Topics.length >= 3) earnedTrophies.add('prep-cup');

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--panel-strong)] px-4 py-2 text-xs font-bold text-[var(--ink)]"
      >
        <ArrowLeft className="h-4 w-4" /> All 20 Worlds
      </button>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-medium text-[var(--ink)]">Achievement Museum</h1>
          <p className="text-sm text-[var(--ink-3)]">
            Celebrating curiosity, kind effort, and every new skill — no leaderboards or pressure.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('garden')}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--dock)] px-4 py-2 text-xs font-bold text-[var(--dock-ink)]"
        >
          <Award className="h-4 w-4" /> Print Certificate
        </button>
      </div>

      {/* Trophies */}
      <GlassCard>
        <h2 className="font-display text-xl font-medium text-[var(--ink)]">Virtual Trophies</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {TROPHY_DEFS.map((t) => {
            const unlocked = earnedTrophies.has(t.id);
            return (
              <div
                key={t.id}
                className={`rounded-2xl border p-4 text-center transition ${
                  unlocked ? 'border-amber-300 bg-amber-50 text-[#3f3108]' : 'border-[var(--line)] bg-black/[0.03] opacity-55'
                }`}
              >
                <div className="text-4xl">{unlocked ? t.emoji : '🔒'}</div>
                <div className="mt-2 text-xs font-bold">{t.title}</div>
                <div className="mt-0.5 text-[10px] opacity-75">{t.requirement}</div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Treasures */}
      <GlassCard>
        <h2 className="font-display text-xl font-medium text-[var(--ink)]">Adventure Island Treasures</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-6">
          {TREASURE_ITEMS.map((tr) => {
            const unlocked = state.stars >= tr.unlockAt || state.treasures.includes(tr.id);
            return (
              <div
                key={tr.id}
                className={`rounded-2xl border p-3 text-center ${
                  unlocked ? 'border-emerald-300 bg-emerald-50 text-[#16362b]' : 'border-[var(--line)] bg-black/[0.03] opacity-55'
                }`}
              >
                <div className="text-3xl">{unlocked ? tr.emoji : '❔'}</div>
                <div className="mt-1.5 text-xs font-bold">{tr.name}</div>
                <div className="text-[10px] opacity-70">{unlocked ? tr.island : `${tr.unlockAt}⭐`}</div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Badges */}
      <GlassCard>
        <h2 className="font-display text-xl font-medium text-[var(--ink)]">Earned Badges</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {BADGE_DEFS.map((b) => {
            const has = state.badges.includes(b.id);
            return (
              <div
                key={b.id}
                className={`flex items-center gap-3 rounded-2xl border p-3 ${
                  has ? 'border-[var(--line-strong)] bg-white/85 text-[#182018]' : 'border-[var(--line)] bg-black/[0.03] opacity-50'
                }`}
              >
                <span className="text-2xl">{b.emoji}</span>
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold">{b.title}</div>
                  <div className="truncate text-[10px] opacity-70">{b.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
}
