import { useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Printer } from 'lucide-react';
import { WORKSHEETS } from '@/src/data/curriculum';
import { playSuccessChime } from '@/src/lib/audio';
import { GlassCard } from '@/src/components/UI';
import type { LittleBloomState, WorksheetItem } from '@/src/types';

export function WorksheetsCenter({
  state,
  onMarkWorksheetDone,
}: {
  state: LittleBloomState;
  onMarkWorksheetDone: (wsId: string, title: string) => void;
}) {
  const lang = state.profile.language;
  const muted = state.settings.soundMuted;

  const [selected, setSelected] = useState<WorksheetItem>(WORKSHEETS[0]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showKey, setShowKey] = useState(false);

  const isDone = state.completedWorksheets.includes(selected.id);

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-medium text-[var(--ink)]">Worksheets & Practice</h1>
          <p className="text-sm text-[var(--ink-3)]">
            Practice right here or tap Print to save a clean PDF sheet for home.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowKey((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--panel-strong)] px-4 py-2 text-xs font-bold text-[var(--ink)]"
          >
            {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showKey ? 'Hide Answers' : 'Show Answers'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--dock)] px-4 py-2 text-xs font-bold text-[var(--dock-ink)]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Worksheet Picker */}
      <div className="no-print no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {WORKSHEETS.map((ws) => {
          const active = ws.id === selected.id;
          const done = state.completedWorksheets.includes(ws.id);
          return (
            <button
              key={ws.id}
              type="button"
              onClick={() => {
                setSelected(ws);
                setAnswers({});
                setShowKey(false);
              }}
              className={`whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition ${
                active
                  ? 'border-transparent bg-[var(--dock)] text-[var(--dock-ink)]'
                  : 'border-[var(--line)] bg-[var(--panel)] text-[var(--ink-2)]'
              }`}
            >
              {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
              <span>{lang === 'hi' ? ws.titleHi : ws.title}</span>
            </button>
          );
        })}
      </div>

      {/* Printable Sheet Preview */}
      <GlassCard className="print-sheet mx-auto max-w-3xl bg-white p-6 text-[#182018] sm:p-10 dark:bg-white">
        <div className="flex items-start justify-between border-b-2 border-dashed border-slate-300 pb-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              LittleBloom · {selected.category} Worksheet
            </div>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#182018]">
              {lang === 'hi' ? selected.titleHi : selected.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {lang === 'hi' ? selected.instructionsHi : selected.instructions}
            </p>
          </div>
          <div className="hidden text-right text-xs font-semibold text-slate-500 sm:block">
            <div>Name: {state.profile.name}</div>
            <div className="mt-1">Class: {state.profile.className}</div>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {selected.prompts.map((item, idx) => {
            const key = `${selected.id}-${idx}`;
            const val = answers[key] ?? '';
            const correct = val.trim().toLowerCase() === item.answer.trim().toLowerCase();
            return (
              <div
                key={key}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="text-lg font-bold text-[#182018]">
                    {idx + 1}. {item.prompt}
                  </div>
                  {item.hint && <div className="text-xs font-medium text-slate-500">Hint: {item.hint}</div>}
                  {showKey && (
                    <div className="mt-1 text-xs font-bold text-emerald-700">
                      Answer: {item.answer} — {item.explanation}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [key]: e.target.value }))}
                    placeholder="Write here"
                    className={`w-36 rounded-xl border-2 px-3 py-2 text-center text-sm font-bold outline-none ${
                      val
                        ? correct
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                          : 'border-amber-400 bg-amber-50 text-amber-900'
                        : 'border-slate-300 bg-white text-[#182018]'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="no-print mt-6 flex items-center justify-between border-t border-slate-200 pt-4">
          <span className="text-xs font-semibold text-slate-500">
            {isDone ? 'Completed worksheet saved!' : 'Finish practicing to earn +3 stars'}
          </span>
          <button
            type="button"
            onClick={() => {
              playSuccessChime(muted);
              onMarkWorksheetDone(selected.id, selected.title);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <CheckCircle2 className="h-4 w-4" />
            {isDone ? 'Completed ⭐' : 'Mark Complete (+3⭐)'}
          </button>
        </div>
      </GlassCard>
    </div>
  );
}
