import { useState } from 'react';
import { CheckCircle2, Volume2 } from 'lucide-react';
import { VISUAL_DIAGRAMS } from '@/src/data/curriculum';
import { playGentlePop, playSuccessChime, speakText } from '@/src/lib/audio';
import { GlassCard } from '@/src/components/UI';
import type { LittleBloomState } from '@/src/types';

export function VisualDiagrams({
  state,
  onMarkDiagramDone,
}: {
  state: LittleBloomState;
  onMarkDiagramDone: (diagramId: string, title: string) => void;
}) {
  const lang = state.profile.language;
  const muted = state.settings.soundMuted;

  const [selectedId, setSelectedId] = useState(VISUAL_DIAGRAMS[0].id);
  const diagram = VISUAL_DIAGRAMS.find((d) => d.id === selectedId) ?? VISUAL_DIAGRAMS[0];
  const [activeSpotId, setActiveSpotId] = useState(diagram.hotspots[0].id);
  const [quizFeedback, setQuizFeedback] = useState('');

  const activeSpot = diagram.hotspots.find((h) => h.id === activeSpotId) ?? diagram.hotspots[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium text-[var(--ink)]">Interactive Visual Diagrams</h1>
        <p className="text-sm text-[var(--ink-3)]">Tap any glowing point on the diagram to hear how nature and space work.</p>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {VISUAL_DIAGRAMS.map((d) => {
          const active = d.id === diagram.id;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setSelectedId(d.id);
                setActiveSpotId(d.hotspots[0].id);
                setQuizFeedback('');
              }}
              className={`whitespace-nowrap shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${
                active
                  ? 'border-transparent bg-[var(--dock)] text-[var(--dock-ink)]'
                  : 'border-[var(--line)] bg-[var(--panel)] text-[var(--ink-2)]'
              }`}
            >
              {lang === 'hi' ? d.titleHi : d.title}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Interactive Two-Zone Stage */}
        <div
          className="relative min-h-[340px] overflow-hidden rounded-[var(--r-xl)] border border-[var(--line)] p-4 shadow-md lg:col-span-7"
          style={{ backgroundColor: diagram.accent }}
        >
          {/* Flowing Connector SVG */}
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
            <path
              d={`M ${diagram.hotspots.map((h) => `${h.x} ${h.y}`).join(' L ')}`}
              fill="none"
              stroke="rgba(24,32,24,0.22)"
              strokeWidth="1"
              strokeDasharray="2.5 2.5"
            />
          </svg>

          {diagram.hotspots.map((spot) => {
            const selected = spot.id === activeSpot.id;
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => {
                  setActiveSpotId(spot.id);
                  playGentlePop(muted);
                  speakText(
                    lang === 'hi' ? `${spot.labelHi}. ${spot.descriptionHi}` : `${spot.label}. ${spot.description}`,
                    lang,
                    { muted },
                  );
                }}
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 transition"
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-full border-4 border-white text-xs font-bold text-white shadow-lg transition ${
                    selected ? 'scale-125 ring-4 ring-white/60' : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: spot.color }}
                >
                  ●
                </span>
                <span className="whitespace-nowrap rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-[#182018] shadow-sm">
                  {lang === 'hi' ? spot.labelHi : spot.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Concept & Mini Quiz Deck */}
        <GlassCard className="flex flex-col justify-between gap-5 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-3)]">
                {diagram.category}
              </span>
              {state.completedDiagrams.includes(diagram.id) && (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              )}
            </div>
            <h2 className="mt-1 font-display text-2xl font-medium text-[var(--ink)]">
              {lang === 'hi' ? activeSpot.labelHi : activeSpot.label}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-2)]">
              {lang === 'hi' ? activeSpot.descriptionHi : activeSpot.description}
            </p>
            <button
              type="button"
              onClick={() =>
                speakText(
                  lang === 'hi' ? `${activeSpot.labelHi}. ${activeSpot.descriptionHi}` : `${activeSpot.label}. ${activeSpot.description}`,
                  lang,
                  { muted },
                )
              }
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--dock)] px-4 py-2 text-xs font-bold text-[var(--dock-ink)]"
            >
              <Volume2 className="h-4 w-4" />
              Read Aloud
            </button>
          </div>

          <div className="border-t border-[var(--line)] pt-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-3)]">Quick Check</div>
            <p className="mt-1 text-sm font-bold text-[var(--ink)]">{diagram.quiz.question}</p>
            <div className="mt-3 space-y-2">
              {diagram.quiz.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    if (idx === diagram.quiz.answerIndex) {
                      playSuccessChime(muted);
                      setQuizFeedback('Awesome! You unlocked this diagram star ⭐');
                      onMarkDiagramDone(diagram.id, diagram.title);
                    } else {
                      playGentlePop(muted);
                      setQuizFeedback('Tap the glowing dots for a friendly clue!');
                    }
                  }}
                  className="w-full rounded-xl border border-[var(--line)] bg-white/75 px-3.5 py-2 text-left text-xs font-bold text-[#182018] transition hover:bg-emerald-50"
                >
                  {opt}
                </button>
              ))}
            </div>
            {quizFeedback && <p className="mt-2 text-xs font-bold text-emerald-700">{quizFeedback}</p>}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
