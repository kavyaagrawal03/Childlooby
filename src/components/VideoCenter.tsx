import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Maximize2, Pause, Play, RotateCcw, Subtitles, Volume2 } from 'lucide-react';
import { VIDEO_LESSONS } from '@/src/data/curriculum';
import { playSuccessChime, speakText, stopSpeaking } from '@/src/lib/audio';
import { GlassCard } from '@/src/components/UI';
import type { LittleBloomState, VideoLesson } from '@/src/types';

export function VideoCenter({
  state,
  onMarkVideoDone,
}: {
  state: LittleBloomState;
  onMarkVideoDone: (videoId: string, title: string, mins: number) => void;
}) {
  const lang = state.profile.language;
  const muted = state.settings.soundMuted;

  const visibleLessons = VIDEO_LESSONS.filter(
    (v) => state.settings.allowAllVideos || state.settings.allowedVideoCategories.includes(v.category),
  );

  const [catFilter, setCatFilter] = useState<string>('All');
  const [selected, setSelected] = useState<VideoLesson | null>(null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);

  const categories = ['All', ...Array.from(new Set(visibleLessons.map((v) => v.category)))];
  const filtered = catFilter === 'All' ? visibleLessons : visibleLessons.filter((v) => v.category === catFilter);

  useEffect(() => {
    if (!playing || !selected) return;
    const scene = selected.scenes[sceneIdx];
    if (!scene) return;
    speakText(lang === 'hi' ? scene.narrationHi : scene.narration, lang, { muted });
    const timer = window.setTimeout(() => {
      if (sceneIdx + 1 < selected.scenes.length) {
        setSceneIdx((i) => i + 1);
      } else {
        setPlaying(false);
        playSuccessChime(muted);
        onMarkVideoDone(selected.id, selected.title, selected.minutes);
      }
    }, scene.durationSec * 1000);
    return () => {
      window.clearTimeout(timer);
      stopSpeaking();
    };
  }, [playing, sceneIdx, selected, lang, muted, onMarkVideoDone]);

  const startLesson = (lesson: VideoLesson) => {
    stopSpeaking();
    setSelected(lesson);
    setSceneIdx(0);
    setPlaying(true);
  };

  const closePlayer = () => {
    stopSpeaking();
    setPlaying(false);
    setFullscreen(false);
    setSelected(null);
  };

  if (selected) {
    const scene = selected.scenes[sceneIdx];
    const progress = ((sceneIdx + 1) / selected.scenes.length) * 100;

    return (
      <div className={fullscreen ? 'fixed inset-0 z-50 flex flex-col bg-[#111614] p-6 text-white' : 'space-y-4'}>
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={closePlayer}
            className="rounded-full border border-[var(--line-strong)] bg-[var(--panel-strong)] px-4 py-2 text-xs font-bold text-[var(--ink)]"
          >
            ← Back to Lessons
          </button>
          <span className="text-xs font-semibold text-[var(--ink-3)]">
            Interactive Animated Lesson · {sceneIdx + 1} / {selected.scenes.length}
          </span>
        </div>

        <div
          className="relative flex flex-1 flex-col items-center justify-center overflow-hidden rounded-[var(--r-xl)] p-8 text-center shadow-xl min-h-[380px]"
          style={{ backgroundColor: scene.accent, color: '#182018' }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`${selected.id}-${sceneIdx}`}
              initial={{ opacity: 0, scale: 0.9, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -12 }}
              transition={{ duration: 0.45 }}
              className="max-w-xl"
            >
              <motion.div
                animate={playing ? { y: [0, -10, 0] } : undefined}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="text-8xl select-none"
              >
                {scene.visualEmoji}
              </motion.div>
              <h2 className="mt-5 font-display text-3xl font-semibold sm:text-4xl">
                {lang === 'hi' ? scene.headingHi : scene.heading}
              </h2>
              {showSubtitles && (
                <p className="mt-4 rounded-2xl bg-white/80 px-5 py-3.5 text-base font-medium leading-relaxed shadow-sm">
                  {lang === 'hi' ? scene.narrationHi : scene.narration}
                </p>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Progress Bar */}
          <div className="mt-8 h-2 w-full max-w-md overflow-hidden rounded-full bg-black/10">
            <div className="h-full rounded-full bg-[#182018] transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>

          {/* Controls */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#182018] px-5 py-2.5 text-xs font-bold text-white"
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
              {playing ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => {
                setSceneIdx(0);
                setPlaying(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-4 py-2.5 text-xs font-bold text-[#182018]"
            >
              <RotateCcw className="h-4 w-4" />
              Replay
            </button>
            <button
              type="button"
              onClick={() => speakText(lang === 'hi' ? scene.narrationHi : scene.narration, lang, { muted })}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-4 py-2.5 text-xs font-bold text-[#182018]"
            >
              <Volume2 className="h-4 w-4" />
              Read Aloud
            </button>
            <button
              type="button"
              onClick={() => setShowSubtitles((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-2.5 text-xs font-bold text-[#182018]"
            >
              <Subtitles className="h-4 w-4" />
              {showSubtitles ? 'Subtitles On' : 'Off'}
            </button>
            <button
              type="button"
              onClick={() => setFullscreen((f) => !f)}
              className="inline-flex items-center justify-center rounded-full bg-white/85 p-2.5 text-[#182018]"
              aria-label="Toggle fullscreen"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium text-[var(--ink)]">Animated Visual Lessons</h1>
        <p className="text-sm text-[var(--ink-3)]">
          Self-paced, narrated slide lessons that work completely offline with subtitles and voice.
        </p>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`whitespace-nowrap shrink-0 rounded-full border px-4 py-1.5 text-xs font-bold transition ${
              catFilter === cat
                ? 'border-transparent bg-[var(--dock)] text-[var(--dock-ink)]'
                : 'border-[var(--line)] bg-[var(--panel)] text-[var(--ink-2)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((lesson) => {
          const done = state.completedVideos.includes(lesson.id);
          return (
            <GlassCard key={lesson.id} onClick={() => startLesson(lesson)} className="flex flex-col justify-between gap-4 p-4">
              <div
                className="relative flex h-32 w-full items-center justify-center rounded-2xl text-6xl"
                style={{ backgroundColor: lesson.accent }}
              >
                {lesson.coverEmoji}
                <span className="absolute bottom-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-[#182018] text-white shadow">
                  <Play className="h-4 w-4 fill-current" />
                </span>
              </div>
              <div>
                <div className="flex items-center justify-between text-[11px] font-bold text-[var(--ink-3)]">
                  <span>{lesson.category} · {lesson.minutes} min</span>
                  {done && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                </div>
                <h3 className="mt-1 font-display text-lg font-medium text-[var(--ink)]">
                  {lang === 'hi' ? lesson.titleHi : lesson.title}
                </h3>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
