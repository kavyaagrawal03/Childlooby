import { Award, CheckCircle2, Printer, Sparkles, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { GARDEN_PLANTS, MASCOT_ACCESSORIES, MASCOT_OPTIONS } from '@/src/data/curriculum';
import { playSuccessChime, speakText } from '@/src/lib/audio';
import { GlassCard } from '@/src/components/UI';
import { LittleBloomLogo } from '@/src/components/LittleBloomLogo';
import type { LittleBloomState } from '@/src/types';

export function GardenCertificateView({
  state,
  onUnlockPlant,
  onUnlockAccessory,
  onEquipAccessory,
}: {
  state: LittleBloomState;
  onUnlockPlant: (plantId: string, cost: number) => void;
  onUnlockAccessory: (accId: string, cost: number) => void;
  onEquipAccessory: (accId: string) => void;
}) {
  const muted = state.settings.soundMuted;
  const mascot = MASCOT_OPTIONS.find((m) => m.id === state.profile.mascot) ?? MASCOT_OPTIONS[0];
  const equipped = MASCOT_ACCESSORIES.find((a) => a.id === state.equippedAccessory) ?? MASCOT_ACCESSORIES[0];

  const totalLessons =
    state.completedLessons.length +
    state.completedVideos.length +
    state.completedStories.length +
    state.completedWorksheets.length +
    state.completedDiagrams.length;

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-medium text-[var(--ink)]">
            Virtual Garden & Certificates
          </h1>
          <p className="text-sm text-[var(--ink-3)]">
            Real learning grows real flowers! Unlock garden buddies and dress up {mascot.name}.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2 text-sm font-bold text-amber-950 tabular-nums">
          <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
          <span>{state.stars} Stars available</span>
        </div>
      </div>

      {/* Live Blooming Garden Stage */}
      <GlassCard className="no-print overflow-hidden bg-gradient-to-b from-sky-100/80 via-emerald-50/80 to-lime-100/80 p-6 dark:from-sky-950/40 dark:via-emerald-950/40 dark:to-lime-950/30">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-white/90 text-5xl shadow-md">
              <span>{mascot.emoji}</span>
              <span className="absolute -right-2 -top-2 flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-xl shadow">
                {equipped.emoji}
              </span>
            </div>
            <div>
              <h2 className="font-display text-2xl font-medium text-[var(--ink)]">
                {state.profile.name}’s Garden
              </h2>
              <p className="text-xs font-semibold text-[var(--ink-3)]">
                {state.gardenPlants.length} of {GARDEN_PLANTS.length} flowers blooming · Mascot wearing {equipped.label}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              speakText(
                `Look at your lovely garden, ${state.profile.name}! You have ${state.gardenPlants.length} blooming plants.`,
                state.profile.language,
                { muted },
              )
            }
            className="rounded-full bg-[var(--dock)] px-4 py-2 text-xs font-bold text-[var(--dock-ink)]"
          >
            Cheer my garden ✨
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {GARDEN_PLANTS.map((plant) => {
            const owned = state.gardenPlants.includes(plant.id);
            const canAfford = state.stars >= plant.cost;
            return (
              <motion.div
                key={plant.id}
                whileHover={{ y: -3 }}
                className={`flex flex-col items-center justify-between rounded-3xl border p-4 text-center ${
                  owned
                    ? 'border-emerald-400/50 bg-white/90 shadow-sm dark:bg-white/10'
                    : 'border-dashed border-black/15 bg-white/45 dark:bg-white/[0.03]'
                }`}
              >
                <span className={`text-5xl ${owned ? '' : 'opacity-30 grayscale'}`}>{plant.emoji}</span>
                <div className="mt-2">
                  <div className="text-xs font-bold text-[var(--ink)]">{plant.name}</div>
                  <div className="text-[10px] text-[var(--ink-3)]">{plant.desc}</div>
                </div>
                {owned ? (
                  <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Blooming
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => {
                      playSuccessChime(muted);
                      onUnlockPlant(plant.id, plant.cost);
                    }}
                    className="mt-2 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white disabled:opacity-40"
                  >
                    Plant ({plant.cost}⭐)
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      </GlassCard>

      {/* Mascot Accessories Locker */}
      <GlassCard className="no-print">
        <h2 className="flex items-center gap-2 font-display text-xl font-medium text-[var(--ink)]">
          <Sparkles className="h-5 w-5 text-indigo-500" />
          Mascot Accessories Locker
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {MASCOT_ACCESSORIES.map((acc) => {
            const owned = state.unlockedAccessories.includes(acc.id);
            const active = state.equippedAccessory === acc.id;
            const canBuy = state.stars >= acc.cost;
            return (
              <div
                key={acc.id}
                className={`flex flex-col items-center gap-2 rounded-2xl border p-3 text-center ${
                  active ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30' : 'border-[var(--line)] bg-white/60 dark:bg-white/[0.04]'
                }`}
              >
                <span className="text-3xl">{acc.emoji}</span>
                <span className="text-xs font-bold text-[var(--ink)]">{acc.label}</span>
                {owned ? (
                  <button
                    type="button"
                    onClick={() => onEquipAccessory(acc.id)}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                      active ? 'bg-emerald-600 text-white' : 'bg-[var(--dock)] text-[var(--dock-ink)]'
                    }`}
                  >
                    {active ? 'Wearing' : 'Wear'}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canBuy}
                    onClick={() => {
                      playSuccessChime(muted);
                      onUnlockAccessory(acc.id, acc.cost);
                    }}
                    className="rounded-full bg-indigo-600 px-3 py-1 text-[11px] font-bold text-white disabled:opacity-40"
                  >
                    Unlock ({acc.cost}⭐)
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Printable LittleBloom Certificate of Achievement */}
      <div className="space-y-3">
        <div className="no-print flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-2xl font-medium text-[var(--ink)]">
            <Award className="h-5 w-5 text-amber-500" />
            Printable Achievement Certificate
          </h2>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--dock)] px-4 py-2 text-xs font-bold text-[var(--dock-ink)]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Certificate
          </button>
        </div>

        <div className="print-sheet mx-auto max-w-3xl rounded-[28px] border-8 border-double border-amber-300 bg-[#fbfaf7] p-8 text-center text-[#182018] shadow-xl sm:p-12">
          <LittleBloomLogo size={96} showCard={false} className="mx-auto mb-3" />
          <div className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-700">
            Learning Universe
          </div>
          <h3 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Certificate of Blooming
          </h3>
          <p className="mt-3 text-sm text-[#526055]">Proudly presented to</p>
          <div className="mt-2 font-display text-5xl italic text-[#2e6b53]">
            {state.profile.name}
          </div>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#526055]">
            For joyful curiosity, gentle effort, and wonderful progress in{' '}
            <strong>{state.profile.className}</strong> — completing{' '}
            <strong>{totalLessons}</strong> learning activities and earning{' '}
            <strong>{state.stars}</strong> shining stars!
          </p>
          <div className="mt-8 flex items-center justify-between border-t border-black/10 pt-5 text-xs font-semibold text-[#526055]">
            <span>Learn something. Play something. Become something.</span>
            <span>{new Date().toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
